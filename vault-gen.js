/* The Vault: problem generators for the final exam math heist.
   Every problem is built from random numbers, and the answer and the worked steps come from the same numbers,
   so they can never disagree. Works in the browser (window.VAULT) and in Node (module.exports) for testing. */
(function (root) {
  "use strict";
  const r2 = n => Math.round(n * 100) / 100;
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const between = (r, lo, hi, step = 1) => lo + step * Math.floor(r() * (Math.floor((hi - lo) / step) + 1));
  const num = (n, d) => { const v = Math.abs(n); const dd = d != null ? d : (Number.isInteger(r2(v)) ? 0 : 2); return (n < 0 ? "−" : "") + v.toLocaleString("en-US", { minimumFractionDigits: dd, maximumFractionDigits: dd }); };
  const $ = (n, d) => (n < 0 ? "−$" : "$") + num(Math.abs(n), d);
  const p = (n, d) => num(n, d) + "%";
  const sg = (n, d) => (n > 0 ? "+" : "") + num(n, d);

  const COS = ["Hersey Holdings (HRSY)", "Prairie Pet Supply", "Summit Sportswear", "Voltz Battery Corp.", "Waffle Works Inc.", "Lakeshore Foods", "Skyhook Aerospace", "Nimbus Cloud Co.", "Pine Ridge Apparel", "Redwood Robotics", "Harbor Light Energy", "Maple Street Coffee"];
  const CROPS = [["wheat", "bushels", 4.80, 7.20, ["A bakery", "A cereal company"], ["A wheat farmer", "A grain co-op"]], ["corn", "bushels", 3.60, 5.20, ["A cereal company", "A cattle ranch"], ["A corn farmer", "A grain co-op"]],
    ["soybeans", "bushels", 9.40, 12.80, ["A tofu maker", "A snack company"], ["A soybean farmer", "A grain co-op"]], ["coffee", "pounds", 1.80, 2.90, ["A coffee shop chain", "A coffee roaster"], ["A coffee grower", "A coffee co-op"]],
    ["diesel", "gallons", 2.90, 4.10, ["A trucking company", "A school bus company"], ["A refinery", "A fuel distributor"]], ["sugar", "pounds", 0.18, 0.30, ["A candy maker", "A soda company"], ["A sugar mill", "A sugar beet farmer"]]];

  // ------------------------------------------------------------------ problem types
  const T = {};
  // ---- Unit 1
  T.pe = r => { const pe = between(r, 10, 32), eps = pick(r, [1.5, 2, 2.5, 3, 4, 5]), px = r2(pe * eps), co = pick(r, COS);
    return { story: `${co} trades at ${$(px, 2)} a share and earned ${$(eps, 2)} per share (EPS) over the last year.`, q: "What is its P/E ratio?", suf: "", ans: pe, steps: [`P/E = Price ÷ EPS`, `${$(px, 2)} ÷ ${$(eps, 2)} = ${pe}`] }; };
  T.yld = r => { let y, d, px; do { y = pick(r, [2, 2.5, 3, 4, 5, 6]); d = pick(r, [0.6, 0.8, 1.2, 1.5, 2, 2.4, 3]); px = d / (y / 100); } while (Math.abs(px * 100 - Math.round(px * 100)) > 1e-6); px = r2(px); const co = pick(r, COS);
    return { story: `${co} pays a yearly dividend of ${$(d, 2)} and trades at ${$(px, 2)}.`, q: "What is its dividend yield?", suf: "%", ans: y, steps: [`Dividend yield = Dividend ÷ Price`, `${$(d, 2)} ÷ ${$(px, 2)} = ${r2(y / 100)} = ${p(y)}`] }; };
  T.mcap = r => { const px = between(r, 12, 95), sh = pick(r, [40, 50, 80, 120, 150, 200, 250, 400]), ans = r2(px * sh / 1000), co = pick(r, COS);
    return { story: `${co} trades at ${$(px)} a share and has ${sh} million shares outstanding.`, q: "What is its market cap, in billions of dollars?", pre: "$", suf: "billion", ans, steps: [`Market cap = Price × Shares`, `${$(px)} × ${sh},000,000 = ${$(px * sh * 1e6)}`, `= ${$(ans)} billion`] }; };
  T.pctchg = r => { const old = pick(r, [20, 25, 40, 50, 80]), ch = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4, 5]) * old / 20, now = r2(old + ch), ans = r2(ch / old * 100), co = pick(r, COS);
    return { story: `${co} closed at ${$(old, 2)} yesterday and ${$(now, 2)} today.`, q: "What was today's percent change? (Enter a drop as a negative number.)", suf: "%", ans, steps: [`% change = (New − Old) ÷ Old`, `(${$(now, 2)} − ${$(old, 2)}) ÷ ${$(old, 2)} = ${sg(ch, 2)} ÷ ${num(old, 2)} = ${p(ans, 1)}`] }; };
  T.r72 = r => { const rate = pick(r, [3, 4, 6, 8, 9, 12]), ans = 72 / rate;
    return { story: `Your index fund averages ${rate}% a year.`, q: "Using the Rule of 72, about how many years until your money doubles?", suf: "years", ans, steps: [`Years to double ≈ 72 ÷ rate`, `72 ÷ ${rate} = ${ans} years`] }; };
  T.fv = r => { const amt = pick(r, [1000, 2000, 2500, 5000, 10000]), rate = pick(r, [4, 5, 6, 7, 8]), yrs = pick(r, [10, 15, 20, 30]), ans = r2(amt * Math.pow(1 + rate / 100, yrs));
    return { story: `You invest ${$(amt)} at ${rate}% a year, compounded once a year, and leave it for ${yrs} years.`, q: "What is it worth at the end?", pre: "$", ans, tol: 0.003, steps: [`Future value = Amount × (1 + rate)^years`, `${$(amt)} × ${(1 + rate / 100).toFixed(2)}^${yrs} = ${$(ans, 2)}`] }; };
  T.real = r => { const ret = pick(r, [3, 4, 5, 6, 7, 8]), inf = pick(r, [2, 2.5, 3, 3.5, 4]), ans = r2(ret - inf);
    return { story: `Your savings earn ${ret}% this year. Inflation is ${inf}%.`, q: "About what is your real return? (Enter a loss of buying power as a negative.)", suf: "%", ans, steps: [`Real return ≈ Return − Inflation`, `${ret}% − ${inf}% = ${p(ans, 1)}`] }; };

  // ---- Unit 2
  T.eps = r => { const sh = pick(r, [50, 80, 100, 120, 200, 250]), e = pick(r, [1.2, 1.5, 2, 2.4, 3, 3.5, 4]), ni = r2(sh * e), co = pick(r, COS);
    return { story: `${co} earned net income of ${$(ni)} million and has ${sh} million shares.`, q: "What is its EPS (earnings per share)?", pre: "$", ans: e, steps: [`EPS = Net income ÷ Shares`, `${$(ni)} million ÷ ${sh} million = ${$(e, 2)}`] }; };
  T.growth = r => { const old = pick(r, [2, 4, 5, 6, 8]), g = pick(r, [-20, -10, 10, 15, 20, 25, 40, 50]), now = r2(old * (1 + g / 100)), co = pick(r, COS);
    return { story: `${co}'s revenue went from ${$(old, 1)} billion last year to ${$(now, 2)} billion this year.`, q: "What was its revenue growth rate? (Enter a decline as a negative.)", suf: "%", ans: g, steps: [`Growth = (New − Old) ÷ Old`, `(${num(now, 2)} − ${num(old, 1)}) ÷ ${num(old, 1)} = ${p(g)}`, `Divide by the OLD number.`] }; };
  T.bp = r => { if (r() < 0.5) { const bp = pick(r, [25, 50, 75, 125, 150]);
      return { story: `The Fed raises its rate target by ${bp} basis points.`, q: "How many percentage points is that?", suf: "%", ans: bp / 100, steps: [`100 basis points = 1%`, `${bp} ÷ 100 = ${p(bp / 100, 2)}`] }; }
    const pc = pick(r, [0.25, 0.5, 0.75, 1.5, 2]);
    return { story: `A bond's yield rises by ${p(pc, 2)}.`, q: "How many basis points is that?", suf: "bp", ans: pc * 100, steps: [`1% = 100 basis points`, `${pc} × 100 = ${pc * 100} bp`] }; };
  T.ipoval = r => { const e = pick(r, [20, 30, 40, 50, 75, 80]), m = pick(r, [12, 15, 18, 20, 25]), ans = e * m, co = pick(r, ["Maple Street Coffee", "Redwood Robotics", "Lakeshore Foods", "Harbor Light Energy"]);
    return { story: `${co} is going public. It earns ${$(e)} million a year, and similar companies trade at a P/E of ${m}.`, q: "What is the company worth, in millions?", pre: "$", suf: "million", ans, steps: [`Company value = Earnings × P/E multiple`, `${$(e)} million × ${m} = ${$(ans)} million`] }; };
  T.ipopx = r => { const sh = pick(r, [20, 25, 40, 50, 60, 80]), px = pick(r, [12, 15, 18, 20, 24, 25, 30]), val = sh * px, co = pick(r, ["Maple Street Coffee", "Redwood Robotics", "Lakeshore Foods", "Harbor Light Energy"]);
    return { story: `The underwriter values ${co} at ${$(val)} million. It will sell ${sh} million shares.`, q: "What should one share cost at the IPO?", pre: "$", ans: px, steps: [`Share price = Company value ÷ Shares`, `${$(val)} million ÷ ${sh} million = ${$(px, 2)}`] }; };
  T.fiveyr = r => { const amt = pick(r, [5000, 10000, 20000]), ret = pick(r, [-20, -15, 30, 45, 60, 90, 110]), ans = r2(amt * (1 + ret / 100)), co = pick(r, COS);
    return { story: `The stock page says ${co}'s 5-year return is ${sg(ret)}%. You invested ${$(amt)} five years ago.`, q: "What is your investment worth now?", pre: "$", ans, steps: [`Value = Amount × (1 + return)`, `${$(amt)} × ${(1 + ret / 100).toFixed(2)} = ${$(ans)}`] }; };

  // ---- Unit 4 Bonds
  T.coupon = r => { const face = pick(r, [1000, 5000, 10000]), c = pick(r, [3, 3.5, 4, 4.5, 5, 6, 7.5]), ans = r2(face * c / 100);
    return { story: `You own a ${$(face)} bond with a ${c}% coupon.`, q: "How much interest does it pay you each year?", pre: "$", ans, steps: [`Coupon payment = Face value × Coupon rate`, `${$(face)} × ${c}% = ${$(ans)}`] }; };
  T.fair = r => { const t = pick(r, [3.5, 3.8, 4, 4.2, 4.5]), rt = pick(r, [["AA", 0.5], ["A", 1.0], ["BBB", 1.5], ["BB", 3.0], ["B", 4.5]]), ans = r2(t + rt[1]);
    return { story: `The Treasury rate is ${p(t, 1)}. ${rt[0]}-rated bonds need a spread of +${p(rt[1], 1)}.`, q: `What is the fair yield for a ${rt[0]} bond?`, suf: "%", ans, steps: [`Fair yield = Treasury rate + Spread`, `${p(t, 1)} + ${p(rt[1], 1)} = ${p(ans, 1)}`] }; };
  T.debtload = r => { const e = pick(r, [80, 120, 150, 200, 250]), y = pick(r, [1.5, 2, 2.5, 3, 4, 5, 6]), d = r2(e * y), co = pick(r, COS);
    return { story: `${co} owes ${$(d)} million in total debt and earns ${$(e)} million a year.`, q: "What is its debt load (years of earnings to pay off the debt)?", suf: "years", ans: y, steps: [`Debt load = Total debt ÷ Earnings`, `${$(d)}M ÷ ${$(e)}M = ${num(y, 1)} years`, `Lower is safer.`] }; };
  T.cover = r => { const i = pick(r, [10, 15, 20, 25, 40]), x = pick(r, [1.5, 2, 3, 4, 6, 8, 10]), e = r2(i * x), co = pick(r, COS);
    return { story: `${co} earns ${$(e)} million a year and pays ${$(i)} million a year in interest.`, q: "What is its interest coverage?", suf: "x", ans: x, steps: [`Interest coverage = Earnings ÷ Interest`, `${$(e)}M ÷ ${$(i)}M = ${num(x, 1)}x`, `Higher is safer.`] }; };
  T.cushion = r => { const due = pick(r, [40, 50, 60, 80, 100]), x = pick(r, [0.5, 0.8, 1.2, 1.5, 2, 2.5]), cash = r2(due * x), co = pick(r, COS);
    return { story: `${co} has ${$(cash)} million in cash and ${$(due)} million of debt coming due next year.`, q: "What is its cash cushion?", suf: "", ans: x, steps: [`Cash cushion = Cash ÷ Debt due next year`, `${$(cash)}M ÷ ${$(due)}M = ${num(x, 1)}`, x >= 1 ? `Above 1: it can pay what's due.` : `Below 1: it can't cover what's due from cash alone.`] }; };
  T.pricechg = r => { const s = pick(r, [2, 4, 5, 6, 8, 10, 15]), ch = pick(r, [-1, -0.5, 0.25, 0.5, 1]), ans = r2(-s * ch);
    return { story: `Your bond's rate sensitivity is ${s}. Interest rates ${ch > 0 ? "RISE" : "FALL"} ${p(Math.abs(ch), 2)}.`, q: "What is the bond's price change? (Enter a drop as a negative.)", suf: "%", ans, steps: [`Price change ≈ −Rate sensitivity × Rate change`, `−${s} × (${sg(ch, 2)}%) = ${sg(ans, 2)}%`, `Rates and prices move opposite.`] }; };
  T.total = r => { const y = pick(r, [3, 4, 4.5, 5, 6]), pc = pick(r, [-6, -4, -2, 2, 3, 5]), ans = r2(y + pc);
    return { story: `Your bond yields ${p(y, 1)} this year, and its price ${pc < 0 ? "falls" : "rises"} ${p(Math.abs(pc))}.`, q: "What is your total return?", suf: "%", ans, steps: [`Total return = Yield + Price change`, `${p(y, 1)} + (${sg(pc)}%) = ${sg(ans, 1)}%`] }; };
  T.curve = r => { const ten = pick(r, [3.8, 4.1, 4.25, 4.5, 4.7]), three = pick(r, [2.9, 3.4, 4.0, 4.6, 5.2, 5.4]), ans = r2(ten - three);
    const shape = ans < 0 ? "inverted" : ans < 1 ? "flat" : "normal";
    return { story: `The 10-year Treasury yields ${p(ten, 2)}. The 3-month Treasury yields ${p(three, 2)}.`, q: "What is the yield curve spread? (Enter a negative spread as negative.)", suf: "", ans, steps: [`Spread = 10-year − 3-month`, `${num(ten, 2)} − ${num(three, 2)} = ${sg(ans, 2)}`, `That curve is ${shape}.`] }; };

  // ---- Unit 5 Derivatives
  const crop = r => { const c = pick(r, CROPS), lo = c[2], hi = c[3], step = c[2] < 1 ? 0.01 : 0.1;
    const f = r2(between(r, Math.round(lo / step), Math.round(hi / step)) * step); let m; do { m = r2(between(r, Math.round(lo / step), Math.round(hi / step)) * step) } while (m === f);
    const q = c[0] === "sugar" ? pick(r, [100000, 200000]) : c[0] === "coffee" ? pick(r, [20000, 40000]) : pick(r, [5000, 10000, 20000]);
    const dp = step < 0.1 ? 2 : 2; return { name: c[0], unit: c[1], f, m, qty: q, dp, buyers: c[4], sellers: c[5] }; };
  T.futbuy = r => { const c = crop(r), ans = r2((c.m - c.f) * c.qty), who = pick(r, c.buyers);
    return { story: `${who} BOUGHT ${c.name} futures for ${num(c.qty)} ${c.unit} at ${$(c.f, 2)}. At delivery the market price is ${$(c.m, 2)}.`, q: "What is the gain or loss on the futures? (Enter a loss as negative.)", pre: "$", ans, steps: [`Bought futures = (Delivery price − Futures price) × Quantity`, `(${$(c.m, 2)} − ${$(c.f, 2)}) × ${num(c.qty)} = ${$(ans)}`, `Either way, it ends up paying its locked price of ${$(c.f, 2)}.`] }; };
  T.futsell = r => { const c = crop(r), ans = r2((c.f - c.m) * c.qty), who = pick(r, c.sellers);
    return { story: `${who} SOLD ${c.name} futures for ${num(c.qty)} ${c.unit} at ${$(c.f, 2)}. At delivery the market price is ${$(c.m, 2)}.`, q: "What is the gain or loss on the futures? (Enter a loss as negative.)", pre: "$", ans, steps: [`Sold futures = (Futures price − Delivery price) × Quantity`, `(${$(c.f, 2)} − ${$(c.m, 2)}) × ${num(c.qty)} = ${$(ans)}`, `Either way, it ends up getting its locked price of ${$(c.f, 2)}.`] }; };
  T.optcost = r => { const prem = pick(r, [0.75, 1.25, 1.5, 2, 2.5, 3.2, 4]), n = pick(r, [1, 2, 3, 4, 5, 10]), ans = r2(prem * 100 * n), kind = pick(r, ["call", "put"]);
    return { story: `You buy ${n} ${kind} contract${n > 1 ? "s" : ""} with a premium of ${$(prem, 2)}.`, q: "What is your total cost?", pre: "$", ans, steps: [`Cost = Premium × 100 × Contracts`, `${$(prem, 2)} × 100 × ${n} = ${$(ans)}`] }; };
  T.callbe = r => { const k = pick(r, [25, 30, 35, 40, 50, 60, 75]), prem = pick(r, [1, 1.5, 2, 2.5, 3, 4]), ans = r2(k + prem);
    return { story: `A call option has a ${$(k)} strike and costs a ${$(prem, 2)} premium.`, q: "What is its breakeven price?", pre: "$", ans, steps: [`Call breakeven = Strike + Premium`, `${$(k)} + ${$(prem, 2)} = ${$(ans, 2)}`] }; };
  T.putbe = r => { const k = pick(r, [30, 40, 50, 60, 70, 80]), prem = pick(r, [1, 1.5, 2, 3, 4, 5]), ans = r2(k - prem);
    return { story: `A put option has a ${$(k)} strike and costs a ${$(prem, 2)} premium.`, q: "What is its breakeven price?", pre: "$", ans, steps: [`Put breakeven = Strike − Premium`, `${$(k)} − ${$(prem, 2)} = ${$(ans, 2)}`] }; };
  T.callprof = r => { const k = pick(r, [30, 40, 50, 60]), prem = pick(r, [2, 2.5, 3, 4]), n = pick(r, [1, 2, 3]), up = r() < 0.8, close = up ? k + prem + pick(r, [1, 2, 3, 5, 8]) : k - pick(r, [1, 3, 5]), co = pick(r, COS);
    const ans = up ? r2((close - k - prem) * 100 * n) : r2(-prem * 100 * n);
    return { story: `You buy ${n} call contract${n > 1 ? "s" : ""} on ${co}: strike ${$(k)}, premium ${$(prem, 2)}. The stock closes at ${$(close, 2)}.`, q: "What is your profit? (Enter a loss as negative.)", pre: "$", ans,
      steps: up ? [`Call profit = (Close − Strike − Premium) × 100 × Contracts`, `(${$(close, 2)} − ${$(k)} − ${$(prem, 2)}) × 100 × ${n} = ${$(ans)}`] : [`The stock closed below the strike, so you let the call expire.`, `You lose the premium: ${$(prem, 2)} × 100 × ${n} = ${$(ans)}`] }; };
  T.putprof = r => { const k = pick(r, [40, 50, 60, 70]), prem = pick(r, [1.5, 2, 3, 4]), n = pick(r, [1, 2]), down = r() < 0.8, close = down ? k - prem - pick(r, [1, 2, 4, 6]) : k + pick(r, [2, 4]), co = pick(r, COS);
    const ans = down ? r2((k - close - prem) * 100 * n) : r2(-prem * 100 * n);
    return { story: `You buy ${n} put contract${n > 1 ? "s" : ""} on ${co}: strike ${$(k)}, premium ${$(prem, 2)}. The stock closes at ${$(close, 2)}.`, q: "What is your profit? (Enter a loss as negative.)", pre: "$", ans,
      steps: down ? [`Put profit = (Strike − Close − Premium) × 100 × Contracts`, `(${$(k)} − ${$(close, 2)} − ${$(prem, 2)}) × 100 × ${n} = ${$(ans)}`] : [`The stock closed above the strike, so you let the put expire.`, `You lose the premium: ${$(prem, 2)} × 100 × ${n} = ${$(ans)}`] }; };
  T.swap = r => { const loan = pick(r, [2, 3, 4, 5, 8]) * 1e6, rate = pick(r, [4, 4.5, 5, 5.5, 6]), ans = r2(loan * rate / 100);
    return { story: `A company swaps the payments on its ${$(loan)} loan to a fixed ${p(rate, 1)}.`, q: "What is its yearly fixed payment?", pre: "$", ans, steps: [`Payment = Loan × Rate`, `${$(loan)} × ${p(rate, 1)} = ${$(ans)}`] }; };
  T.varpay = r => { const loan = pick(r, [2, 4, 5]) * 1e6, ff = pick(r, [2.5, 3, 3.5, 4.5]), sp = pick(r, [1, 1.5, 2]), ans = r2(loan * (ff + sp) / 100);
    return { story: `A ${$(loan)} loan charges a variable rate: the Federal Funds Rate + ${p(sp, 1)}. The Federal Funds Rate is ${p(ff, 1)}.`, q: "What is this year's interest payment?", pre: "$", ans, steps: [`Variable rate = ${p(ff, 1)} + ${p(sp, 1)} = ${p(ff + sp, 1)}`, `${$(loan)} × ${p(ff + sp, 1)} = ${$(ans)}`] }; };
  T.cds = r => { const face = pick(r, [1, 2, 5, 10]) * 1e6, rate = pick(r, [0.5, 1, 1.5, 2, 3, 4]), ans = r2(face * rate / 100);
    return { story: `You buy credit default swap protection on ${$(face)} of bonds at ${p(rate, 1)} a year.`, q: "What is your yearly premium?", pre: "$", ans, steps: [`CDS premium = Face value × Rate`, `${$(face)} × ${p(rate, 1)} = ${$(ans)}`] }; };

  // ---- Unit 7 Investment Theory
  T.below = r => { const hi = pick(r, [40, 50, 60, 80, 100, 120]), d = pick(r, [10, 15, 20, 25, 30, 35, 40, 50]), px = r2(hi * (1 - d / 100)), co = pick(r, COS);
    return { story: `${co}'s 52-week high was ${$(hi)}. It trades at ${$(px, 2)} today.`, q: "How far below its high is it, in percent?", suf: "%", ans: d, steps: [`% below high = (High − Price) ÷ High`, `(${$(hi)} − ${$(px, 2)}) ÷ ${$(hi)} = ${p(d)}`] }; };
  T.mos = r => { const bv = pick(r, [20, 30, 40, 50, 60, 80]), m = pick(r, [10, 20, 25, 30, 40]), px = r2(bv * (1 - m / 100)), co = pick(r, COS);
    return { story: `${co}'s book value is ${$(bv)} a share. The stock trades at ${$(px, 2)}.`, q: "What is the margin of safety?", suf: "%", ans: m, steps: [`Margin of safety = (Book value − Price) ÷ Book value`, `(${$(bv)} − ${$(px, 2)}) ÷ ${$(bv)} = ${p(m)}`] }; };
  T.stop = r => { const buy = pick(r, [20, 30, 40, 50]), hi = buy + pick(r, [10, 20, 30, 40]), s = pick(r, [10, 15, 20, 25]), ans = r2(hi * (1 - s / 100));
    return { story: `You bought at ${$(buy)}. The stock climbed to a high of ${$(hi)}. Your trailing stop is ${s}%.`, q: "What is your stop price?", pre: "$", ans, steps: [`Trailing stop = Highest price × (1 − stop %)`, `${$(hi)} × ${(1 - s / 100).toFixed(2)} = ${$(ans, 2)}`, `It follows the high, not what you paid.`] }; };
  T.fear = r => { const pd = pick(r, [25, 30, 35, 40, 45, 50, 60]), prd = pick(r, [0, 5, 10, 15, 20]), ans = pd - prd, co = pick(r, COS);
    return { story: `${co}'s stock is down ${pd}% from its high, but its profits are down only ${prd}%.`, q: "What is the fear gap, in percentage points?", suf: "points", ans, steps: [`Fear gap = % price drop − % profit drop`, `${pd} − ${prd} = ${ans} points`, ans >= 20 ? `A big gap: fear pushed the price down more than the business fell. A contrarian takes a look.` : `A small gap: the price fell about as much as the business did.`] }; };
  T.hpr = r => { const buy = pick(r, [20, 25, 40, 50, 80]), g = pick(r, [-20, -10, 10, 15, 20, 25, 40]), sell = r2(buy * (1 + g / 100)), co = pick(r, COS);
    return { story: `You bought ${co} at ${$(buy)} and sold it at ${$(sell, 2)}. It paid no dividends.`, q: "What is your holding period return? (Enter a loss as negative.)", suf: "%", ans: g, steps: [`Holding period return = (Sell − Buy) ÷ Buy`, `(${$(sell, 2)} − ${$(buy)}) ÷ ${$(buy)} = ${p(g)}`] }; };
  T.pe7 = r => { const e = pick(r, [1.2, 1.5, 2, 2.5, 4]), pe = pick(r, [8, 12, 15, 20, 30, 40]), px = r2(e * pe), co = pick(r, COS);
    return { story: `A fundamental analyst looks at ${co}: price ${$(px, 2)}, EPS ${$(e, 2)}.`, q: "What P/E does she find?", suf: "", ans: pe, steps: [`P/E = Price ÷ EPS`, `${$(px, 2)} ÷ ${$(e, 2)} = ${pe}`, `She's paying ${$(pe)} for each $1 of yearly profit.`] }; };
  T.fee = r => { const amt = pick(r, [10000, 20000]), yrs = pick(r, [20, 30]), g = 7, a = r2(amt * Math.pow(1 + (g - 0.03) / 100, yrs)), b = r2(amt * Math.pow(1 + (g - 1) / 100, yrs)), ans = r2(a - b);
    return { story: `${$(amt)} grows for ${yrs} years at 7% a year. An index fund charges 0.03% (so you earn 6.97%). An active fund charges 1% (so you earn 6%).`, q: "How many more dollars do you end with in the index fund?", pre: "$", ans, tol: 0.006, steps: [`Index: ${$(amt)} × 1.0697^${yrs} = ${$(a, 2)}`, `Active: ${$(amt)} × 1.06^${yrs} = ${$(b, 2)}`, `Difference: ${$(ans, 2)}`] }; };

  // ------------------------------------------------------------------ vaults
  const VAULTS = [
    { id: "v1", unit: 1, name: "The Ticker Room", topic: "Unit 1: Financial Markets Overview", types: ["pe", "yld", "mcap", "pctchg", "r72", "fv", "real"],
      formulas: { pe: "P/E = Price ÷ EPS", yld: "Dividend yield = Dividend ÷ Price", mcap: "Market cap = Price × Shares", pctchg: "% change = (New − Old) ÷ Old", r72: "Years to double ≈ 72 ÷ rate", fv: "Future value = Amount × (1 + rate)^years", real: "Real return ≈ Return − Inflation" } },
    { id: "v2", unit: 2, name: "The IPO Room", topic: "Unit 2: The Markets", types: ["eps", "growth", "bp", "ipoval", "ipopx", "fiveyr"],
      formulas: { eps: "EPS = Net income ÷ Shares", growth: "Growth = (New − Old) ÷ Old", bp: "100 basis points = 1%", ipoval: "Company value = Earnings × P/E multiple", ipopx: "Share price = Company value ÷ Shares", fiveyr: "Value = Amount × (1 + return)" } },
    { id: "v3", unit: 4, name: "The Bond Vault", topic: "Unit 4: Bonds", types: ["coupon", "fair", "debtload", "cover", "cushion", "pricechg", "total", "curve"],
      formulas: { coupon: "Coupon payment = Face value × Coupon rate", fair: "Fair yield = Treasury rate + Spread", debtload: "Debt load = Total debt ÷ Earnings", cover: "Interest coverage = Earnings ÷ Interest", cushion: "Cash cushion = Cash ÷ Debt due next year", pricechg: "Price change ≈ −Rate sensitivity × Rate change", total: "Total return = Yield + Price change", curve: "Spread = 10-year yield − 3-month yield" } },
    { id: "v4", unit: 5, name: "The Derivatives Desk", topic: "Unit 5: Derivatives", types: ["futbuy", "futsell", "optcost", "callbe", "putbe", "callprof", "putprof", "swap", "varpay", "cds"],
      formulas: { futbuy: "Bought futures = (Delivery − Futures price) × Quantity", futsell: "Sold futures = (Futures price − Delivery) × Quantity", optcost: "Cost = Premium × 100 × Contracts", callbe: "Call breakeven = Strike + Premium", putbe: "Put breakeven = Strike − Premium", callprof: "Call profit = (Close − Strike − Premium) × 100 × Contracts", putprof: "Put profit = (Strike − Close − Premium) × 100 × Contracts", swap: "Payment = Loan × Rate", varpay: "Payment = Loan × (Federal Funds Rate + spread)", cds: "CDS premium = Face value × Rate" } },
    { id: "v5", unit: 7, name: "The Strategy Room", topic: "Unit 7: Investment Theory", types: ["below", "mos", "stop", "fear", "hpr", "pe7", "fee"],
      formulas: { below: "% below high = (High − Price) ÷ High", mos: "Margin of safety = (Book value − Price) ÷ Book value", stop: "Trailing stop = Highest price × (1 − stop %)", fear: "Fear gap = % price drop − % profit drop", hpr: "Holding period return = (Sell − Buy) ÷ Buy", pe7: "P/E = Price ÷ EPS", fee: "Value = Amount × (1 + rate)^years" } }
  ];
  const NAMES = { pe: "P/E ratio", yld: "Dividend yield", mcap: "Market cap", pctchg: "Percent change", r72: "Rule of 72", fv: "Future value (compounding)", real: "Real return",
    eps: "EPS", growth: "Revenue growth", bp: "Basis points", ipoval: "IPO company value", ipopx: "IPO share price", fiveyr: "5-year return",
    coupon: "Coupon payment", fair: "Fair yield", debtload: "Debt load", cover: "Interest coverage", cushion: "Cash cushion", pricechg: "Bond price change", total: "Bond total return", curve: "Yield curve spread",
    futbuy: "Bought futures", futsell: "Sold futures", optcost: "Option cost", callbe: "Call breakeven", putbe: "Put breakeven", callprof: "Call profit", putprof: "Put profit", swap: "Swap fixed payment", varpay: "Variable loan payment", cds: "CDS premium",
    below: "% below high", mos: "Margin of safety", stop: "Trailing stop", fear: "Fear gap", hpr: "Holding period return", pe7: "P/E ratio", fee: "Fee drag" };

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function make(type, r) { const vault = VAULTS.find(v => v.types.includes(type)); const q = T[type](r); return { type, name: NAMES[type], formula: vault.formulas[type], ...q }; }
  function vaultSet(vault, count, r) { const ts = vault.types.slice(); for (let i = ts.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ts[i], ts[j]] = [ts[j], ts[i]]; } return ts.slice(0, count).map(t => make(t, r)); }
  function parse(s) { if (s == null) return NaN; let t = String(s).trim().replace(/[−–—]/g, "-").replace(/[$,%\s]/g, "").replace(/(x|bp|years?|points?|billion|million)$/i, "");
    if (/^\(.*\)$/.test(t)) t = "-" + t.slice(1, -1); if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return NaN; return parseFloat(t); }
  function check(q, input) { const v = parse(input); if (isNaN(v)) return null; const tol = Math.max(0.011, Math.abs(q.ans) * (q.tol || 0.001)); return Math.abs(v - q.ans) <= tol; }
  function show(q) { const d = (q.pre === "$" && !Number.isInteger(r2(q.ans))) ? 2 : undefined; return (q.pre === "$" ? $(q.ans, d) : num(q.ans, Number.isInteger(r2(q.ans)) ? 0 : 2)) + (q.suf ? (q.suf === "%" || q.suf === "x" ? "" : " ") + q.suf : ""); }
  const api = { T, VAULTS, NAMES, rng, make, vaultSet, parse, check, show };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.VAULT = api;
})(typeof window !== "undefined" ? window : globalThis);
