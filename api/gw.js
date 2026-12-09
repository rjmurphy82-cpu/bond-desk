// Vercel serverless function: /api/gw (Gallery Walk for The Backtest Lab)
// The teacher creates a walk and gets a 4-digit code. Students join from their Theory Card with their name;
// the server hands out station numbers in join order. The host screen shows who visits whom each round.
// Walks expire after 6 hours.
import { memoryKV } from "../core.js";
const envEnding = end => Object.keys(process.env).filter(k => k.endsWith(end) && !k.includes("READ_ONLY")).map(k => process.env[k]).find(Boolean);
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || envEnding("_REST_API_URL") || envEnding("_REDIS_REST_URL");
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || envEnding("_REST_API_TOKEN") || envEnding("_REDIS_REST_TOKEN");
const mem = process.env.BD_MEMORY ? memoryKV() : null;
async function upstash(cmds) {
  const r = await fetch(URL_.replace(/\/$/, "") + "/pipeline", { method: "POST", headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error("db " + r.status);
  return (await r.json()).map(x => x.result);
}
const kv = mem || (URL_ && TOKEN ? upstash : null);
const TTL = 6 * 3600;
class GwError extends Error { constructor(code, msg, status = 400) { super(msg); this.code = code; this.status = status; } }
const K = c => ({ s: `gw:${c}:s`, p: `gw:${c}:p`, n: `gw:${c}:n` });
const clean = (s, n) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);

async function load(code) {
  if (!/^\d{4}$/.test(String(code))) throw new GwError("bad_code", "That code should be 4 digits.");
  const [s, praw] = await kv([["GET", K(code).s], ["HGETALL", K(code).p]]);
  if (!s) throw new GwError("no_walk", "No gallery walk with that code. Check the code on the board.", 404);
  const st = typeof s === "string" ? JSON.parse(s) : s, players = [];
  const arr = Array.isArray(praw) ? praw : Object.entries(praw || {}).flat();
  for (let i = 0; i < arr.length; i += 2) { const v = typeof arr[i + 1] === "string" ? JSON.parse(arr[i + 1]) : arr[i + 1]; players.push({ gid: arr[i], ...v }); }
  players.sort((a, b) => a.station - b.station);
  return { st, players };
}
const pub = (st, players) => ({ round: st.round, rounds: st.rounds, mins: st.mins, ends: st.ends, paused: st.paused || null, now: Date.now(), players: players.map(({ gid, ...p }) => p) });

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (!kv) throw new GwError("no_db", "The site database isn't connected.", 503);
    const b = req.method === "POST" ? (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {}) : req.query || {};
    const a = b.action;
    if (a === "create") {
      for (let t = 0; t < 20; t++) {
        const code = String(1000 + Math.floor(Math.random() * 9000)), hostKey = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
        const st = { hostKey, round: 0, rounds: 5, mins: 3, ends: null, created: Date.now() };
        const [ok] = await kv([["SET", K(code).s, JSON.stringify(st), "NX", "EX", TTL]]);
        if (ok) return res.status(200).json({ code, hostKey });
      }
      throw new GwError("busy", "Couldn't make a code. Try again.", 503);
    }
    const code = String(b.code || "");
    if (a === "join") {
      const { st } = await load(code);
      const gid = clean(b.gid, 40), name = clean(b.name, 40);
      if (!gid || !name) throw new GwError("no_name", "Add your name in step 01 first.");
      if (st.round > 0 && st.round <= st.rounds) {
        const old = await kv([["HGET", K(code).p, gid]]); if (!old[0]) throw new GwError("started", "The gallery walk already started. Ask your teacher to add you.", 409);
      }
      const [old] = await kv([["HGET", K(code).p, gid]]);
      const prev = old ? (typeof old === "string" ? JSON.parse(old) : old) : null;
      const station = prev ? prev.station : (await kv([["INCR", K(code).n]]))[0];
      const fams = (Array.isArray(b.fams) ? b.fams : []).slice(0, 2).map(f => clean(f, 20));
      await kv([["HSET", K(code).p, gid, JSON.stringify({ name, fams, theory: clean(b.theory, 60), station, at: Date.now() })], ["EXPIRE", K(code).p, TTL], ["EXPIRE", K(code).n, TTL]]);
      return res.status(200).json({ station });
    }
    if (a === "state") { const { st, players } = await load(code); return res.status(200).json(pub(st, players)); }
    if (a === "host") {
      const { st, players } = await load(code);
      if (b.hostKey !== st.hostKey) throw new GwError("not_host", "Only the host screen can do that.", 403);
      const op = b.op, now = Date.now();
      if (op === "settings") { st.rounds = Math.max(1, Math.min(8, +b.rounds || 5)); st.mins = Math.max(1, Math.min(10, +b.mins || 3)); }
      else if (op === "next") { if (players.length < 2) throw new GwError("few", "At least 2 students need to join first."); st.round = Math.min(st.round + 1, st.rounds + 1); st.ends = st.round <= st.rounds ? now + st.mins * 60000 : null; st.paused = null; }
      else if (op === "back") { st.round = Math.max(0, st.round - 1); st.ends = st.round ? now + st.mins * 60000 : null; st.paused = null; }
      else if (op === "add30") { if (st.paused) st.paused += 30000; else if (st.ends) st.ends = Math.max(st.ends, now) + 30000; }
      else if (op === "pause") { if (st.paused) { st.ends = now + st.paused; st.paused = null; } else if (st.ends) { st.paused = Math.max(0, st.ends - now); st.ends = null; } }
      else if (op === "end") { await kv([["DEL", K(code).s, K(code).p, K(code).n]]); return res.status(200).json({ ended: true }); }
      else if (op === "remove") { await kv([["HDEL", K(code).p, clean(b.gid, 40)]]); }
      else throw new GwError("bad_op", "Unknown action.");
      await kv([["SET", K(code).s, JSON.stringify(st), "EX", TTL]]);
      const fresh = await load(code);
      return res.status(200).json({ ...pub(fresh.st, fresh.players), gids: fresh.players.map(p => p.gid) });
    }
    if (a === "hoststate") {
      const { st, players } = await load(code);
      if (b.hostKey !== st.hostKey) throw new GwError("not_host", "Only the host screen can do that.", 403);
      return res.status(200).json({ ...pub(st, players), gids: players.map(p => p.gid) });
    }
    throw new GwError("bad_action", "Unknown action.");
  } catch (e) {
    if (e instanceof GwError) res.status(e.status).json({ error: e.code, message: e.message });
    else { console.error(e); res.status(500).json({ error: "server", message: "Something went wrong. Try again." }); }
  }
}
