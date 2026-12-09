// The Backtest Lab engine. Pure functions: runs a student's rules on monthly total-return series.
// Used by backtest.html and by the test scripts.
export const FUNDS = [
  ["SPY", "S&P 500 index fund", "The 500 biggest US companies"],
  ["QQQ", "Tech stocks fund", "Nasdaq-100: Apple, Microsoft, Nvidia and more"],
  ["IWM", "Small companies fund", "Russell 2000: 2,000 smaller US companies"],
  ["VXUS", "World stocks fund", "Thousands of companies outside the US"],
  ["AGG", "Bond fund", "US government and company bonds"],
  ["GLD", "Gold", "Tracks the price of gold"],
  ["VNQ", "Real estate fund", "REITs: apartments, offices, warehouses"],
  ["DBC", "Commodities fund", "Oil, metals, crops"]
];
export const CASH = "BIL";   // cash earns the T-bill rate (a T-bill fund)
export const BENCH = "SPY";
export const MEASURES = {
  t3: ["3-month price trend", "% change over the last 3 months"],
  t6: ["6-month price trend", "% change over the last 6 months"],
  t12: ["12-month price trend", "% change over the last 12 months"],
  dh: ["drop from its 12-month high", "% below its highest price in the last year"],
  ma: ["distance from its 10-month average", "% above (+) or below (−) its average price"],
  gain: ["gain since I bought it", "% up (+) or down (−) from my buy price"]
};
export const START = 10000;
const pct = (a, b) => (a / b - 1) * 100;

export function measure(m, s, i, entry) {
  const v = s[i]; if (v == null) return null;
  const back = n => (i - n >= 0 && s[i - n] != null ? s[i - n] : null);
  if (m === "t3" || m === "t6" || m === "t12") { const b = back(+m.slice(1)); return b == null ? null : pct(v, b); }
  if (m === "dh") { let hi = -1; for (let k = Math.max(0, i - 11); k <= i; k++) if (s[k] != null) hi = Math.max(hi, s[k]); return hi > 0 ? (1 - v / hi) * 100 : null; }
  if (m === "ma") { let t = 0, n = 0; for (let k = i - 9; k <= i; k++) { if (k < 0 || s[k] == null) return null; t += s[k]; n++; } return pct(v, t / n); }
  if (m === "gain") return entry ? pct(v, entry) : null;
  return null;
}
const test = (rule, val) => val != null && (rule.dir === "above" ? val > rule.n : val < rule.n);

// strategy: { kind: "mix"|"rules", assets: [tickers], mix: {w: {T: pct, CASH: pct}, reb: "never"|"year"|"quarter"|"month", band: 0|5|10},
//   rules: { buy: {m, dir, n}, sell: {m, dir, n}|null, stop: pct|null, each: pct, max: pct, cash: pct, idle: "cash"|"SPY", check: "month"|"quarter"|"year" } }
export function run(strat, data) {
  const M = data.months, N = M.length, L = N - ((data.years || 10) * 12 + 1);   // test months L..N-1, and 12 months before L for look-back
  const S = data.series, tr = T => S[T] ? S[T].tr : null;
  const cashS = tr(CASH), benchS = tr(BENCH);
  if (!cashS || !benchS) throw new Error("missing cash or S&P 500 data");
  const assets = strat.assets.filter(T => tr(T));
  const units = {}, entry = {}, high = {}, log = [];
  let cash = START, park = 0;                                   // park = units of SPY holding idle cash
  const val = (T, i) => (units[T] || 0) * tr(T)[i];
  const total = i => cash + park * benchS[i] + Object.keys(units).reduce((s, T) => s + val(T, i), 0);
  const ok = (T, i) => tr(T)[i] != null && (i < 12 || tr(T)[i - 12] != null);    // needs a year of history to trade
  const buy = (T, i, amt, why) => { if (amt < 1) return; cash -= amt; units[T] = (units[T] || 0) + amt / tr(T)[i]; if (!entry[T]) { entry[T] = tr(T)[i]; high[T] = tr(T)[i]; } log.push({ m: M[i], act: "Buy", T, amt, why }); };
  const sell = (T, i, frac, why) => { const amt = val(T, i) * frac; if (amt < 1) return; cash += amt; units[T] *= 1 - frac; if (frac >= 0.999) { delete units[T]; delete entry[T]; delete high[T]; } log.push({ m: M[i], act: "Sell", T, amt, why }); };
  const every = { month: 1, quarter: 3, year: 12 };
  const values = [], invested = [];
  for (let i = L; i < N; i++) {
    if (i > L) cash *= cashS[i] / cashS[i - 1];
    for (const T in high) high[T] = Math.max(high[T], tr(T)[i]);
    const tv = () => total(i), isCheck = (i - L) % every[strat.kind === "mix" ? "month" : strat.rules.check] === 0;
    if (strat.kind === "mix") {
      const w = strat.mix.w, step = { never: 0, month: 1, quarter: 3, year: 12 }[strat.mix.reb];
      const drift = () => assets.some(T => Math.abs(val(T, i) / tv() * 100 - (w[T] || 0)) > strat.mix.band);
      const sched = i === L || (step && (i - L) % step === 0) || (strat.mix.band > 0 && drift());
      if (sched) {
        const t0 = tv(), first = i === L;
        for (const T of assets) { const target = t0 * (w[T] || 0) / 100, now = val(T, i); if (now - target > t0 * 0.005) sell(T, i, (now - target) / now, first ? "start" : "rebalance"); }
        for (const T of assets) { const target = t0 * (w[T] || 0) / 100, now = val(T, i); if (target - now > t0 * 0.005 && ok(T, i)) buy(T, i, Math.min(cash, target - now), first ? "start" : "rebalance"); }
      }
    } else {
      const r = strat.rules;
      if (r.stop) for (const T of Object.keys(units)) if (tr(T)[i] <= high[T] * (1 - r.stop / 100)) sell(T, i, 1, `stop: ${r.stop}% below its high`);
      if (isCheck) {
        if (r.sell) for (const T of Object.keys(units)) { const v = measure(r.sell.m, tr(T), i, entry[T]); if (test(r.sell, v)) sell(T, i, 1, `${MEASURES[r.sell.m][0]} ${v.toFixed(0)}%`); }
        if (park) { cash += park * benchS[i]; park = 0; }
        const t0 = tv();
        for (const T of Object.keys(units)) { const s = val(T, i) / t0 * 100; if (s > r.max + 0.5) sell(T, i, 1 - r.max / s, `over the ${r.max}% limit`); }
        const cands = assets.filter(T => !units[T] && ok(T, i)).map(T => [T, measure(r.buy.m, tr(T), i, null)]).filter(([, v]) => test(r.buy, v))
          .sort((a, b) => r.buy.dir === "above" ? b[1] - a[1] : a[1] - b[1]);
        for (const [T, v] of cands) { const room = cash - t0 * r.cash / 100; const amt = Math.min(t0 * r.each / 100, room); if (amt < t0 * 0.01) break; buy(T, i, amt, `${MEASURES[r.buy.m][0]} ${v.toFixed(0)}%`); }
        if (r.idle === "SPY") { const extra = cash - tv() * r.cash / 100; if (extra > 1) { park = extra / benchS[i]; cash -= extra; } }
      }
    }
    values.push(total(i)); invested.push(1 - cash / total(i));
  }
  const bench = []; for (let i = L; i < N; i++) bench.push(START * benchS[i] / benchS[L]);
  return { months: M.slice(L), values, bench, log, ...stats(M.slice(L), values), b: stats(M.slice(L), bench), invested: invested.reduce((a, b) => a + b, 0) / invested.length * 100,
    trades: log.filter(t => !(t.m === M[L] && t.act === "Buy")).length, start: log.filter(t => t.m === M[L] && t.act === "Buy").length, skipped: strat.assets.filter(T => !tr(T)) };
}

