/* ======================================================================
   Test Sim question bank: look-alike practice for the Unit 1, 2, 4, 5 and 7 tests.
   Same skills and format as the real tests, but new wording, and the math questions
   generate new numbers every time, so the real tests stay secure.
   Each item: { id, u, sec, g(r) } where g returns { p, o:[CORRECT, wrong, wrong, wrong, ...], x, setup? }.
   Unit 5 items also say calc:true when "None of the above" may be the right answer (like the real test).
   window.TS.inst(item, seed) builds one shuffled instance. No em dashes anywhere.
   ====================================================================== */
(function () {
"use strict";
const UNITS = [
  { id: "u1", num: 1, name: "Financial Markets Overview", short: "Unit 1: Markets Overview" },
  { id: "u2", num: 2, name: "Bulls, Bears & the Fed", short: "Unit 2: Bulls, Bears & the Fed" },
  { id: "u4", num: 4, name: "Bonds", short: "Unit 4: Bonds" },
  { id: "u5", num: 5, name: "Derivatives", short: "Unit 5: Derivatives" },
  { id: "u7", num: 7, name: "Investment Theory", short: "Unit 7: Investment Theory" },
];
// ---------- helpers
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const I = (r, a, b, s = 1) => a + s * Math.floor(r() * (Math.round((b - a) / s) + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const rd = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const num = (n, d = 2) => { n = rd(n, d); return n.toLocaleString("en-US", { maximumFractionDigits: d }); };
const money = (n, cents) => { n = rd(n, 2); const s = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: cents || !Number.isInteger(n) ? 2 : 0, maximumFractionDigits: 2 }); return (n < 0 ? "−$" : "$") + s; };
const m2 = (n) => money(n, true);
const pct = (n, d = 1) => (n < 0 ? "−" : "") + num(Math.abs(n), d) + "%";
const sgn = (n, d = 2) => (n < 0 ? "−" : "+") + Math.abs(rd(n, d)).toFixed(d);
const tbl = (head, rows) => `<table class="ts-t"><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
const S = (p, o, x) => () => ({ p, o, x });           // static question
const B = [];
const add = (u, sec, id, g, extra) => B.push(Object.assign({ id: u + "-" + id, u, sec, g }, extra || {}));

/* =========================== UNIT 1: FINANCIAL MARKETS OVERVIEW =========================== */
{
const u = "u1";
add(u, "What investing is", "def", S("Which statement best describes investing?", ["Giving up money you could spend now because you expect to have more later", "Spending money on things you will use up soon", "Keeping every dollar in a checking account", "Earning a return the government promises"], "Investing = give something up now, expect more later, and accept some risk."));
add(u, "What investing is", "opp", (r) => { const amt = pick(r, [800, 1500, 2500, 4000]), thing = pick(r, ["a new gaming PC", "concert tickets", "a spring break trip", "new speakers"]);
  return { p: `You spend ${money(amt)} on ${thing} instead of investing it. The growth that money could have earned is best called:`, o: ["The opportunity cost", "A dividend", "A commission", "Appreciation"], x: "Opportunity cost is the value of what you give up by choosing something else." }; });
add(u, "What investing is", "appr", (r) => { const a = I(r, 20, 70), b = a + I(r, 4, 15);
  return { p: `You buy a share at ${m2(a)}. A year later it is worth ${m2(b)} and you still own it. The ${m2(b - a)} increase is called:`, o: ["Appreciation", "Interest", "A dividend", "A commission"], x: "Appreciation is an increase in value over time, whether or not you sell." }; });
add(u, "What investing is", "unreal", (r) => { const n = I(r, 50, 400, 50), a = I(r, 18, 60), b = a + I(r, 3, 12), g = n * (b - a);
  return { p: `You buy ${n} shares at ${m2(a)}. The stock now trades at ${m2(b)} and you have not sold. Which statement is true?`, o: [`You have ${money(g)} of unrealized appreciation and owe no tax on it yet`, `You have a ${money(g)} realized gain that is taxable this year`, `No gain exists until the company pays a dividend`, `You have ${money(n * b)} of profit`], x: `${n} × (${m2(b)} − ${m2(a)}) = ${money(g)}. You still own the shares, so the gain is unrealized and not taxed yet.` }; });
add(u, "What investing is", "real", (r) => { const n = I(r, 50, 300, 50), a = I(r, 20, 60), b = a + I(r, 3, 12), g = n * (b - a);
  return { p: `You buy ${n} shares at ${m2(a)} and SELL them all at ${m2(b)}. What do you have now?`, o: [`A ${money(g)} realized capital gain, which is taxable`, `${money(g)} of unrealized appreciation with no tax`, `A ${money(n * b)} capital gain`, `A ${money(g)} dividend`], x: `Selling locks in (realizes) the gain: ${n} × ${m2(b - a)} = ${money(g)}. Realized gains are taxed.` }; });
add(u, "What investing is", "liq", (r) => { const most = pick(r, [0, 1]);
  return most ? { p: "Which of these is the MOST liquid?", o: ["Money in a savings account", "A vacation cabin", "A rare baseball card collection", "Part ownership of a local restaurant"], x: "Liquid = you can turn it into cash quickly without hurting the price." }
    : { p: "Which of these is the LEAST liquid?", o: ["A classic car", "A share of a large public company", "A money market account", "A savings account"], x: "A classic car can take months to sell, and selling fast may mean a lower price." }; });
add(u, "Compounding", "early", (r) => { const amt = pick(r, [5000, 6000, 7000]), rate = pick(r, [6, 7, 8]), gap = pick(r, [8, 10, 12]);
  return { p: `Two friends each invest ${money(amt)} a year and both earn ${rate}%. One starts at 22, the other at ${22 + gap}. Both stop at 65. Why does the early starter end with far more?`, o: [`Her money had ${gap} more years to grow, and earnings kept earning on earnings`, "She earned a higher rate of return", "She paid less in taxes", "She picked better stocks"], x: "Same savings, same rate: the only difference is time. That is compounding." }; });
add(u, "Compounding", "fv", (r) => { const P = pick(r, [1000, 2000, 5000, 10000]), k = pick(r, [5, 6, 8, 10]), n = pick(r, [5, 10, 15]), fv = P * (1 + k / 100) ** n;
  return { p: `You invest ${money(P)} at ${k}% a year, compounded once a year, for ${n} years. About how much will you have? (Future value = amount × (1 + rate)^years)`, o: [money(Math.round(fv)), money(Math.round(P * (1 + k / 100 * n))), money(Math.round(P * k / 100 * n)), money(Math.round(P * (1 + k / 100) * n))], x: `${money(P)} × ${(1 + k / 100).toFixed(2)}^${n} = ${money(Math.round(fv))}. Simple interest (no compounding) would give less.` }; });
add(u, "Compounding", "r72", (r) => { const k = pick(r, [3, 4, 6, 8, 9, 12]), what = pick(r, ["your money doubles", "prices double"]);
  return { p: `At ${k}% a year, about how long until ${what}? (Use the Rule of 72.)`, o: [`${72 / k} years`, `${k} years`, `${rd(100 / k, 0)} years`, `${72 * k / 10} years`], x: `72 ÷ ${k} = ${72 / k} years.` }; });
add(u, "The three types of securities", "owner", S("Which of these makes you an OWNER of a company?", ["Common stock", "A corporate bond", "A Treasury bill", "A certificate of deposit"], "Equity (stock) makes you an owner. Debt makes you a lender."));
add(u, "The three types of securities", "lender", S("You give money to a city, and it promises interest along the way and your money back at maturity. What did you buy?", ["A municipal bond", "Preferred stock", "A put option", "Common stock"], "Bonds are debt: you are the lender."));
add(u, "The three types of securities", "deriv", S("A security whose value comes from the price of something else, like corn or a stock, is a:", ["Derivative", "Bond", "Common stock", "Savings account"], "Options and futures are derivatives."));
add(u, "The three types of securities", "div", S("A company's board can do which of these with its dividend?", ["Raise it, cut it, or stop it", "Nothing; dividends are guaranteed", "Only raise it", "Only pay it to bondholders"], "Dividends come out of profits, and the board decides them."));
add(u, "The three types of securities", "opt", (r) => { const prem = pick(r, [300, 500, 800]);
  return { p: `A coffee shop pays ${money(prem)} for the right, but not the obligation, to buy beans at a set price next spring. What did it buy?`, o: ["An option", "A futures contract", "A bond", "Common stock"], x: "A right you can walk away from, paid for with a premium, is an option." }; });
add(u, "The three types of securities", "fut", S("A wheat farmer and a bakery agree today on a price for wheat next fall. Both are locked in and neither can back out. What is this?", ["A futures contract", "An option", "A municipal bond", "A dividend"], "Both sides are obligated in a futures contract."));
add(u, "The three types of securities", "rf", S("When people call short-term U.S. Treasuries \"risk-free,\" they mean:", ["There is almost no chance the government won't pay you back", "Their price can never go down", "They always pay the highest return", "Inflation can't hurt them"], "Risk-free means free of default risk only."));
add(u, "Risk and reward", "rr", S("In general, an investment with MORE risk must offer:", ["A higher expected return, or no one would take the risk", "A lower expected return", "The same return as a savings account", "A guaranteed return"], "Risk and expected return go together."));
add(u, "Risk and reward", "toogood", (r) => { const k = pick(r, [15, 18, 20]);
  return { p: `A fund advertises ${k}% a year with less risk than a savings account. Based on the risk and return relationship, this claim is:`, o: ["Too good to be true: high return comes with high risk", "Believable, because funds are always safe", "Normal for a savings account", "Guaranteed by the FDIC"], x: "Real investments line up from low risk, low return to high risk, high return." }; });
add(u, "Risk and reward", "bk", S("A company goes bankrupt. Who is paid LAST?", ["Common stockholders", "Bondholders", "Preferred stockholders", "Everyone is paid at the same time"], "Lenders first, then preferred stock, then common stock last."));
add(u, "Risk and reward", "pyr", S("What belongs at the TOP (riskiest, smallest part) of the investment risk pyramid?", ["Options and futures", "Savings accounts and CDs", "Treasury bills", "Investment grade bonds"], "The base is the safest and largest; the summit is the riskiest and smallest."));
add(u, "Money, interest rates and inflation", "infl", S("If inflation is high, what happens to $100 kept in a drawer?", ["It buys less each year", "It buys more each year", "It earns interest", "Nothing changes"], "Inflation shrinks purchasing power."));
add(u, "Money, interest rates and inflation", "hike", (r) => { const up = pick(r, [0, 1]);
  return up ? { p: "The Fed RAISES interest rates. What usually happens?", o: ["Borrowing costs more, so people and businesses borrow and spend less", "Borrowing costs less, so spending jumps", "Nothing happens to borrowing", "All loans stop"], x: "Higher rates cool borrowing and spending, which is how the Fed fights inflation." }
    : { p: "The Fed CUTS interest rates. What usually happens?", o: ["Borrowing gets cheaper, so people and businesses borrow and spend more", "Borrowing costs more", "Savings accounts start paying more", "Inflation always drops right away"], x: "Lower rates encourage borrowing and spending." }; });
add(u, "Money, interest rates and inflation", "realret", (r) => { const a = pick(r, [0.5, 1, 1.5, 2, 4]), b = pick(r, [3, 3.5, 4.5, 5, 6]), d = a - b;
  return { p: `A savings account pays ${pct(a)} while inflation runs ${pct(b)}. About what is happening to the saver's purchasing power?`, o: [`${d < 0 ? "Losing" : "Gaining"} about ${pct(Math.abs(d))} a year`, `${d < 0 ? "Gaining" : "Losing"} about ${pct(Math.abs(d))} a year`, `Gaining about ${pct(a + b)} a year`, "Holding steady, because the balance never falls"], x: `Real return ≈ ${pct(a)} − ${pct(b)} = ${pct(d)}.` }; });
add(u, "Portfolios and allocation", "divers", S("Which is the best example of diversification?", ["Owning stocks, bonds and cash across many industries", "Owning 15 different bank stocks", "Putting everything in the single best stock", "Keeping all money in cash"], "Real diversification needs holdings that react differently to the same event."));
add(u, "Portfolios and allocation", "onebet", (r) => { const n = pick(r, [10, 12, 15, 20]), ind = pick(r, ["oil company", "airline", "bank", "cruise line"]);
  return { p: `An investor owns ${n} different ${ind} stocks and says she is fully diversified. Is she?`, o: ["No: it is one bet placed many times, since they all react to the same events", "Yes, because she owns more than 10 stocks", "Yes, if they are all large companies", "No, because she needs at least 50 stocks"], x: "Holdings in the same industry tend to rise and fall together." }; });
add(u, "Portfolios and allocation", "rebal", (r) => { const t = pick(r, [50, 55, 60, 70]), a = t + I(r, 8, 15);
  return { p: `An investor's plan says ${t}% stocks. After a great year the account is ${a}% stocks. Selling some stock to get back to ${t}% is called:`, o: ["Rebalancing", "Diversifying", "Compounding", "Speculating"], x: "Rebalancing returns the account to its target mix." }; });
add(u, "Portfolios and allocation", "alloc", S("What matters MOST for a portfolio's long-run result?", ["How the money is divided among stocks, bonds and cash", "Checking the account every day", "Finding the one best stock", "Timing the exact day the market turns"], "Asset allocation drives most of the long-run result."));
add(u, "Portfolios and allocation", "age", S("Who can generally afford to hold the MOST stock?", ["A 23-year-old with 40 years until retirement", "A 63-year-old retiring next year", "A family saving for a house next month", "A student who needs the money for tuition this fall"], "Decades of time make it possible to wait out a downturn."));
const quote = (r) => { const eps = pick(r, [2, 2.5, 3, 4, 5]), pe = pick(r, [12, 15, 18, 20, 24]), px = eps * pe, ch = pick(r, [1.5, 2, 2.5, 3]), dv = rd(px * pick(r, [0.02, 0.025, 0.03, 0.04]), 2), sh = pick(r, [100, 200, 400]) * 1e6;
  const tk = pick(r, ["RVRS", "BLZE", "KNTO", "HRSY", "MPLE"]);
  return { eps, pe, px, ch, dv, sh, tk, setup: `<div class="ts-quote"><b>${tk}</b> &nbsp; Last ${m2(px)} &nbsp; ▲ +${m2(ch)} today<br>EPS (12 mo) ${m2(eps)} &nbsp;·&nbsp; Dividend / yr ${m2(dv)} &nbsp;·&nbsp; Shares outstanding ${num(sh, 0)}</div>` }; };
add(u, "Reading a stock quote", "qpe", (r) => { const q = quote(r);
  return { setup: q.setup, p: `Use the quote. What is ${q.tk}'s P/E ratio?`, o: [num(q.pe, 1), num(q.eps * q.pe / 10, 1), num(q.px * q.eps, 1), num(q.pe + q.eps, 1)], x: `P/E = price ÷ EPS = ${m2(q.px)} ÷ ${m2(q.eps)} = ${q.pe}.` }; });
add(u, "Reading a stock quote", "qyld", (r) => { const q = quote(r), y = q.dv / q.px * 100;
  return { setup: q.setup, p: `Use the quote. What is ${q.tk}'s dividend yield?`, o: [pct(y), pct(q.px / q.dv / 10), pct(q.dv), pct(y * 2)], x: `Yield = dividend ÷ price = ${m2(q.dv)} ÷ ${m2(q.px)} = ${pct(y)}.` }; });
add(u, "Reading a stock quote", "qchg", (r) => { const q = quote(r), prev = q.px - q.ch, c = q.ch / prev * 100, w = q.ch / q.px * 100;
  return { setup: q.setup, p: `Use the quote. The stock is up ${m2(q.ch)} today. What is the percent change from the previous close?`, o: [`+${pct(c, 2)}`, `+${pct(w, 2)}`, `+${pct(q.ch, 2)}`, `+${pct(c * 2, 2)}`], x: `Previous close = ${m2(q.px)} − ${m2(q.ch)} = ${m2(prev)}. ${m2(q.ch)} ÷ ${m2(prev)} = ${pct(c, 2)}. Divide by the OLD price.` }; });
add(u, "Reading a stock quote", "qcap", (r) => { const q = quote(r), cap = q.px * q.sh / 1e9;
  return { setup: q.setup, p: `Use the quote. What is ${q.tk}'s market cap?`, o: [`$${num(cap, 2)} billion`, `$${num(cap / 10, 2)} billion`, `$${num(q.eps * q.sh / 1e9, 2)} billion`, `$${num(cap * 10, 2)} billion`], x: `Market cap = price × shares = ${m2(q.px)} × ${num(q.sh, 0)} = $${num(cap, 2)} billion.` }; });
add(u, "Reading a stock quote", "bidask", (r) => { const a = pick(r, [42.1, 57.35, 63.8, 88.2]);
  return { p: "Which printed bid and ask is IMPOSSIBLE on a real quote?", o: [`Bid ${a.toFixed(2)}, Ask ${(a - 0.07).toFixed(2)}`, `Bid ${(a - 0.05).toFixed(2)}, Ask ${a.toFixed(2)}`, `Bid ${(a - 0.02).toFixed(2)}, Ask ${(a + 0.01).toFixed(2)}`, `Bid ${(a - 0.1).toFixed(2)}, Ask ${(a - 0.04).toFixed(2)}`], x: "The bid must sit below the ask. A buyer offering more than the seller's price would trade instantly." }; });
}

/* =========================== UNIT 2: BULLS, BEARS & THE FED =========================== */
{
const u = "u2";
const SECTORS = [["Exxon Mobil drills for and refines oil.", "Energy"], ["JPMorgan Chase is a bank.", "Financials"], ["Pfizer makes medicines and vaccines.", "Health Care"], ["Netflix streams movies and shows.", "Communication Services"],
  ["Duke Energy sells electricity to homes.", "Utilities"], ["Nike sells shoes and sportswear.", "Consumer Discretionary"], ["Procter & Gamble makes soap, toothpaste and paper towels.", "Consumer Staples"],
  ["Caterpillar builds bulldozers and heavy machinery.", "Industrials"], ["Microsoft makes software.", "Information Technology"], ["Dow makes chemicals and plastics.", "Materials"]];
add(u, "Sectors and stock metrics", "sector", (r) => { const [d, s] = pick(r, SECTORS), w = shuffle(SECTORS.map((x) => x[1]).filter((x) => x !== s), r).slice(0, 3);
  return { p: `${d} Which sector is it in?`, o: [s, ...w], x: `${s}.` }; });
add(u, "Sectors and stock metrics", "margin", (r) => { const rev = pick(r, [150, 200, 240, 300, 400, 500]), m = pick(r, [5, 8, 10, 12, 15, 20, 25]), ni = rev * m / 100;
  return { p: `A company earned ${money(ni)} million in net income on ${money(rev)} million in revenue. What is its profit margin?`, o: [pct(m, 1), pct(rev / ni, 1), pct(m / 100, 2), pct(100 - m, 1)], x: `Net income ÷ revenue = ${money(ni)}M ÷ ${money(rev)}M = ${pct(m)}.` }; });
add(u, "Sectors and stock metrics", "highpe", (r) => { const pe = pick(r, [38, 45, 52, 60]);
  return { p: `Investors pay $${pe} for every $1 of a company's yearly profit (a P/E of ${pe}). Compared with others in its industry, this usually means:`, o: ["Investors expect fast profit growth", "The company is losing money", "The company pays a big dividend", "The stock is guaranteed to rise"], x: "A high P/E means investors are paying up because they expect growth." }; });
add(u, "Sectors and stock metrics", "range52", S("A stock's 52-week low is $18 and its 52-week high is $71. What does that wide range tell you?", ["The stock has been volatile", "The stock pays a large dividend", "The company has no debt", "The stock is cheap today"], "Big price swings over the year = volatility."));
add(u, "Sectors and stock metrics", "same", S("Why should you compare a shoe company's P/E with other shoe companies instead of with a bank?", ["Normal P/E ratios and margins differ a lot from industry to industry", "Banks don't have P/E ratios", "Shoe companies always have higher prices", "It is against SEC rules"], "Compare companies inside the same industry."));
const coTable = (r) => { const px = pick(r, [36, 48, 60, 72, 90]), pe = pick(r, [12, 15, 18, 20, 24, 30]), eps = rd(px / pe, 2), sh = pick(r, [100, 150, 200, 250]), ni = rd(eps * sh, 0),
  r1 = pick(r, [1.5, 2, 2.5, 3, 4]), g = pick(r, [20, 25, 40, 50, 60, 80, 100]), r2 = rd(r1 * (1 + g / 100), 2), y5 = pick(r, [20, 30, 40, 60, 90]), y1 = pick(r, [-12, -8, 4, 6, 10]);
  const nm = pick(r, ["Lakeshore Outfitters (LKO)", "Granite Bay Foods (GBF)", "Northwind Games (NWG)", "Cedar Point Tools (CPT)"]);
  return { px, pe, eps, sh, ni, r1, r2, g, y5, y1, nm, setup: `A made-up company:` + tbl(["Company", "Share price", "EPS", "Net income", "Revenue 2021", "Revenue 2025", "1-yr return", "5-yr return"], [[nm, m2(px), m2(eps), `$${ni} million`, `$${r1} billion`, `$${r2} billion`, (y1 < 0 ? "−" : "+") + Math.abs(y1) + "%", "+" + y5 + "%"]]) }; };
add(u, "Reading a stock", "tpe", (r) => { const c = coTable(r);
  return { setup: c.setup, p: "Use the table. What is the company's P/E ratio?", o: [num(c.pe, 1), num(c.eps * c.px / 10, 1), num(c.px + c.eps, 1), num(c.pe / 10, 1)], x: `P/E = price ÷ EPS = ${m2(c.px)} ÷ ${m2(c.eps)} = ${c.pe}.` }; });
add(u, "Reading a stock", "tgrow", (r) => { const c = coTable(r), wrong = (c.r2 - c.r1) / c.r2 * 100;
  return { setup: c.setup, p: "Use the table. What was the revenue growth from 2021 to 2025?", o: [pct(c.g, 1), pct(wrong, 1), pct(c.r2 - c.r1, 1), pct(c.g + 100, 1)], x: `($${c.r2}B − $${c.r1}B) ÷ $${c.r1}B = ${pct(c.g)}. Divide by the OLD number.` }; });
add(u, "Reading a stock", "t10k", (r) => { const c = coTable(r);
  return { setup: c.setup, p: "Use the table. $10,000 invested five years ago would be worth about how much today?", o: [money(10000 * (1 + c.y5 / 100)), money(10000 * (1 + c.y1 / 100)), money(100 * c.y5), money(10000 * (1 + 5 * c.y5 / 100))], x: `$10,000 × ${(1 + c.y5 / 100).toFixed(2)} = ${money(10000 * (1 + c.y5 / 100))}. Use the 5-year return.` }; });
add(u, "Reading a stock", "tni", (r) => { const c = coTable(r);
  return { setup: c.setup, p: "Use the table. Which number is the company's profit after every expense is paid?", o: [`$${c.ni} million`, `$${c.r2} billion`, m2(c.px), m2(c.eps)], x: "Net income is profit. Revenue is all money from sales." }; });
add(u, "Reading a stock", "eps", (r) => { const sh = pick(r, [10, 20, 25, 40, 50]), e = pick(r, [1.5, 2, 2.5, 3, 4, 5]), ni = sh * e;
  return { p: `A company earned $${ni} million in net income and has ${sh} million shares outstanding. What is its EPS?`, o: [m2(e), m2(sh / ni), `$${ni - sh} million`, m2(e * 10)], x: `EPS = net income ÷ shares = $${ni}M ÷ ${sh}M = ${m2(e)}.` }; });
add(u, "Fed Day", "dove", (r) => pick(r, [0, 1]) ? { p: "What does a DOVISH Fed official want?", o: ["Lower rates to help the economy and jobs", "Higher rates to fight inflation", "To stop publishing the dot plot", "To end the dual mandate"], x: "Dovish = lower rates. Hawkish = higher rates to fight inflation." }
  : { p: "Which statement sounds HAWKISH?", o: ["\"We will raise rates again if inflation doesn't come down.\"", "\"We expect to cut rates to support hiring.\"", "\"Borrowing should get cheaper soon.\"", "\"We can let inflation run hot for now.\""], x: "Hawkish = higher rates to fight inflation." });
add(u, "Fed Day", "effect", (r) => pick(r, [0, 1]) ? { p: "After the Fed raises rates, what usually happens to credit card interest rates?", o: ["They go up", "They go down", "They drop to zero", "They are not affected"], x: "Loans and cards cost more after a hike." }
  : { p: "After the Fed raises rates, what usually happens to the interest that savings accounts pay?", o: ["It goes up over time", "It goes down", "It stops", "Savings accounts never change"], x: "Higher rates mean savers can earn more, and safe investments get more attractive." });
add(u, "Fed Day", "pts", (r) => { const lvl = pick(r, [40000, 48000, 50000, 25000]), p = pick(r, [0.5, 1, 1.5, 2]), d = lvl * p / 100;
  return { p: `An index at ${num(lvl, 0)} falls ${num(d, 0)} points. What percent did it fall?`, o: [pct(p, 1), pct(d / 100, 1), pct(p * 10, 1), pct(p / 10, 2)], x: `${num(d, 0)} ÷ ${num(lvl, 0)} = ${pct(p)}. Compare indexes by percent, because they are different sizes.` }; });
add(u, "Fed Day", "range", (r) => { const lo = pick(r, [3, 3.25, 3.5, 4, 4.25]), up = pick(r, [0, 1]), s = (a) => a.toFixed(2) + "%";
  return up ? { p: `The Fed raises rates by 0.25%, and the new range is ${s(lo)} to ${s(lo + 0.25)}. What was the range before?`, o: [`${s(lo - 0.25)} to ${s(lo)}`, `${s(lo + 0.25)} to ${s(lo + 0.5)}`, `${s(lo)} to ${s(lo + 0.25)}`, `${s(lo - 0.5)} to ${s(lo - 0.25)}`], x: "Subtract 0.25% from both ends." }
    : { p: `The range is ${s(lo)} to ${s(lo + 0.25)}. The Fed cuts by 0.25%. What is the new range?`, o: [`${s(lo - 0.25)} to ${s(lo)}`, `${s(lo + 0.25)} to ${s(lo + 0.5)}`, `${s(lo)} to ${s(lo + 0.25)}`, `${s(lo - 0.5)} to ${s(lo - 0.25)}`], x: "Subtract 0.25% from both ends." }; });
add(u, "Fed Day", "priced", S("Everyone expected the Fed's rate hike, yet stocks fell after the Chair's press conference. The most likely reason:", ["The Chair hinted rates may go higher than expected", "The hike was a surprise", "The market closed early", "The Fed cut rates instead"], "The expected hike was already priced in; new hints about the future move prices."));
add(u, "Who decides, and how", "mandate", (r) => pick(r, [0, 1]) ? { p: "The Fed's dual mandate is:", o: ["Maximum employment and stable prices", "High stock prices and low taxes", "A balanced budget and a strong dollar", "Low mortgage rates and high wages"], x: "Jobs + stable prices (2% inflation)." }
  : { p: "What inflation rate does the Fed aim for?", o: ["2%", "0%", "5%", "10%"], x: "Stable prices = about 2% inflation." });
add(u, "Who decides, and how", "dots", S("The Fed's dot plot shows:", ["Where each official expects interest rates to go", "Which banks failed", "The Dow's daily prices", "How each senator voted"], "Each dot is one official's projection."));
add(u, "Who decides, and how", "voters", (r) => pick(r, [0, 1, 2]) === 0 ? { p: "How many members vote on the Fed's interest rate decision?", o: ["12", "19", "7", "100"], x: "19 submit dots, but 12 vote: 7 governors, the New York Fed president, and 4 rotating presidents." }
  : pick(r, [0, 1]) ? { p: "A Fed voter who disagrees can dissent. What happens to dissents?", o: ["They are named publicly", "They are kept secret", "The voter is removed", "The decision is cancelled"], x: "Dissents are made public." }
  : { p: "How long is the Fed Chair's term as Chair?", o: ["4 years", "14 years", "2 years", "For life"], x: "4 years as Chair; governors serve 14-year terms." });
add(u, "Who decides, and how", "clarity", S("The CLARITY Act debate is mostly about which two agencies regulating digital assets?", ["The SEC and the CFTC", "The FDIC and the NBER", "The Fed and the IRS", "The Treasury and the BLS"], "Securities go to the SEC; digital commodities go to the CFTC."));
add(u, "The Recession Files", "def", (r) => pick(r, [0, 1]) ? { p: "What is the technical definition of a recession?", o: ["Two quarters in a row of negative GDP growth", "A 10% drop in the stock market", "Unemployment above 5%", "One month of rising prices"], x: "Two straight quarters of shrinking GDP. The NBER makes the official call." }
  : { p: "Which economy meets the technical definition of a recession?", o: ["GDP shrank in Q3 and again in Q4", "GDP shrank in Q3, then grew in Q4", "Stocks fell 12% in a month", "Unemployment rose for one month"], x: "Two quarters in a row of negative GDP growth." });
add(u, "The Recession Files", "r1873", S("Railroad overbuilding and the failure of a big railroad bank set off which downturn, the longest on record?", ["The Panic of 1873", "The 2020 COVID recession", "The 2001 recession", "The Oil Crisis Recession"], "About 65 months, 1873 to 1879."));
add(u, "The Recession Files", "r1907", S("After J.P. Morgan had to organize a private rescue in the Panic of 1907, what did Congress eventually create?", ["The Federal Reserve (1913)", "Social Security", "The CARES Act", "The Strategic Petroleum Reserve"], "No central bank existed in 1907; the Fed was created in 1913."));
add(u, "The Recession Files", "r1920", S("What helped set off the Depression of 1920 to 1921?", ["Wartime spending ended after World War I and the Fed raised rates", "The 9/11 attacks", "A pandemic", "The OPEC oil embargo"], "Prices fell sharply, but recovery was quick."));
add(u, "The Recession Files", "r1929", S("Which of these came out of the Great Depression?", ["The FDIC, which insures bank deposits", "The CARES Act", "The Federal Reserve", "Fuel-economy (CAFE) standards"], "Also the SEC (1934) and Social Security (1935)."));
add(u, "The Recession Files", "r1937", S("The Recession of 1937 to 1938 teaches which lesson?", ["Pulling support too early can restart a downturn", "Oil shocks always cause recessions", "Recessions always end in two months", "The Fed should never raise rates"], "Spending cuts, new payroll taxes and early Fed tightening."));
add(u, "The Recession Files", "r1973", S("The OPEC oil embargo set off the 1973 to 1975 recession. What was created afterward?", ["The Strategic Petroleum Reserve", "The FDIC", "The Federal Reserve", "The CARES Act"], "Created to protect against future oil shocks."));
add(u, "The Recession Files", "r1981", S("Why did Paul Volcker's Fed push rates to about 20% in 1981?", ["To break double-digit inflation, even at the cost of a recession", "To end a tech bubble", "To pay for a war", "Because the stock market crashed"], "An independent Fed can make painful choices to fix inflation."));
add(u, "The Recession Files", "r1990", S("What two problems helped cause the 1990 to 1991 recession?", ["The savings and loan crisis and an oil spike after Iraq invaded Kuwait", "A pandemic and a stimulus bill", "Railroad overbuilding and gold shortages", "The 1929 crash and a tariff"], "The oil spike hit on top of the S&L crisis."));
add(u, "The Recession Files", "r2001", S("The 2001 recession began when which bubble burst?", ["Tech and internet (dot-com) stocks", "Railroad stocks", "Housing", "Oil stocks"], "Then 9/11 closed markets for four trading days."));
add(u, "The Recession Files", "r2020", S("The 2020 COVID recession was the shortest on record. How long did it last?", ["2 months", "2 years", "65 months", "18 months"], "The CARES Act and near-zero rates followed."));
}

/* =========================== UNIT 4: BONDS =========================== */
{
const u = "u4";
const SP = { AAA: 0.5, AA: 0.8, A: 1.2, BBB: 2.0, BB: 3.5, B: 5.5, CCC: 10.0 };
const spTable = tbl(Object.keys(SP), [Object.values(SP).map((s) => "+" + s.toFixed(1) + "%")]);
add(u, "Bond basics", "lend", S("Buying a bond means you are:", ["Lending money to the issuer", "Buying part ownership of the issuer", "Opening a savings account", "Buying insurance"], "A bond is a loan you make."));
add(u, "Bond basics", "coupon", (r) => { const c = pick(r, [2.5, 3, 3.5, 4, 4.5, 5, 6, 7]), y = 10 * c;
  return { p: `A $1,000 bond has a ${c}% coupon. How much interest does it pay each year?`, o: [m2(y), m2(c), m2(y * 10), m2(y / 2)], x: `$1,000 × ${c}% = ${m2(y)}.` }; });
add(u, "Bond basics", "semi", (r) => { const c = pick(r, [3, 4, 5, 6, 7, 8]), y = 10 * c;
  return { p: `A $1,000 bond with a ${c}% coupon pays interest twice a year. How much is each payment?`, o: [m2(y / 2), m2(y), m2(c / 2), m2(y * 2)], x: `${m2(y)} a year ÷ 2 = ${m2(y / 2)}.` }; });
add(u, "Bond basics", "seesaw", (r) => pick(r, [0, 1]) ? { p: "When interest rates FALL, prices of bonds people already own:", o: ["Rise", "Fall", "Stay the same", "Go to zero"], x: "Rates and bond prices move opposite, like a seesaw." }
  : { p: "When interest rates RISE, prices of bonds people already own:", o: ["Fall", "Rise", "Stay the same", "Double"], x: "Rates up, prices down." });
add(u, "Bond basics", "premdisc", (r) => { const own = pick(r, [3, 4, 5, 6]), nw = own + pick(r, [-2, -1, 1, 2]), disc = nw > own;
  return { p: `You own a ${own}% bond. New bonds now pay ${nw}%. Your bond will sell:`, o: [disc ? "At a discount (below $1,000)" : "At a premium (above $1,000)", disc ? "At a premium (above $1,000)" : "At a discount (below $1,000)", "At exactly $1,000", "For nothing"], x: disc ? "It pays less than new bonds, so buyers pay less for it." : "It pays more than new bonds, so buyers pay more for it." }; });
add(u, "Bond basics", "dur", (r) => { const L = pick(r, [20, 25, 30]);
  return { p: "Which bond's price will swing the MOST when interest rates change?", o: [`A ${L}-year bond`, "A 1-year bond", "A 3-year bond", "A 6-month bond"], x: "Longer bonds lock in the old rate longer, so they have more interest rate risk." }; });
add(u, "Bond basics", "fixed", (r) => pick(r, [0, 1]) ? { p: "A bond's coupon rate:", o: ["Stays the same for the life of the bond", "Rises when rates rise", "Falls when the bond's price falls", "Is reset every year"], x: "The coupon rate is printed on the bond and does not change." }
  : { p: "When a bond's price falls, its yield:", o: ["Rises", "Falls", "Stays the same", "Turns negative"], x: "Paying less for the same interest means a higher yield." });
add(u, "The Rating Room", "ladder", (r) => { const v = pick(r, [0, 1, 2, 3]);
  return [{ p: "Which is the LOWEST investment grade rating?", o: ["BBB", "A", "BB", "AA"], x: "AAA, AA, A, BBB are investment grade." },
    { p: "Which is the HIGHEST junk rating?", o: ["BB", "BBB", "B", "CCC"], x: "Junk starts at BB." },
    { p: "Which rating is the SAFEST of these?", o: ["AA", "A", "BBB", "BB"], x: "AAA is safest, then AA." },
    { p: "Which rating is the RISKIEST of these?", o: ["CCC", "B", "BB", "BBB"], x: "CCC is the lowest on our ladder." }][v]; });
add(u, "The Rating Room", "junk", (r) => pick(r, [0, 1]) ? { p: "Why must junk bonds pay higher yields?", o: ["They have a greater chance of default", "They are shorter", "The government backs them", "They are easier to sell"], x: "Investors need extra pay for extra risk." }
  : { p: "Another name for junk bonds is:", o: ["High-yield bonds", "Treasury bonds", "Savings bonds", "Premium bonds"], x: "They pay high yields because they are risky." });
add(u, "The Rating Room", "default", S("A company misses a promised interest payment. It is:", ["In default", "At a premium", "Investment grade", "A rising star"], "Default = failing to make a promised payment."));
add(u, "The Rating Room", "check", (r) => { const bad = pick(r, ["How many followers its CEO has online", "The color of its logo", "Whether its ads won an award", "How tall its headquarters is"]);
  return { p: "Which is NOT one of the four big things bond raters check?", o: [bad, "Its history of paying on time", "Whether it makes steady money", "Who is behind it (taxpayers or a strong parent)"], x: "Raters check paying on time, making money, debt load and backing." }; });
add(u, "The Rating Room", "load", (r) => { const e = pick(r, [100, 200, 250, 400, 500]), y = pick(r, [2, 2.5, 3, 4, 5, 6]), d = e * y;
  return { p: `A company has $${num(d, 0)}M of total debt and earns $${e}M a year. What is its debt load (debt ÷ earnings)?`, o: [`${y.toFixed(1)} years`, `${rd(e / d, 2)} years`, `${y * 10} years`, `${num(d - e, 0)} years`], x: `$${num(d, 0)}M ÷ $${e}M = ${y.toFixed(1)} years of earnings.` }; });
add(u, "The Rating Room", "cover", (r) => { const i = pick(r, [20, 40, 50, 60, 80, 100]), c = pick(r, [2, 3, 4, 5, 6, 8]), e = i * c;
  return { p: `A company earns $${e}M a year and pays $${i}M of interest a year. What is its interest coverage?`, o: [`${c.toFixed(1)}x`, `${rd(i / e, 2)}x`, `${e - i}x`, `${c * 10}x`], x: `$${e}M ÷ $${i}M = ${c.toFixed(1)}x.` }; });
add(u, "The Rating Room", "cush", (r) => { const due = pick(r, [80, 100, 120, 160, 200]), k = pick(r, [0.5, 0.75, 1.25, 1.5, 2]), cash = due * k;
  return { p: `A company has $${cash}M of cash and $${due}M of debt due next year. What is its cash cushion (cash ÷ debt due)?`, o: [num(k, 2), num(due / cash, 2), num(cash - due, 0), num(k * 10, 2)], x: `$${cash}M ÷ $${due}M = ${num(k, 2)}.` }; });
add(u, "The Rating Room", "safer", (r) => pick(r, [0, 1]) ? { p: "Which change makes a borrower SAFER?", o: ["Higher interest coverage", "Higher debt load", "A smaller cash cushion", "Missing a payment"], x: "Lower debt load, higher coverage and more cash are safer." }
  : { p: "Which is a WARNING sign for a borrower?", o: ["A rising debt load", "Higher interest coverage", "A bigger cash cushion", "Always paying on time"], x: "Owing more years of earnings is riskier." });
add(u, "The Rating Room", "angel", S("A bond downgraded from BBB to BB is called a:", ["Fallen angel", "Rising star", "Treasury bond", "Premium bond"], "It fell from investment grade into junk; many funds then must sell it."));
add(u, "The Bond Desk", "spread", (r) => pick(r, [0, 1]) ? { p: "A credit spread is:", o: ["The extra yield above the Treasury rate that pays you for risk", "A bond's price minus its face value", "A broker's fee", "Years until maturity"], x: "Riskier bonds need bigger spreads." }
  : { p: "As a bond's rating gets WORSE, its credit spread:", o: ["Gets bigger", "Gets smaller", "Stays the same", "Disappears"], x: "More risk, more extra yield." });
add(u, "The Bond Desk", "fair", (r) => { const t = pick(r, [3.5, 4.0, 4.5, 5.0]), rt = pick(r, Object.keys(SP)), f = t + SP[rt];
  return { setup: "Credit spreads:" + spTable, p: `The Treasury rate is ${t.toFixed(1)}%. What is the fair yield for a ${rt}-rated bond?`, o: [pct(f), pct(Math.abs(t - SP[rt])), pct(t), pct(SP[rt])], x: `Fair yield = Treasury + spread = ${t.toFixed(1)}% + ${SP[rt].toFixed(1)}% = ${pct(f)}.` }; });
add(u, "The Bond Desk", "call", (r) => { const t = pick(r, [3.5, 4.0, 4.5]), rt = pick(r, ["AA", "A", "BBB", "BB", "B", "CCC"]), f = t + SP[rt], d = pick(r, [-1.2, -0.6, 0, 0.5, 1.0]), pays = rd(f + d, 1);
  const call = d > 0 ? "A good deal (pays more than fair)" : d < 0 ? "Overpriced (pays less than fair)" : "A fair price";
  return { setup: "Credit spreads:" + spTable, p: `The Treasury rate is ${t.toFixed(1)}%. A ${rt}-rated bond pays ${pct(pays)}. What is the call?`, o: [call, ...["A good deal (pays more than fair)", "Overpriced (pays less than fair)", "A fair price"].filter((x) => x !== call), "In default"], x: `Fair yield = ${t.toFixed(1)}% + ${SP[rt].toFixed(1)}% = ${pct(f)}. It pays ${pct(pays)}.` }; });
add(u, "The Bond Desk", "highest", S("A CCC bond pays the highest yield on the board, but less than its fair yield. Is it the best buy?", ["No: it doesn't pay enough for its default risk", "Yes: highest yield is always best", "Yes: CCC bonds can't default", "No: CCC bonds pay no interest"], "Compare each yield to its fair yield, not to the other bonds."));
add(u, "The Bond Desk", "tr", (r) => { const i = pick(r, [3, 4, 5, 6, 7]), p = pick(r, [-9, -6, -4, -2, 2, 3, 5]), amt = pick(r, [10000, 20000, 25000, 40000]), t = i + p;
  return { p: `A bond earns ${i}% interest and its price ${p > 0 ? "rises" : "falls"} ${Math.abs(p)}%. You own ${money(amt)} of it. What is your total return in dollars?`, o: [`${money(amt * t / 100)}${t < 0 ? " (a loss)" : ""}`, money(amt * (i - p) / 100), money(amt * i / 100), money(amt * Math.abs(p) / 100 * (p < 0 ? -1 : 1) + amt)], x: `Total return = ${i}% ${p < 0 ? "−" : "+"} ${Math.abs(p)}% = ${t}%. ${money(amt)} × ${t}% = ${money(amt * t / 100)}.` }; });
add(u, "The yield curve", "def", (r) => pick(r, [0, 1]) ? { p: "A yield curve shows:", o: ["Yields of bonds with different maturities", "A company's earnings", "Daily stock prices", "Bond ratings over time"], x: "Short maturities on the left, long on the right." }
  : { p: "A NORMAL yield curve:", o: ["Slopes up: long-term yields are higher", "Slopes down: short-term yields are higher", "Is perfectly flat", "Only shows one maturity"], x: "Normally you get paid more to lend for longer." });
add(u, "The yield curve", "inv", S("An inverted yield curve worries investors because it suggests:", ["They expect rates to fall as the economy slows", "They expect a booming economy", "Bond prices will never change", "The stock market will close"], "Inversions came before most recent recessions; a warning, not a guarantee."));
add(u, "The yield curve", "shape", (r) => { const s3 = pick(r, [3.6, 4.0, 4.3, 4.8, 5.1]), d = pick(r, [-0.6, -0.3, 0.4, 0.8, 1.2, 1.5]), t10 = rd(s3 + d, 2), sh = d < 0 ? "Inverted" : d < 1 ? "Flat" : "Normal";
  return { setup: "Class rule: spread = 10-year minus 3-month. +1.00 or more = Normal. 0 to +0.99 = Flat. Below 0 = Inverted.", p: `The 3-month yield is ${s3.toFixed(2)}% and the 10-year is ${t10.toFixed(2)}%. What is the spread and shape?`, o: [`${sh} (${sgn(d)})`, ...["Inverted", "Flat", "Normal"].filter((x) => x !== sh).map((x) => `${x} (${sgn(-d)})`), `${sh} (${sgn(s3 + t10)})`], x: `${t10.toFixed(2)} − ${s3.toFixed(2)} = ${sgn(d)}, so ${sh}.` }; });
add(u, "The yield curve", "news", (r) => { const y2 = pick(r, [3.8, 4.1, 4.4, 4.7]), d = pick(r, [-0.4, -0.2, 0.3, 0.5]), t10 = rd(y2 + d, 2);
  return { p: `The 2-year yield is ${y2.toFixed(2)}% and the 10-year is ${t10.toFixed(2)}%. What is the news spread (10-year minus 2-year)?`, o: [sgn(d), sgn(-d), sgn(y2 + t10), sgn(d * 10)], x: `${t10.toFixed(2)} − ${y2.toFixed(2)} = ${sgn(d)}.` }; });
add(u, "The yield curve", "mort", S("Home mortgage rates tend to move with which yield?", ["The 10-year Treasury", "The 3-month Treasury", "A company's bond rating", "The price of gold"], "When the 10-year rises, mortgages usually cost more."));
add(u, "The yield curve", "hist", (r) => pick(r, [0, 1]) ? { p: "The curve was deeply inverted in 2023. What happened next?", o: ["No recession followed", "A recession started within months", "The Fed stopped setting rates", "Bond prices went to zero"], x: "Inversion is a warning, not a guarantee." }
  : { p: "In which year was an inverted or flat curve followed by a recession?", o: ["2007", "1998", "2023", "2003"], x: "February 2007's curve came before the December 2007 recession." });
}

/* =========================== UNIT 5: DERIVATIVES (every question has E) None of the above) =========================== */
{
const u = "u5";
add(u, "Futures", "deriv", S("A derivative is a contract whose value:", ["Comes from an underlying asset, index or rate", "Never changes", "Is set by Congress", "Equals one share of stock"], "Options, futures and swaps all get their value from something else."));
add(u, "Futures", "hedger", (r) => pick(r, [0, 1]) ? { p: "A hedger is someone who:", o: ["Uses a derivative to reduce a risk it already has", "Takes on risk to try to profit", "Never loses money", "Only trades stocks"], x: "Hedging = reducing a risk you already face." }
  : { p: "A speculator is someone who:", o: ["Takes on risk to try to profit from price moves", "Reduces a risk it already has", "Only buys bonds", "Can never lose money"], x: "Speculators don't have the risk already; they choose it." });
add(u, "Futures", "scen", (r) => { const v = pick(r, [0, 1, 2, 3]);
  return [{ p: "An airline buys jet fuel futures to lock in next year's fuel cost. The airline is:", o: ["Hedging", "Speculating", "Swapping", "Defaulting"], x: "It already needs fuel, so it is reducing a risk." },
    { p: "A trader who owns no cattle buys cattle futures, betting prices jump. He is:", o: ["Speculating", "Hedging", "Buying insurance", "Locking in a cost"], x: "He has no cattle risk to reduce." },
    { p: "A cookie company worries sugar prices will RISE. What should it do?", o: ["Buy sugar futures", "Sell sugar futures", "Buy a put on sugar", "Swap to a variable rate"], x: "A buyer who fears rising prices buys futures." },
    { p: "An orange grower worries orange prices will FALL before harvest. What should she do?", o: ["Sell orange futures", "Buy orange futures", "Buy a call on oranges", "Swap to a fixed rate"], x: "A seller who fears falling prices sells futures." }][v]; });
add(u, "Futures", "oblig", S("Which is true of a futures contract but NOT of an option buyer?", ["Both sides MUST follow through at the locked price", "It has an underlying asset", "It can be used to hedge", "Its price can change"], "Option buyers have a right; futures obligate both sides."));
const sell = (r) => { const c = pick(r, [["corn", 4.2, 0.4], ["wheat", 6.5, 0.6], ["soybean", 11.2, 0.8], ["oat", 3.6, 0.3]]), q = pick(r, [20000, 30000, 40000, 50000]), lock = c[1], down = rd(lock - c[2], 2), up = rd(lock + c[2] * 0.75, 2);
  return { c: c[0], q, lock, down, up, setup: `A ${c[0]} farmer expects to harvest ${num(q, 0)} bushels and sells ${c[0]} futures at a locked price of ${m2(lock)} per bushel.` }; };
add(u, "Futures", "sg", (r) => { const s = sell(r), g = (s.lock - s.down) * s.q;
  return { calc: true, setup: s.setup, p: `At harvest the market price is ${m2(s.down)}. What is the farmer's result on the futures?`, o: [`${money(g)} gain`, `${money(g)} loss`, `${money(g / 10)} gain`, `${money(s.down * s.q)} gain`, `${money(s.lock * s.q)} gain`], x: `(${m2(s.lock)} − ${m2(s.down)}) × ${num(s.q, 0)} = ${money(g)} gain.` }; });
add(u, "Futures", "se", (r) => { const s = sell(r);
  return { calc: true, setup: s.setup, p: `The market price is ${m2(s.down)}. The farmer sells the crop at that price and adds the futures result. What did the farmer really get per bushel?`, o: [m2(s.lock), m2(s.down), m2(s.lock - s.down), m2(2 * s.lock - s.down), m2((s.lock + s.down) / 2)], x: `The hedge locks in ${m2(s.lock)} per bushel.` }; });
add(u, "Futures", "su", (r) => { const s = sell(r), l = (s.up - s.lock) * s.q;
  return { calc: true, setup: s.setup, p: `What if the market price RISES to ${m2(s.up)}? What is the farmer's result on the futures?`, o: [`${money(l)} loss`, `${money(l)} gain`, `${money(l / 10)} loss`, `${money(s.up * s.q)} loss`, "$0, the farmer breaks even"], x: `(${m2(s.up)} − ${m2(s.lock)}) × ${num(s.q, 0)} = ${money(l)} loss on the futures (but the crop sells for more).` }; });
add(u, "Futures", "bg", (r) => { const c = pick(r, [["Brightside Bakery", "flour", 0.3, 0.06], ["Hilltop Coffee", "coffee bean", 3.2, 0.5], ["Sunny Juice Co.", "orange juice", 2.6, 0.4]]), q = pick(r, [20000, 40000, 60000]), lock = c[2], mkt = rd(lock + c[3], 2), g = (mkt - lock) * q;
  return { calc: true, setup: `${c[0]} buys ${c[1]} futures for ${num(q, 0)} pounds at a locked price of ${m2(lock)} per pound. When it needs the ${c[1]}, the market price is ${m2(mkt)}.`, p: `What is ${c[0]}'s result on the futures?`, o: [`${money(g)} gain`, `${money(g)} loss`, `${money(g / 10)} gain`, `${money(mkt * q)} gain`, `${money(lock * q)} gain`], x: `(${m2(mkt)} − ${m2(lock)}) × ${num(q, 0)} = ${money(g)} gain.` }; });
add(u, "Options", "callput", (r) => pick(r, [0, 1]) ? { p: "A call option gives the buyer the right to:", o: ["Buy at the strike price", "Sell at the strike price", "Trade interest payments", "Receive a dividend"], x: "Call = right to buy." } : { p: "A put option gives the buyer the right to:", o: ["Sell at the strike price", "Buy at the strike price", "Trade interest payments", "Skip the premium"], x: "Put = right to sell." });
add(u, "Options", "prem", (r) => pick(r, [0, 1]) ? { p: "The premium on an option is:", o: ["The price the buyer pays up front", "The strike price", "The profit at expiration", "The number of shares"], x: "The premium buys the right." } : { p: "The strike price on an option is:", o: ["The set price at which the buyer can buy or sell", "The price paid up front", "Today's stock price", "The profit at expiration"], x: "Strike = the locked price in the contract." });
add(u, "Options", "max", S("What is the MOST an option buyer can lose?", ["The premium paid", "The strike price", "There is no limit", "100 times the stock price"], "If the option isn't worth using, you lose the premium and nothing more."));
add(u, "Options", "dir", (r) => pick(r, [0, 1]) ? { p: "You think a stock will FALL and want to risk only a small amount. What do you buy?", o: ["A put", "A call", "More shares", "Futures on the stock"], x: "Puts gain when the stock falls." } : { p: "You think a stock will RISE and want to risk only a small amount. What do you buy?", o: ["A call", "A put", "An interest rate swap", "A bond"], x: "Calls gain when the stock rises." });
add(u, "Options", "prot", S("Buying a put on shares you already own is like:", ["Insurance that puts a floor under your loss", "Doubling your bet", "A promise to buy more shares", "A way to skip the premium"], "The put pays when the stock falls, protecting you."));
const callS = (r) => { const tk = pick(r, ["VOLT", "PRAI", "SKYH", "NIMB", "LKSH"]), n = pick(r, [2, 3, 4, 5]), k = pick(r, [25, 30, 40, 50, 60]), pr = pick(r, [1.5, 2, 2.25, 2.5, 3]), up = k + pick(r, [5, 6, 7, 8, 10]), dn = k - pick(r, [1, 2, 3]);
  return { tk, n, k, pr, up, dn, setup: `You buy ${n} ${tk} call contracts with a ${m2(k)} strike and a ${m2(pr)} premium. One contract covers 100 shares.` }; };
add(u, "Options", "ccost", (r) => { const o = callS(r), c = o.pr * 100 * o.n;
  return { calc: true, setup: o.setup, p: "What is your total cost?", o: [money(c), money(o.pr * 100), money(o.pr * o.n), money(o.k * 100 * o.n), money(c + o.k * 100)], x: `${m2(o.pr)} × 100 × ${o.n} = ${money(c)}.` }; });
add(u, "Options", "cprof", (r) => { const o = callS(r), p = (o.up - o.k - o.pr) * 100 * o.n;
  return { calc: true, setup: o.setup, p: `At expiration ${o.tk} closes at ${m2(o.up)}. What is your profit?`, o: [money(p), money((o.up - o.k) * 100 * o.n), money((o.up - o.k - o.pr) * 100), money((o.up - o.k + o.pr) * 100 * o.n), money(o.up * 100 * o.n)], x: `(${m2(o.up)} − ${m2(o.k)} − ${m2(o.pr)}) × 100 × ${o.n} = ${money(p)}.` }; });
add(u, "Options", "cbelow", (r) => { const o = callS(r), c = o.pr * 100 * o.n;
  return { calc: true, setup: o.setup, p: `What if ${o.tk} closes at ${m2(o.dn)} instead?`, o: [`You lose ${money(c)}, the premium`, `You lose ${money((o.k - o.dn) * 100 * o.n)}`, `You make ${money((o.k - o.dn) * 100 * o.n)}`, `You lose ${money(o.dn * 100 * o.n)}`, "You break even"], x: `Below the strike, the calls aren't worth using. You lose the premium: ${money(c)}.` }; });
add(u, "Options", "be", (r) => { const call = pick(r, [0, 1]), k = pick(r, [30, 45, 60, 80]), pr = pick(r, [1.5, 2, 3, 4, 5]), be = call ? k + pr : k - pr;
  return { calc: true, p: `You buy a ${m2(k)} ${call ? "call" : "put"} for a ${m2(pr)} premium. What is your breakeven price?`, o: [m2(be), m2(call ? k - pr : k + pr), m2(k), money(pr * 100), m2(call ? k + 2 * pr : k - 2 * pr)], x: call ? `Call: strike + premium = ${m2(be)}.` : `Put: strike − premium = ${m2(be)}.` }; });
add(u, "Options", "put", (r) => { const tk = pick(r, ["SKYH", "LKSH", "MPLE"]), own = pick(r, [80, 100, 120]), k = own - pick(r, [5, 10]), pr = pick(r, [2, 3, 4]), crash = k - pick(r, [15, 20, 25]), floor = (own - k + pr) * 100, pay = (k - crash) * 100;
  const setup = `You own 100 shares of ${tk} bought at ${m2(own)}. You buy 1 put with a ${m2(k)} strike for a ${m2(pr)} premium. ${tk} falls to ${m2(crash)}.`;
  return pick(r, [0, 1]) ? { calc: true, setup, p: "How much does the put pay you (before the premium)?", o: [money(pay), money((own - crash) * 100), money(pay - pr * 100), money((own - k) * 100), money(k * 100)], x: `(${m2(k)} − ${m2(crash)}) × 100 = ${money(pay)}.` }
    : { calc: true, setup, p: `What is the most you can lose, no matter how far ${tk} falls?`, o: [money(floor), money((own - k) * 100), money((own - crash) * 100), money(pr * 100), money((own - k - pr) * 100)], x: `(${m2(own)} − ${m2(k)} + ${m2(pr)}) × 100 = ${money(floor)}.` }; });
add(u, "Options", "lev", (r) => { const cash = pick(r, [600, 800, 1000, 1200]), pr = pick(r, [1, 2]), k = pick(r, [40, 50]), sp = k, end = k + pick(r, [5, 6, 8]), ct = cash / (pr * 100), p = (end - k - pr) * 100 * ct;
  return { calc: true, setup: `You have ${money(cash)}. The stock is at ${m2(sp)}. A ${m2(k)} call costs a ${m2(pr)} premium. You spend all ${money(cash)} on as many contracts as you can.`, p: `The stock rises to ${m2(end)}. What is your profit on the calls?`, o: [money(p), money((end - sp) * cash / sp), money((end - k - pr) * 100), money((end - k) * 100 * ct), money(p * 2)], x: `Contracts: ${money(cash)} ÷ (${m2(pr)} × 100) = ${ct}. Profit: (${m2(end)} − ${m2(k)} − ${m2(pr)}) × 100 × ${ct} = ${money(p)}.` }; });
add(u, "Swaps", "trade", S("In an interest rate swap, the two companies trade:", ["Their interest payments", "Their loans", "Shares of stock", "Commodities"], "The loan amounts never change hands."));
add(u, "Swaps", "win", (r) => pick(r, [0, 1]) ? { p: "Rates RISE sharply. In a fixed-for-variable swap, who comes out ahead?", o: ["The fixed-rate payer", "The variable-rate payer", "Neither", "Both equally"], x: "The fixed payer's cost stays the same while variable costs climb." } : { p: "Rates FALL sharply. In a fixed-for-variable swap, who comes out ahead?", o: ["The variable-rate payer", "The fixed-rate payer", "Neither", "Both equally"], x: "Variable payments shrink when rates fall." });
add(u, "Swaps", "why", S("A company with a variable-rate loan expects the Fed to raise rates. What should it do?", ["Swap to pay a fixed rate", "Swap to pay a variable rate", "Buy a call option", "Sell futures"], "Fixed payments protect it from rising rates."));
const swapS = (r) => { const co = pick(r, ["Prairie Freight", "Harbor Shipping", "Ridgeline Rail"]), loan = pick(r, [5, 8, 10, 12]) * 1e6, spr = pick(r, [1, 1.5, 2, 2.5]), fixed = pick(r, [5, 5.5, 6]), ff = pick(r, [2.5, 3, 3.5, 4, 4.5]);
  return { co, loan, spr, fixed, ff, setup: `${co} has a ${money(loan)} loan at a variable rate of the Federal Funds Rate + ${spr.toFixed(1)}%. It swaps into a fixed rate of ${fixed.toFixed(1)}%. This year the Federal Funds Rate is ${ff.toFixed(1)}%.` }; };
add(u, "Swaps", "var", (r) => { const s = swapS(r), v = s.loan * (s.ff + s.spr) / 100;
  return { calc: true, setup: s.setup, p: "What would the yearly variable payment be?", o: [money(v), money(s.loan * s.ff / 100), money(s.loan * s.spr / 100), money(s.loan * s.fixed / 100 === v ? v * 2 : s.loan * s.fixed / 100), money(s.loan * (s.ff + s.spr))], x: `${s.ff.toFixed(1)}% + ${s.spr.toFixed(1)}% = ${(s.ff + s.spr).toFixed(1)}%. ${money(s.loan)} × ${(s.ff + s.spr).toFixed(1)}% = ${money(v)}.` }; });
add(u, "Swaps", "help", (r) => { let s = swapS(r), v = s.loan * (s.ff + s.spr) / 100, f = s.loan * s.fixed / 100; if (v === f) { s.ff += 0.5; s = Object.assign(s, { setup: s.setup.replace(/is [\d.]+%\.$/, `is ${s.ff.toFixed(1)}%.`) }); v = s.loan * (s.ff + s.spr) / 100; }
  const h = v > f, d = Math.abs(v - f);
  return { calc: true, setup: s.setup, p: "This year, did the swap help or hurt, and by how much?", o: [`${h ? "Helped" : "Hurt"} by ${money(d)}`, `${h ? "Hurt" : "Helped"} by ${money(d)}`, `${h ? "Helped" : "Hurt"} by ${money(f)}`, `${h ? "Helped" : "Hurt"} by ${money(v)}`, "It made no difference"], x: `Fixed: ${money(f)}. Variable would be ${money(v)}. ${h ? "Helped" : "Hurt"} by ${money(d)}.` }; });
}

/* =========================== UNIT 7: INVESTMENT THEORY =========================== */
{
const u = "u7";
add(u, "Investing styles", "style", (r) => { const v = pick(r, [0, 1, 2, 3, 4]), S5 = ["Value investing", "Growth investing", "Contrarian investing", "Momentum (technical) investing", "Passive investing"];
  const P = ["Buying a business for less than it is worth, with a margin of safety, is which style?", "Paying a high P/E for a company whose profits are growing fast is which style?", "Buying what everyone else is panic-selling is which style?", "Riding price trends and cutting losers fast with a stop loss is which style?", "Owning the whole market through index funds and holding is which style?"];
  return { p: P[v], o: [S5[v], ...shuffle(S5.filter((_, i) => i !== v), r).slice(0, 3)], x: `${S5[v]}.` }; });
add(u, "Investing styles", "passive", S("The goal of passive investing is to:", ["Match the market at a very low cost", "Beat the market by picking winners", "Trade chart patterns weekly", "Move to cash when the news is scary"], "Passive tries to match the market, not beat it."));
add(u, "Investing styles", "fund", (r) => pick(r, [0, 1]) ? { p: "Which is a FUNDAMENTAL analysis tool?", o: ["Profit growth", "Moving average", "6-month price trend", "Trailing stop loss"], x: "Fundamental tools look at the business itself." } : { p: "Which is a TECHNICAL (price chart) tool?", o: ["Moving average", "P/E ratio", "Dividend yield", "Profit growth"], x: "Technical tools come from price history." });
add(u, "Key ideas", "moat", S("A company's \"moat\" is:", ["An edge competitors can't easily copy, like a strong brand", "Its pile of cash", "A type of bond", "A falling stock"], "A moat protects profits for years."));
add(u, "Key ideas", "mos", S("Why do value investors insist on a margin of safety?", ["If their estimate of value is wrong, they can still avoid a big loss", "It guarantees the stock rises", "It removes all taxes", "It lets them sell the same day"], "Buying well below value leaves room for mistakes."));
add(u, "Key ideas", "er", S("A fund's expense ratio is:", ["Its yearly fee as a percent of your money", "Its average return", "Its P/E ratio", "A tax on each share"], "Index funds can charge 0.03%; many active funds charge 1% or more."));
add(u, "Key ideas", "dca", S("Dollar-cost averaging means:", ["Investing the same amount on a schedule, no matter the price", "Waiting for the perfect moment", "Selling a little each month", "Only buying after a crash"], "A fixed amount buys more shares when prices are low."));
add(u, "Key ideas", "fg", (r) => { const lo = pick(r, [0, 1]);
  return lo ? { p: "The Fear and Greed meter reads 8 (extreme fear). What would a contrarian most likely do?", o: ["Look for good companies to buy while prices are low", "Sell everything", "Wait for the meter to read 90", "Buy only the fastest-rising stocks"], x: "Contrarians buy when the crowd is afraid." }
    : { p: "The Fear and Greed meter reads 92 (extreme greed). What would a contrarian most likely do?", o: ["Be careful and consider taking some profits", "Borrow money to buy more", "Buy whatever is rising fastest", "Ignore prices completely"], x: "When everyone is greedy, contrarians get cautious." }; });
add(u, "Key ideas", "fees", S("Two funds earn the same return before fees, but one charges 1.5% a year and the other 0.05%. After 30 years:", ["The low-fee fund ends with much more, because fees compound against you", "They end with the same amount", "The high-fee fund ends with more", "Fees are too small to matter"], "Money taken in fees never gets to compound."));
add(u, "Analyst math", "mos$", (r) => { const v = pick(r, [40, 50, 60, 80, 100]), m = pick(r, [10, 20, 25, 30, 40]), p = v * (1 - m / 100);
  return { p: `You think a company is worth ${m2(v)} a share. It trades at ${m2(p)}. What is your margin of safety?`, o: [pct(m, 1), pct((v - p) / p * 100, 1), pct(100 - m, 1), pct(m / 2, 1)], x: `(${m2(v)} − ${m2(p)}) ÷ ${m2(v)} = ${pct(m)}. Divide by the value.` }; });
add(u, "Analyst math", "below", (r) => { const h = pick(r, [80, 100, 120, 150, 200]), k = pick(r, [10, 15, 20, 25, 30, 40]), now = h * (1 - k / 100);
  return { p: `A stock's 12-month high was ${m2(h)}. It now trades at ${m2(now)}. How far below its high is it?`, o: [pct(k, 1), pct((h - now) / now * 100, 1), pct(100 - k, 1), pct(k * 2, 1)], x: `(${m2(h)} − ${m2(now)}) ÷ ${m2(h)} = ${pct(k)}.` }; });
add(u, "Analyst math", "trail", (r) => { const b = pick(r, [20, 30, 40, 50]), h = b + pick(r, [10, 15, 20, 30]), t = pick(r, [10, 15, 20, 25]), s = h * (1 - t / 100);
  return { p: `You bought at ${m2(b)} and the stock rose to a high of ${m2(h)}. Your trailing stop is ${t}%. What is your stop price?`, o: [m2(s), m2(b * (1 - t / 100)), m2(h - t), m2(h * t / 100)], x: `${m2(h)} × (1 − ${t / 100}) = ${m2(s)}. A trailing stop follows the high.` }; });
add(u, "Analyst math", "gap", (r) => { const pd = pick(r, [25, 30, 35, 40, 45]), bd = pick(r, [5, 8, 10, 15]);
  return { p: `A stock fell ${pd}%, but the company's profits fell only ${bd}%. How big is the fear gap?`, o: [`${pd - bd} points`, `${pd + bd} points`, `${rd(pd / bd, 1)} points`, `${pd * bd} points`], x: `Fear gap = ${pd} − ${bd} = ${pd - bd} points.` }; });
add(u, "Analyst math", "erc", (r) => { const a = pick(r, [10000, 20000, 25000, 50000]), hi = pick(r, [0.75, 1, 1.25, 1.5]), lo = 0.05, d = a * (hi - lo) / 100;
  return { p: `You have ${money(a)} in a fund with a ${hi.toFixed(2)}% expense ratio. An index fund charges ${lo.toFixed(2)}%. How much more does the expensive fund cost each year?`, o: [money(d), money(a * hi / 100), money(a * lo / 100), money(d / 10)], x: `${money(a * hi / 100)} − ${money(a * lo / 100)} = ${money(d)}.` }; });
add(u, "Analyst math", "hpr", (r) => { const b = pick(r, [20, 40, 50, 80]), g = pick(r, [2, 4, 5, 6, 8]), dv = pick(r, [0, 1, 2]), s = b + g, h = (g + dv) / b * 100;
  return { p: `You buy a stock at ${m2(b)}, collect ${dv ? m2(dv) + " in dividends" : "no dividends"}, and sell at ${m2(s)}. What is your holding period return?`, o: [pct(h, 1), pct(g / b * 100 + (dv ? 5 : 3), 1), pct((g + dv) / s * 100, 1), pct(g + dv, 1)], x: `HPR = (${m2(s)} − ${m2(b)} + ${m2(dv)}) ÷ ${m2(b)} = ${pct(h)}.` }; });
add(u, "Analyst math", "real", (r) => { const a = pick(r, [6, 7, 8, 9, 10, 12]), i = pick(r, [2, 3, 4, 5]);
  return { p: `Your portfolio returned ${a}% while inflation was ${i}%. About what was your real return?`, o: [pct(a - i, 0), pct(a + i, 0), pct(i, 0), pct(a * i, 0)], x: `${a}% − ${i}% = ${a - i}%.` }; });
add(u, "Rules you can test", "test", (r) => pick(r, [0, 1]) ? { p: "Which rule is TESTABLE?", o: ["Buy any fund whose 6-month trend is above +10%", "Buy what's trending", "Buy good companies", "Don't panic in a crash"], x: "It names a measure, a direction, a number and an action." } : { p: "Which rule is VAGUE?", o: ["Sell when the price gets too high", "Sell anything that closes 15% below its high", "Keep at least 10% in cash", "Buy $100 of the index fund on the 1st of each month"], x: "\"Too high\" has no number." });
add(u, "Rules you can test", "flag", S("Which word is a red flag that a rule is vague?", ["\"too\"", "\"below\"", "\"every\"", "\"percent\""], "\"Too\" means your mood decides."));
add(u, "Rules you can test", "parts", (r) => { const v = pick(r, [0, 1, 2]), rule = "\"When a stock's drop from its 12-month high is above 25%, I buy it.\"";
  return [{ p: `${rule} What is the MEASURE?`, o: ["Drop from its 12-month high", "Above", "25%", "Buy it"], x: "Measure = what you look at." },
    { p: `${rule} What is the NUMBER?`, o: ["25%", "12 months", "Above", "Buy it"], x: "The number is the line the measure must cross." },
    { p: `${rule} What is the ACTION?`, o: ["Buy it", "25%", "Above", "Drop from its 12-month high"], x: "The action is what you do when the rule is true." }][v]; });
add(u, "Rules you can test", "missing", S("Which part is MISSING? \"I sell when the price trend is weak.\"", ["The number", "The measure", "The action", "Nothing is missing"], "How weak? Add a number like below −10%."));
add(u, "Rules you can test", "loop", S("Pledge: \"I keep some cash on the side.\" What is the loophole?", ["How much is \"some\"?", "It has no action", "It has a number", "There is no loophole"], "Replace \"some\" with a number, like at least 10%."));
add(u, "Rules you can test", "fix", S("The right way to fix a loophole in your rules is to:", ["Add a rule or change a number", "Promise to use your judgment", "Remove the numbers", "Ask a friend each time"], "Judgment is where emotions take over under pressure."));
add(u, "Backtest Lab and Hold the Line", "bt", S("A backtest is:", ["Running your rules on real past data to see how they would have done", "A prediction of next year", "A tax review", "Buying back a stock you sold"], "It shows the past; it doesn't predict the future."));
add(u, "Backtest Lab and Hold the Line", "dd", S("In a backtest, the worst drop is:", ["The deepest fall from a high, the moment you'd most want to quit", "Your total profit", "Your fees", "The day the market closed"], "Could you really have held through it?"));
add(u, "Backtest Lab and Hold the Line", "bench", (r) => { const mine = pick(r, [18, 21, 24, 26, 31]) * 1000, sp = pick(r, [22, 25, 28]) * 1000;
  return { p: `Your rules turned $10,000 into ${money(mine)} over 10 years. Holding the S&P 500 turned $10,000 into ${money(sp)}. What should you conclude?`, o: [mine > sp ? "Your rules beat the benchmark" : mine === sp ? "Your rules matched the benchmark" : "Your rules made money but trailed the benchmark", mine > sp ? "Your rules trailed the benchmark" : "Your rules beat the benchmark", "Your rules lost money", "The benchmark doesn't matter"], x: `Compare with the benchmark: ${money(mine)} vs. ${money(sp)}.` }; });
add(u, "Backtest Lab and Hold the Line", "over", S("Rules tuned to fit the past perfectly often fail in the future. This is called:", ["Overfitting", "Compounding", "Diversifying", "Dollar-cost averaging"], "The past never repeats exactly."));
add(u, "Backtest Lab and Hold the Line", "htl", S("In Hold the Line, players were graded on:", ["How well their moves matched the strategy they pledged", "Who ended with the most money", "How many trades they made", "Who finished fastest"], "Discipline, not returns."));
}

/* =========================== building questions =========================== */
const NOTA = "None of the above";
function inst(item, seed) {
  for (let t = 0; t < 30; t++) {
    const r = rng(seed + t * 7919), q = item.g(r);
    const opts = q.o.slice(); if (new Set(opts).size !== opts.length) continue;
    const right = opts[0];
    let shown, ans;
    if (item.u === "u5") {
      const wrong = shuffle(opts.slice(1), r);
      if (q.calc && wrong.length >= 4 && r() < 0.22) { shown = shuffle(wrong.slice(0, 4), r); ans = 4; }
      else { shown = shuffle([right, ...wrong.slice(0, 3)], r); ans = shown.indexOf(right); }
      shown.push(NOTA);
    } else { shown = shuffle([right, ...shuffle(opts.slice(1), r).slice(0, 3)], r); ans = shown.indexOf(right); }
    return { id: item.id, u: item.u, sec: item.sec, p: q.p, setup: q.setup || "", o: shown, a: ans, right, x: q.x || "" };
  }
  throw new Error("Could not build " + item.id);
}
// A test: n questions per unit (n >= bank size = every item once), in test order (unit by unit, section order kept).
function buildTest(units, per, seed) {
  const r = rng(seed), out = [];
  units.forEach((u) => {
    const items = B.filter((b) => b.u === u);
    const chosen = per >= items.length ? items : shuffle(items, r).slice(0, per).sort((a, b) => items.indexOf(a) - items.indexOf(b));
    chosen.forEach((it, k) => out.push(inst(it, (seed ^ (u.charCodeAt(1) * 1000003)) + k * 131 + items.indexOf(it) * 977)));
  });
  return out;
}
const counts = {}; B.forEach((b) => (counts[b.u] = (counts[b.u] || 0) + 1));
window.TS = { UNITS, BANK: B, counts, inst, buildTest, rng, shuffle, NOTA };
})();
