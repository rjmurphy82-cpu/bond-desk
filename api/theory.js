// Vercel serverless function: /api/theory (Theory Card turn-in box for The Backtest Lab)
// The teacher opens a turn-in box (4-digit code, kept 120 days). Students submit their final Theory Card snapshot;
// submitting again replaces their earlier one. The teacher lists submissions, leaves a comment and a status,
// and students see that feedback on their final card.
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
const TTL = 120 * 24 * 3600, MAX = 60000;
class TbError extends Error { constructor(code, msg, status = 400) { super(msg); this.code = code; this.status = status; } }
const K = c => ({ s: `tb:${c}:s`, p: `tb:${c}:p`, r: `tb:${c}:r` });
const parse = v => (v == null ? null : typeof v === "string" ? JSON.parse(v) : v);
const pairs = raw => { const a = Array.isArray(raw) ? raw : Object.entries(raw || {}).flat(), o = {}; for (let i = 0; i < a.length; i += 2) o[a[i]] = parse(a[i + 1]); return o; };
async function box(code) {
  if (!/^\d{4}$/.test(String(code))) throw new TbError("bad_code", "The turn-in code should be 4 digits.");
  const [s] = await kv([["GET", K(code).s]]);
  if (!s) throw new TbError("no_box", "No turn-in box with that code. Check the code with your teacher.", 404);
  return parse(s);
}
const host = (st, b) => { if (b.hostKey !== st.hostKey) throw new TbError("not_host", "Only the teacher's review page can do that.", 403); };

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (!kv) throw new TbError("no_db", "The site database isn't connected.", 503);
    const b = req.method === "POST" ? (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {}) : req.query || {};
    const a = b.action, code = String(b.code || "");
    if (a === "create") {
      const label = String(b.label || "").replace(/[<>\u0000-\u001f]/g, "").slice(0, 40) || "My class";
      for (let t = 0; t < 20; t++) {
        const c = String(1000 + Math.floor(Math.random() * 9000)), hostKey = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
        const [ok] = await kv([["SET", K(c).s, JSON.stringify({ hostKey, label, created: Date.now() }), "NX", "EX", TTL]]);
        if (ok) return res.status(200).json({ code: c, hostKey, label });
      }
      throw new TbError("busy", "Couldn't make a code. Try again.", 503);
    }
    if (a === "submit") {
      await box(code);
      const gid = String(b.gid || "").slice(0, 40), card = b.card;
      if (!gid || !card || typeof card !== "object" || !card.who) throw new TbError("bad_card", "Your card is missing your name. Add it in step 01.");
      if (!card.res) throw new TbError("no_res", "Run your backtest first.");
      const body = JSON.stringify({ card, at: Date.now() });
      if (body.length > MAX) throw new TbError("too_big", "Your card is too long to submit. Shorten your answers a little.");
      await kv([["HSET", K(code).p, gid, body], ["EXPIRE", K(code).p, TTL]]);
      return res.status(200).json({ ok: true });
    }
    if (a === "mine") {
      await box(code);
      const [r] = await kv([["HGET", K(code).r, String(b.gid || "")]]);
      return res.status(200).json({ review: parse(r) });
    }
    if (a === "list") {
      const st = await box(code); host(st, b);
      const [p, r] = await kv([["HGETALL", K(code).p], ["HGETALL", K(code).r]]);
      const subs = pairs(p), revs = pairs(r);
      return res.status(200).json({ label: st.label, subs: Object.entries(subs).map(([gid, v]) => ({ gid, ...v, review: revs[gid] || null })).sort((x, y) => String(x.card.who).localeCompare(String(y.card.who))) });
    }
    if (a === "review") {
      const st = await box(code); host(st, b);
      const gid = String(b.gid || ""), status = ["reviewed", "revise", ""].includes(b.status) ? b.status : "";
      const comment = String(b.comment || "").replace(/\u0000/g, "").slice(0, 1500);
      await kv([["HSET", K(code).r, gid, JSON.stringify({ comment, status, at: Date.now() })], ["EXPIRE", K(code).r, TTL]]);
      return res.status(200).json({ ok: true });
    }
    if (a === "remove") {
      const st = await box(code); host(st, b);
      await kv([["HDEL", K(code).p, String(b.gid || "")], ["HDEL", K(code).r, String(b.gid || "")]]);
      return res.status(200).json({ ok: true });
    }
    throw new TbError("bad_action", "Unknown action.");
  } catch (e) {
    if (e instanceof TbError) res.status(e.status).json({ error: e.code, message: e.message });
    else { console.error(e); res.status(500).json({ error: "server", message: "Something went wrong. Try again." }); }
  }
}