export function stats(months, v) {
  const end = v.at(-1), years = (v.length - 1) / 12;
  let hi = v[0], dd = 0, ddPeak = 0, ddLow = 0, pk = 0;
  v.forEach((x, i) => { if (x > hi) { hi = x; pk = i; } const d = (1 - x / hi) * 100; if (d > dd) { dd = d; ddPeak = pk; ddLow = i; } });
  const yrs = {}; months.forEach((m, i) => { const y = m.slice(0, 4); if (!yrs[y]) yrs[y] = { first: i === 0 ? 0 : i - 1, last: i }; yrs[y].last = i; });
  const yearly = Object.entries(yrs).map(([y, o]) => ({ y, r: pct(v[o.last], v[o.first]), part: months[o.last].slice(5) !== "12" || (o.first === 0 && months[0].slice(5) !== "12" && months[0].slice(0, 4) === y) }))
    .filter(x => !(x.y === months[0].slice(0, 4) && months[0].slice(5) === "12"));
  const full = yearly.filter(x => !x.part);
  const best = full.reduce((a, b) => (b.r > (a ? a.r : -1e9) ? b : a), null), worst = full.reduce((a, b) => (b.r < (a ? a.r : 1e9) ? b : a), null);
  return { end, total: pct(end, v[0]), cagr: (Math.pow(end / v[0], 1 / years) - 1) * 100, dd, ddFrom: months[ddPeak], ddTo: months[ddLow], yearly, best, worst };
}

export const EXAMPLES = {
  bogle: { name: "The Boglehead", kind: "mix", assets: ["SPY", "VXUS", "AGG"], mix: { w: { SPY: 60, VXUS: 20, AGG: 20 }, reb: "year", band: 0 } },
  weather: { name: "All Weather", kind: "mix", assets: ["SPY", "AGG", "GLD", "DBC"], mix: { w: { SPY: 30, AGG: 40, GLD: 15, DBC: 15 }, reb: "year", band: 0 } },
  trend: { name: "The Trend Rider", kind: "rules", assets: ["SPY", "QQQ", "IWM", "VXUS", "AGG", "GLD", "VNQ"], rules: { buy: { m: "t6", dir: "above", n: 10 }, sell: null, stop: 15, each: 25, max: 25, cash: 0, idle: "SPY", check: "month" } },
  dip: { name: "The Dip Buyer", kind: "rules", assets: ["SPY", "QQQ", "IWM", "VXUS", "VNQ"], rules: { buy: { m: "dh", dir: "above", n: 15 }, sell: { m: "gain", dir: "above", n: 30 }, stop: null, each: 30, max: 40, cash: 10, idle: "cash", check: "month" } }
};
