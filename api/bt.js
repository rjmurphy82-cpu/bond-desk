// Vercel serverless function: /api/bt (The Backtest Lab)
// Returns monthly TOTAL RETURN series (price + dividends) for up to 12 tickers from Massive (formerly Polygon.io).
// The API key lives only here, in the MASSIVE_API_KEY environment variable. It is never sent to the browser.
// Each ticker is cached in the site database for 24 hours, so a class running backtests at once hits Massive
// about once per ticker per day.
import { memoryKV } from "../core.js";
const envEnding = end => Object.keys(process.env).filter(k => k.endsWith(end) && !k.includes("READ_ONLY")).map(k => process.env[k]).find(Boolean);
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || envEnding("_REST_API_URL") || envEnding("_REDIS_REST_URL");
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || envEnding("_REST_API_TOKEN") || envEnding("_REDIS_REST_TOKEN");
const KEY = process.env.MASSIVE_API_KEY;
const MOCK = !KEY && process.env.BD_MEMORY;          // local testing only: synthetic prices
const mem = process.env.BD_MEMORY ? memoryKV() : null;
const HOSTS = ["https://api.massive.com", "https://api.polygon.io"];
const TTL = 60 * 60 * 24;
const PROXY = { BIL: "SHY", VXUS: "EFA" };            // older funds that fill in before these existed (cash, world stocks)

async function upstash(cmds) {
  const r = await fetch(URL_.replace(/\/$/, "") + "/pipeline", { method: "POST", headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error("db " + r.status);
  return (await r.json()).map(x => x.result);
}
const kv = mem || (URL_ && TOKEN ? upstash : null);

class BtError extends Error { constructor(code, msg, status = 400) { super(msg); this.code = code; this.status = status; } }
const ym = d => d.toISOString().slice(0, 7);
function window_(years) {
  const now = new Date(), end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));   // last full month
  const start = new Date(Date.UTC(end.getUTCFullYear() - years - 1, end.getUTCMonth(), 1));   // test years + 12 months of look-back
  const months = []; for (let d = new Date(start); d <= end; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))) months.push(ym(d));
  return { from: months[0] + "-01", to: ym(end) + "-28", months };
}

async function massive(path) {
  let last;
  for (const h of HOSTS) {
    const u = h + path + (path.includes("?") ? "&" : "?") + "apiKey=" + encodeURIComponent(KEY);
    try {
      const r = await fetch(u);
      if (r.status === 401 || r.status === 403) { last = new BtError("massive_auth", "The market data service turned down the API key, or the plan doesn't include this data.", 502); continue; }
      if (r.status === 429) throw new BtError("massive_busy", "The market data service is busy. Wait a minute and run it again.", 503);
      if (!r.ok) { last = new BtError("massive_error", "The market data service had a problem (" + r.status + ").", 502); continue; }
      return await r.json();
    } catch (e) { if (e instanceof BtError && e.code === "massive_busy") throw e; last = e instanceof BtError ? e : new BtError("massive_down", "Couldn't reach the market data service.", 502); }
  }
  throw last;
}
async function all(path) {   // follow next_url pages (dividends, splits)
  let out = [], j = await massive(path), n = 0;
  while (true) { out = out.concat(j.results || []); if (!j.next_url || ++n > 10) break; const nu = new URL(j.next_url); j = await massive(nu.pathname + nu.search.replace(/([?&])apiKey=[^&]*&?/, "$1")); }
  return out;
}

async function series(T, w) {
  const bars = await massive(`/v2/aggs/ticker/${T}/range/1/month/${w.from}/${w.to}?adjusted=true&sort=asc&limit=50000`);
  const res = bars.results || [];
  if (!res.length) return null;
  const close = {}; for (const b of res) close[ym(new Date(b.t + 12 * 3600e3))] = b.c;
  const [divs, splits] = await Promise.all([all(`/v3/reference/dividends?ticker=${T}&ex_dividend_date.gte=${w.from}&limit=1000`), all(`/v3/reference/splits?ticker=${T}&execution_date.gte=${w.from}&limit=1000`)]);
  // dividends are reported in pre-split dollars; prices are split-adjusted, so shrink old dividends by later splits
  const adj = date => splits.filter(s => s.execution_date > date && s.split_from && s.split_to).reduce((f, s) => f * s.split_from / s.split_to, 1);
  const div = {}; for (const d of divs) { if (!d.ex_dividend_date || !(d.cash_amount > 0)) continue; const k = d.ex_dividend_date.slice(0, 7); div[k] = (div[k] || 0) + d.cash_amount * adj(d.ex_dividend_date); }
  // total return index: tr[i] = tr[i-1] * (close[i] + dividends in month i) / close[i-1]
  const tr = []; let prev = null, idx = null;
  for (const m of w.months) {
    const c = close[m];
    if (c == null) { tr.push(prev == null ? null : idx); continue; }
    idx = prev == null ? 100 : idx * (c + (div[m] || 0)) / prev; prev = c; tr.push(+idx.toFixed(4));
  }
  return { tr, first: w.months[tr.findIndex(x => x != null)], divs: Object.keys(div).length };
}

