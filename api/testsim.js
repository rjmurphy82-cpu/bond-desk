// Vercel serverless function: /api/testsim  (Test Sim unit switches)
// Stores which units are turned on for students: { u1: true, u2: true, u4: true, u5: true, u7: true }.
// Uses the same Upstash Redis database as the other class games. Settings never expire.
// If a TEACHER_CODE environment variable is set in Vercel, changing the switches needs that code.
import { memoryKV } from "../core.js";
const envEnding = end => Object.keys(process.env).filter(k => k.endsWith(end) && !k.includes("READ_ONLY")).map(k => process.env[k]).find(Boolean);
const URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || envEnding("_REST_API_URL") || envEnding("_REDIS_REST_URL");
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || envEnding("_REST_API_TOKEN") || envEnding("_REDIS_REST_TOKEN");
const mem = process.env.BD_MEMORY ? memoryKV() : null; // local testing only
const KEY = "ts:units";
const UNITS = ["u1", "u2", "u4", "u5", "u7"];

async function upstash(cmds) {
  const r = await fetch(URL.replace(/\/$/, "") + "/pipeline", { method: "POST", headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error("Database error (" + r.status + ")");
  return (await r.json()).map(x => { if (x.error) throw new Error(x.error); return x.result; });
}
const clean = v => { const o = {}; UNITS.forEach(u => (o[u] = !(v && v[u] === false))); return o; };

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const kv = mem || (URL && TOKEN ? upstash : null);
  if (!kv) return res.json({ units: clean(null), stored: false }); // no database: everything on
  try {
    if (b.op === "get") {
      const [raw] = await kv([["GET", KEY]]);
      let v = null; try { v = typeof raw === "string" ? JSON.parse(raw) : raw; } catch { v = null; }
      return res.json({ units: clean(v), stored: true, needsCode: !!process.env.TEACHER_CODE });
    }
    if (b.op === "set") {
      if (process.env.TEACHER_CODE && String(b.code || "") !== process.env.TEACHER_CODE) return res.status(403).json({ error: "Wrong teacher code" });
      const v = clean(b.units);
      await kv([["SET", KEY, JSON.stringify(v)]]);
      return res.json({ ok: true, units: v });
    }
    return res.status(400).json({ error: "Unsupported" });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
}
