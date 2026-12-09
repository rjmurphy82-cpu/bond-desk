// Vercel serverless function: /api/btlive (Class Backtest Run for The Backtest Lab)
// The teacher creates a run and gets a 4-digit code. Students join from the "Run the backtest" tab:
// their page runs their own rules on the real data and sends the month-by-month values here.
// The host screen then plays the 10 (or 15) years for the whole class, month by month, and every
// student screen follows along. Playback is a clock: position = idx0 + (now - t0) / msPerMonth.
// Runs expire after 6 hours.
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
const SPEEDS = [400, 800, 1600];   // ms per month: about 5, 10 or 20 seconds per year
class LiveError extends Error { constructor(code, msg, status = 400) { super(msg); this.code = code; this.status = status; } }
const K = c => ({ s: `btl:${c}:s`, p: `btl:${c}:p`, v: `btl:${c}:v` });
const clean = (s, n) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
const parse = v => typeof v === "string" ? JSON.parse(v) : v;

async function load(code) {
  if (!/^\d{4}$/.test(String(code))) throw new LiveError("bad_code", "That code should be 4 digits.");
  const [s, praw] = await kv([["GET", K(code).s], ["HGETALL", K(code).p]]);
  if (!s) throw new LiveError("no_run", "No class run with that code. Check the code on the board.", 404);
  const arr = Array.isArray(praw) ? praw : Object.entries(praw || {}).flat(), players = [];
  for (let i = 0; i < arr.length; i += 2) players.push({ gid: arr[i], ...parse(arr[i + 1]) });
  players.sort((a, b) => a.at - b.at);
  return { st: parse(s), players };
}
const pub = st => ({ phase: st.phase, years: st.years, ms: st.ms, idx0: st.idx0, t0: st.t0, paused: st.paused, auto: st.auto, moment: st.paused ? st.moment || null : null, now: Date.now() });

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (!kv) throw new LiveError("no_db", "The site database isn't connected.", 503);
    const b = req.method === "POST" ? (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {}) : req.query || {};
    const a = b.action;
    if (a === "create") {
      for (let t = 0; t < 20; t++) {
        const code = String(1000 + Math.floor(Math.random() * 9000)), hostKey = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
        const st = { hostKey, phase: "lobby", years: 10, ms: 800, idx0: 0, t0: null, paused: true, auto: true, created: Date.now() };
        const [ok] = await kv([["SET", K(code).s, JSON.stringify(st), "NX", "EX", TTL]]);
        if (ok) return res.status(200).json({ code, hostKey });
      }
      throw new LiveError("busy", "Couldn't make a code. Try again.", 503);
    }
    const code = String(b.code || "");
    if (a === "state") { const { st, players } = await load(code); const me = players.find(p => p.gid === clean(b.gid, 40)); return res.status(200).json({ ...pub(st), joined: !!me, myYears: me ? me.years : null, count: players.length }); }
    if (a === "join") {
      const { st } = await load(code);
      const gid = clean(b.gid, 40), name = clean(b.name, 40);
      if (!gid || !name) throw new LiveError("no_name", "Add your name in step 01 first.");
      const n = +b.years === 15 ? 15 : 10, len = n * 12 + 1;
      const nums = (x, cap) => Array.isArray(x) && x.length === len && x.every(v => Number.isFinite(+v) && +v >= 0 && +v < cap) ? x.map(v => Math.round(+v)) : null;
      const values = nums(b.values, 1e8), bench = nums(b.bench, 1e8), trades = nums(b.trades, 1000), sells = b.sells == null ? trades.map(() => 0) : nums(b.sells, 1000);
      const months = Array.isArray(b.months) && b.months.length === len && b.months.every(m => /^\d{4}-\d{2}$/.test(m)) ? b.months : null;
      if (!values || !bench || !trades || !sells || !months) throw new LiveError("bad_data", "Your backtest data didn't come through. Try again.");
      const p = b.pred || {};
      const rec = { name, theory: clean(b.theory, 60), fams: (Array.isArray(b.fams) ? b.fams : []).slice(0, 2).map(f => clean(f, 20)), years: n, months, values, bench, trades, sells,
        pred: { beat: clean(p.beat, 8), dd: clean(p.dd, 4) }, at: Date.now() };
      await kv([["HSET", K(code).p, gid, JSON.stringify(rec)], ["EXPIRE", K(code).p, TTL]]);
      return res.status(200).json({ ok: true, ...pub(st) });
    }
    if (a === "vote") {
      const { st } = await load(code);
      const gid = clean(b.gid, 40), mid = clean(b.mid, 40), choice = ["yes", "unsure", "no"].includes(b.choice) ? b.choice : null;
      if (!gid || !mid || !choice) throw new LiveError("bad_vote", "Pick an answer.");
      if (!st.paused || !st.moment || st.moment.id !== mid) throw new LiveError("closed", "That question is closed.", 409);
      await kv([["HSET", K(code).v, mid + "|" + gid, choice], ["EXPIRE", K(code).v, TTL]]);
      return res.status(200).json({ ok: true });
    }
    if (a === "host" || a === "hoststate") {
      const { st, players } = await load(code);
      if (b.hostKey !== st.hostKey) throw new LiveError("not_host", "Only the host screen can do that.", 403);
      if (a === "host") {
        const now = Date.now(), last = st.years * 12, pos = () => Math.min(last, st.paused ? st.idx0 : st.idx0 + (now - st.t0) / st.ms);
        const op = b.op;
        if (op === "settings") {
          if (b.years != null && st.phase === "lobby") st.years = +b.years === 15 ? 15 : 10;
          if (b.ms != null) { const p0 = pos(); st.ms = SPEEDS.includes(+b.ms) ? +b.ms : 800; if (!st.paused) { st.idx0 = p0; st.t0 = now; } }
          if (b.auto != null) st.auto = !!b.auto;
        }
        else if (op === "play") { st.moment = null; if (st.phase === "lobby") { st.phase = "run"; st.idx0 = 0; } if (st.idx0 >= last) st.idx0 = 0; st.phase = "run"; st.t0 = now; st.paused = false; }
        else if (op === "pause") { st.idx0 = b.at != null ? Math.max(0, Math.min(last, +b.at)) : pos(); st.paused = true;
          const m = b.moment; st.moment = m && typeof m === "object" ? { id: clean(m.id, 40), t: clean(m.t, 80), d: clean(m.d, 300), ask: clean(m.ask, 300), kind: clean(m.kind, 10) } : null; }
        else if (op === "seek") { st.moment = null; st.idx0 = Math.max(0, Math.min(last, Math.round(+b.at || 0))); if (!st.paused) st.t0 = now; if (st.phase === "lobby") st.phase = "run"; }
        else if (op === "lobby") { st.moment = null; await kv([["DEL", K(code).v]]); st.phase = "lobby"; st.idx0 = 0; st.paused = true; st.t0 = null; }
        else if (op === "end") { await kv([["DEL", K(code).s, K(code).p, K(code).v]]); return res.status(200).json({ ended: true }); }
        else if (op === "remove") { await kv([["HDEL", K(code).p, clean(b.gid, 40)]]); }
        else throw new LiveError("bad_op", "Unknown action.");
        await kv([["SET", K(code).s, JSON.stringify(st), "EX", TTL]]);
        if (op === "remove") players.splice(players.findIndex(p => p.gid === clean(b.gid, 40)), 1);
      }
      const [vraw] = await kv([["HGETALL", K(code).v]]); const va = Array.isArray(vraw) ? vraw : Object.entries(vraw || {}).flat(), votes = {};
      for (let i = 0; i < va.length; i += 2) { const mid = va[i].split("|")[0]; (votes[mid] = votes[mid] || { yes: 0, unsure: 0, no: 0 })[va[i + 1]]++; }
      return res.status(200).json({ ...pub(st), players, votes });
    }
    throw new LiveError("bad_action", "Unknown action.");
  } catch (e) {
    if (e instanceof LiveError) res.status(e.status).json({ error: e.code, message: e.message });
    else { console.error(e); res.status(500).json({ error: "server", message: "Something went wrong. Try again." }); }
  }
}
