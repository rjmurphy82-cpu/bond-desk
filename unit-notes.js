/* Big ideas and formulas for each unit (same notes as Final Review Live). Used by the play-on-your-own games. */
window.UNIT_NOTES = {
 "u1": {
  "name": "Unit 1: Financial Markets Overview",
  "notes": [
   "<b>Three kinds of securities.</b> Debt: you lend (bonds, T-bills, CDs). Equity: you own (stocks). Derivatives: contracts whose value comes from another asset (options, futures).",
   "<b>Primary market</b>: a company sells new shares (an IPO) and gets the money. <b>Secondary market</b>: investors trade with each other.",
   "<b>Supply and demand</b> set prices. More buyers than sellers at a price pushes it up; more sellers pushes it down.",
   "<b>Risk and return go together.</b> Bottom of the risk pyramid: savings, CDs, Treasuries. Top: options and futures. <b>Diversify</b> so one loss can't sink you.",
   "<b>Compounding</b>: future value = amount × (1 + rate)<sup>years</sup>. <b>Rule of 72</b>: years to double ≈ 72 ÷ rate. <b>Inflation</b> shrinks what money buys; real return ≈ return − inflation.",
   "<b>Agency problem</b>: managers (agents) may act for themselves instead of the owners (shareholders). <b>Financial intermediaries</b> (banks, brokers, mutual funds) connect savers with borrowers.",
   "<b>Reading a quote</b>: P/E = price ÷ EPS. Dividend yield = dividend ÷ price. Market cap = price × shares. The bid is always below the ask."
  ]
 },
 "u2": {
  "name": "Unit 2: The Markets: Bulls, Bears & the Fed",
  "notes": [
   "<b>Sectors.</b> Consumer Staples sell needs (soap, food); Consumer Discretionary sells wants. Utilities, Staples and Health Care are <b>defensive</b>: they hold up better in recessions.",
   "<b>Metrics.</b> EPS = net income ÷ shares. P/E = price ÷ EPS. Revenue growth = (new − old) ÷ old. TTM = trailing twelve months. Volatility = how much a price swings.",
   "<b>IPOs.</b> An investment bank (underwriter) helps a company go public. Value it with a multiple: earnings × P/E, or EBITDA × multiple. Share price = company value ÷ shares.",
   "<b>The Fed.</b> Dual mandate: maximum employment and stable prices. 12 people vote on rates; governors serve 14-year terms. 1 basis point = 0.01%. Core inflation leaves out food and energy.",
   "<b>Higher rates</b> make loans cost more, so people and businesses spend less, safe bonds pay more, and stocks often fall. News that was expected is already <b>priced in</b>.",
   "<b>Recessions.</b> Peak → contraction → trough → expansion. Common definition: two quarters in a row of falling GDP; the NBER makes it official. Stagflation = high inflation plus a weak economy.",
   "<b>Recession Files.</b> 1907 panic → the Fed (1913). Great Depression → FDIC and SEC. 1973–75 oil embargo. 1981–82 Volcker's rate hikes. 1990–91 oil spike and S&L crisis. 2001 dot-com bust. 2020 COVID: the shortest."
  ]
 },
 "u4": {
  "name": "Unit 4: Bonds",
  "notes": [
   "<b>A bond is a loan.</b> The issuer borrows; the investor lends. Face value is paid back at maturity. The coupon is the interest. Issuers: the U.S. Treasury, cities and states (municipal), and companies (corporate).",
   "<b>Ratings</b>: AAA, AA, A, BBB = investment grade. BB, B, CCC = high-yield (junk). Lower rating → more risk → higher yield. A downgrade lowers the price; an upgrade raises it.",
   "<b>The three ratios.</b> Debt load = debt ÷ earnings (lower is safer). Interest coverage = earnings ÷ interest (higher is safer). Cash cushion = cash ÷ debt due next year (above 1 can pay).",
   "<b>Fair yield = Treasury rate + spread.</b> Pays more than fair yield → good deal. Pays less → overpriced. A high yield alone is not a good deal.",
   "<b>Rates and prices move opposite.</b> Price change ≈ −rate sensitivity × rate change. Longer bonds have more interest rate risk. Total return = yield + price change.",
   "<b>Yield curve.</b> Spread = 10-year − 3-month. Normal: +1.00 or more. Flat: 0 to +0.99. Inverted: below 0. Inversions came before most recessions, but it's a warning, not a law (no recession after 2022–24)."
  ]
 },
 "u5": {
  "name": "Unit 5: Derivatives",
  "notes": [
   "<b>A derivative</b> is a contract whose value comes from another asset. <b>Hedgers</b> use it to lower risk; <b>speculators</b> use it to bet.",
   "<b>Futures</b>: both sides must buy or sell a set amount at a set price on a set date. A buyer hurt by rising prices <b>buys futures</b>; a seller hurt by falling prices <b>sells futures</b>.",
   "Bought futures: (delivery price − futures price) × quantity. Sold futures: (futures price − delivery price) × quantity. A good hedge lands back on the locked price, even when the futures lose money.",
   "<b>Options</b>: a call is the right to buy; a put is the right to sell. 1 contract = 100 shares. Cost = premium × 100 × contracts. Call breakeven = strike + premium; put breakeven = strike − premium. The most a buyer can lose is the premium.",
   "<b>Interest rate swaps</b>: companies trade interest payments, never the loans. Variable = Federal Funds Rate + spread. Rates up → the fixed payer wins. Rates down → the variable payer wins.",
   "<b>Credit default swaps</b>: insurance on a bond. The buyer pays a yearly premium = face value × rate; if the borrower defaults, the seller covers the loss. If the seller can't pay, that's <b>counterparty risk</b> (AIG, 2008)."
  ]
 },
 "u7": {
  "name": "Unit 7: Investment Theory",
  "notes": [
   "<b>Value</b>: buy a business for less than it's worth. <b>Growth</b>: buy companies whose profits will grow. <b>Contrarian</b>: buy when fear is greatest.",
   "<b>Passive</b>: don't pick stocks; own the market or a balanced mix and stick to it. <b>Momentum</b>: ride the trend and cut losers with a stop loss.",
   "<b>Active</b> tries to beat the market; <b>passive</b> tries to match it with low-cost <b>index funds</b>. Fees compound: most active funds trail their index over 10+ years.",
   "<b>Fundamental analysis</b> studies the business (EPS, P/E, book value, moat). <b>Technical analysis</b> studies the price chart (trends, moving averages, stop losses).",
   "<b>Analyst math</b>: P/E = price ÷ EPS. % below high = (high − price) ÷ high. Fear gap = % price drop − % profit drop. Trailing stop = high × (1 − stop %).",
   "<b>Testable rules</b> name a measure, direction, number and action. A <b>backtest</b> runs rules on past data; <b>overfitting</b> to the past often fails later. Discipline is the part you control."
  ]
 }
};