function mockSeries(T, w) {   // deterministic fake prices for local testing
  let h = 0; for (const ch of T) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const drift = { BIL: 0.0015, AGG: 0.002, GLD: 0.005, SPY: 0.009, QQQ: 0.013 }[T] ?? 0.007, vol = { BIL: 0.0005, AGG: 0.015, GLD: 0.04 }[T] ?? 0.05;
  let v = 100; const tr = w.months.map((m, i) => { if (i) { v *= 1 + drift + (rnd() - 0.5) * 2 * vol + (m === "2020-03" ? -0.15 : m === "2022-06" ? -0.08 : 0); } return +v.toFixed(4); });
  const late = process.env.BT_MOCK_GAPS ? { VXUS: "2011-02", BIL: "2007-06" }[T] : null;   // test only: funds that started late
  if (late) { const k = w.months.indexOf(late); if (k > 0) for (let i = 0; i < k; i++) tr[i] = null; }
  return { tr, first: w.months[tr.findIndex(x => x != null)], divs: 0, mock: true };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (!KEY && !MOCK) throw new BtError("no_key", "The Backtest Lab isn't connected to market data yet. Your teacher needs to add MASSIVE_API_KEY in Vercel.", 503);
    const q = req.method === "POST" ? (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {}) : req.query || {};
    const list = [...new Set(String(q.tickers || "").toUpperCase().split(",").map(s => s.trim()).filter(Boolean))];
    if (!list.length) throw new BtError("no_tickers", "Pick at least one investment.");
    if (list.length > 12) throw new BtError("too_many", "Pick 12 investments or fewer.");
    const bad = list.filter(t => !/^[A-Z][A-Z.]{0,5}$/.test(t)); if (bad.length) throw new BtError("bad_ticker", `"${bad[0]}" isn't a ticker symbol. Use letters only, like AAPL.`);
    const years = +q.years === 15 ? 15 : 10;
    const w = window_(years), out = {}, missing = [], proxied = {};
    const ck = t => `bt:v2:${t}:${w.months.at(-1)}:${years}`;
    const cached = kv ? await kv(list.map(t => ["GET", ck(t)])) : list.map(() => null);
    const need = [];
    list.forEach((t, i) => { if (cached[i]) out[t] = typeof cached[i] === "string" ? JSON.parse(cached[i]) : cached[i]; else need.push(t); });
    const fetchOne = t => MOCK ? Promise.resolve(mockSeries(t, w)) : series(t, w);
    const got = await Promise.all(need.map(t => fetchOne(t).then(s => [t, s])));
    const sets = [];
    for (const [t, s] of got) {
      if (!s) { missing.push(t); continue; }
      // a fund that didn't exist yet: fill the earlier months with its proxy's returns
      if (PROXY[t] && s.first > w.months[0]) {
        const p = await fetchOne(PROXY[t]), f = s.tr.findIndex(x => x != null);
        if (p && p.tr[f] != null) { for (let i = 0; i < f; i++) if (p.tr[i] != null) s.tr[i] = +(s.tr[f] * p.tr[i] / p.tr[f]).toFixed(4); s.proxy = PROXY[t]; s.proxyTo = s.first; s.first = w.months[s.tr.findIndex(x => x != null)]; }
      }
      out[t] = s; sets.push(["SET", ck(t), JSON.stringify(s), "EX", TTL]);
    }
    for (const t of list) if (out[t] && out[t].proxy) proxied[t] = { proxy: out[t].proxy, until: out[t].proxyTo };
    // the S&P 500 fund has existed since 1993, so if it starts late the data plan doesn't reach back far enough
    if (out.SPY && out.SPY.first > w.months[0]) throw new BtError("plan_limit", `The market data only goes back to ${out.SPY.first}, so a ${years}-year test isn't available. Use the 10-year test.`, 409);
    if (kv && sets.length) await kv(sets).catch(() => {});
    res.status(200).json({ years, months: w.months, series: out, missing, proxied, mock: !!MOCK, source: MOCK ? "Sample data (local test)" : "Massive (formerly Polygon.io), monthly closes with dividends reinvested" });
  } catch (e) {
    if (e instanceof BtError) res.status(e.status).json({ error: e.code, message: e.message });
    else { console.error(e); res.status(500).json({ error: "server", message: "Something went wrong. Try again." }); }
  }
}
