# District 214 Finance & Investing

The class site for Finance & Investing: a home page, live class games, review games, and practice-on-your-own pages, in the same look as the District 214 Accounting site. The home page and menu are grouped by unit: **Unit 5: Derivatives** first, then **Unit 4: Bonds**.

| Page | Who | What |
|---|---|---|
| `/` | Students | Home page with every game and practice |
| `/ipo-live` | Students | IPO Live: a Current Events Kahoot-style quiz on the Anthropic IPO (Nov. 19, 2026) and Nvidia's November (CEO change, Q3 earnings). Same engine as Derivatives Live: play-on-your-own with no code, or join a class game (host at `/teacher/ipo-live`). Four rounds: the IPO, IPO math, Nvidia, the big picture. Separate game codes (`ipolive`). Questions and the facts they rely on are at the top of the script in `ipo-live.html` (keep `teacher/ipo-live.html` in sync). |
| `/htl` | Students | Hold the Line (Unit 7: Investment Theory): one student per iPad. Students pledge to one of 8 investors (Graham, Buffett, Lynch, Fisher, Templeton, Bogle, All Weather, Livermore), set 3 dials, sign, then play 12 quarters of a fictional market (24 investments, with new listings in Years 1, 2 and 3; Q0 to Q11 trading, Q12 Final Bell). Graded on discipline (70), trade journal (20) and a teacher-scored reflection (10), not returns. Host at `/htl-host` (news read aloud, Fear and Greed meter, leaderboards, gradebook with CSV). Scenario numbers and wording: `htl-data.js` (Seed A, matches the scenario script doc); rule checks, report cards and badges: `htl-score.js`; server: `htl-core.js` and `/api/htl`. Same database as The Bond Desk, separate keys (`ht:`). |
| `/vault-heist` | Students | Vault Heist: class math race hosted at `/teacher/vault-heist`. Students sign in individually; at Start the host deals them into teams (team size 2-5, up to 10 teams; late sign-ins join the smallest team). Each team shares one progress record stored in the players hash as `team_T0`, `team_T1`, ... (the live store keeps only state + players), so every teammate sees the same problem and anyone can answer. Same seed for every team, so everyone gets the same problems from `vault-gen.js`. Students get the `calc.js` on-screen calculator (also on `/vault` and `/bid-answer`). Uses `/api/live` (game code `vaultheist`) through `class-net.js`. Escaped teams rank by time + 30s per alarm + 15s per hint; others by progress, then points. |
| `/bid-answer` | Students | Bid & Answer: class auction (live, up to 10 teams) hosted at `/teacher/bid-answer`. Lots are built from the seed on every device (concept lots from `final-bank.js`, math lots from `vault-gen.js`); the host computes banks. Closing Bell lot pays double; $1,000 bailout at $0. |
| `/final-jeopardy` | Teacher | Final Jeopardy: projector-only, 2-10 teams on whiteboards. Units as columns; $200/$400 concept clues from `final-bank.js`, $600-$1,000 math from `vault-gen.js`; two Daily Doubles; Final Jeopardy wager. State saved in the browser. |
| `/final-feud` | Teacher | Final Feud: projector-only survey game, 20 boards (4 per unit), random spinner for starts and steals, last two boards double/triple. State saved in the browser. |
| `class-net.js`, `class-games.css` | Shared | Live database helper (same `/api/live` store, `?mock=1` for a local mock) and the projector look for the four final-exam class games. `teacher/vault-heist.html` and `teacher/bid-answer.html` are the student pages plus the teacher role and QR (keep them in sync with the student pages). `final-bank.js` is generated from the review guide's `data.js`. |
| `/vault` | Students | The Vault: final exam math heist (solo). Five vaults (Units 1, 2, 4, 5, 7); each solved problem drops a digit of the vault's code, two misses set off the alarm (+30s in timed mode). Problems come from generators in `vault-gen.js`, so the numbers, answer and worked steps always come from the same values; timed "Heist" or no-clock "Practice run", vault picker, 4 or 6 problems per vault, master code at the exit, report with drills. Best full-heist time is kept in the browser. |
| `/final-review-live` | Students | Final Review Live: final exam review on the IPO Live engine, one round per unit (1 Markets Overview, 2 The Markets, 4 Bonds, 5 Derivatives, 7 Investment Theory), each opening with a notes card. Solo (4 questions per round, Study notes page) or hosted at `/teacher/final-review-live`. Separate game codes (`finalreviewlive`). The 76-question bank is the same as the Final Exam Review Guide's multiple choice; the page is generated from that guide's `data.js` (keep `teacher/final-review-live.html` in sync). |
| `/legends-live` | Students | Legends Live (Unit 7): Kahoot-style quiz on the IPO Live engine. Five rounds, each opening with a notes card (shown on the projector, on student devices, and on a Study notes page in solo mode): Meet the Legends, active vs. passive, fundamental vs. technical, analyst math, Hold the Line. Play solo with no code, or join a class game hosted at `/teacher/legends-live`. Separate game codes (`legendslive`). Questions and notes are at the top of the script in `legends-live.html` (keep `teacher/legends-live.html` in sync). |
| `/teacher/theories` | Teacher | Theory Card Review: turn-in boxes (4-digit code, 120 days, `api/theory.js`). Students submit their final Theory Card snapshot from the Backtest Lab's ④ tab after running a backtest and answering 4 reflection questions; resubmitting replaces it. Teacher sees class stats, a sortable list, each full card (`theory-card.js`, shared with the student page), leaves a comment with Reviewed / Ask to revise (shown on the student's card), and downloads a CSV. |
| `/teacher/backtest-live` | Teacher | Class Backtest Run for The Backtest Lab: host creates a run (4-digit code, 6-hour expiry); students join from Run the backtest (`/backtest?live=CODE` or type the code), their page runs their rules and sends the monthly values to `/api/btlive`. The board plays the 10 or 15 years with a race chart and leaderboard, auto-pauses at big moments, and ends with awards. |
| `/teacher/gallery-walk` | Teacher | Gallery Walk for The Backtest Lab: host creates a walk (4-digit code, 6-hour expiry); students join from their Theory Card (`/backtest?gw=CODE` or type the code) and get station numbers in join order (`api/gw.js`). Each round the board shows name → classmate (station) with a timer. Pairing in `gw-pair.js`: everyone shifts by a spread-out offset each round, so each station gets one visitor per round with no repeats, preferring different investing families. |
| `/theory-live` | Students | Theory Live (Unit 7): Kahoot-style quiz on the IPO Live engine for the Build Your Own Theory lesson. Five rounds with notes cards: Testable or Vague?, Anatomy of a Rule, Loophole Hunt, Read the Backtest, Stress Test. Solo or hosted at `/teacher/theory-live`. Separate game codes (`theorylive`). Questions and notes are at the top of the script in `theory-live.html` (keep `teacher/theory-live.html` in sync). |
| `/backtest` | Students | The Backtest Lab (Unit 7): three views. Build (a 7-step walkthrough of the Build Your Own Theory sheet: belief, holdings, rules, pledge, stress test, loophole swap, predictions), Theory Card (full-screen card with a station number for a gallery walk) and Run the backtest. Students enter their Build Your Own Theory rules (a target mix with rebalancing, or buy/sell rules on price trend, drop from high, distance from the 10-month average or gain since bought, plus stop loss, position sizes, cash floor and check frequency) and run them on the last 10 years of monthly total-return data vs. SPY. Engine in `bt-engine.js`; data from `api/bt.js`, which calls Massive (formerly Polygon.io) with `MASSIVE_API_KEY` (server only, never sent to the browser) and caches each ticker for 24 hours in the site database. Cash earns the T-bill rate (BIL). Local dev without a key uses sample data. |
| `/deriv` | Students | Join any Unit 5 Derivatives Live game (the host QR code goes here) |
| `/deriv-host` | Teacher (projector) | Derivatives Live host screen. For each derivative, a **story game** (one student per iPad, Kahoot style: story cards on the board, answers on iPads, 500 to 1,000 points for a right answer, faster = more) and a **trading desk** (one iPad per group, six rounds: read the briefing and news, lock in a choice, you reveal what happened and the standings). Futures: **Futures Face-Off** (warm-up review, 15 questions; story-game engine; a question can set its own timer with `secs`) / The Prom Bus (The Futures Exchange is pulled from class: it is still in `deriv-data.js`; to bring it back, remove `futures-desk` from `HIDDEN` and add it back to `ORDER`). Options: Options Face-Off (`options-warmup`, Kahoot-style review with math check practice) / The Sneaker Drop / The Options Floor / The Options Floor, Part 2 (six stocks, `options-desk2`, plus a replay set with six different companies, same lessons and different outcomes: `options-desk3`, "Part 2 (New Stocks)"; each round has an economy report and an analysis of each stock, and rounds get harder). Both Options Floor desks have `mathCheck`: after the reveal, the host is on a "Math check" step where each desk types what it made or lost (one try, checked by the server) before the board shows the results. A wrong answer costs the desk `mathFine` ($250), taken off its account in the standings; no try means no fine. Swaps: The Tip Jar Trade / The Swap Desk. CDS: The Cousin Loan / The Default Desk. All content, numbers and wording live in `deriv-data.js`. Same database as The Bond Desk, separate keys. Has a Play without iPads mode. |
| `/futures-live` | Students | Futures Live: the Kahoot-style futures wrap-up quiz (host at `/teacher/futures-live`). Five rounds: the deal, picking a side, gain or loss at delivery, did the hedge work, and on the exchange. Same engine and database as Curves Live, separate game codes. Questions are listed at the top of the script in `futures-live.html` (keep `teacher/futures-live.html` in sync). |
| `/teach-it-back` | Students | Teach It Back: Derivatives, the Unit 5 review built from the Accounting site's Teach It Back (host at `/teacher/teach-it-back`). Students join with just their name and are paired at stations (stayer + mover). For futures, then options, then swaps: three 4-minute rotations (learn together, mover teaches, stayer teaches) and a 3-minute Kahoot break. Then one 5-minute Three Clients rotation mixes all three. 50 minutes. Teachers earn 3× points. After the main problem, each rotation serves endless one-answer bonus questions (`QUICK`, up to 20 points, hints cost points). Each Kahoot break has 8 questions, then endless bonus questions (`KBONUS`, up to 6 points) until the teacher moves on; every Kahoot question has a hint that halves its points. Both pages load `teach-it-back.js` and `teach-it-back.css`; skills, problem generators, the Kahoot bank and block lengths (`MINUTES`) are at the top of `teach-it-back.js`. The Define It round is built in but turned off (see the comment above `SCHED`). Same engine and database as Bonds Live (`/api/live`), separate game codes; games erase after 4 hours. Add `?mock=1` to test without the database. |
| `/review` | Students | Play-on-your-own test reviews: `/review?t=futures`, `options`, `swaps`, `cds`. Same questions as the class versions (`REVIEW` in `deriv-data.js`), answer order shuffled every play, explanation after each answer, misses listed at the end, best score saved on the device. No database. |
| `/deriv` (Test reviews) | Teacher | Class versions of the same reviews: four Kahoot-style **test reviews** on the Derivatives Live host screen (`futures-review`, `options-review`, `swaps-review`, `cds-review` in `deriv-data.js`, under `REVIEW`). Test-style concepts and math, 14 to 16 questions each. Correct answers are written first in the data and moved to a spread-out letter by `place()`. |
| `/derivatives-live` | Students | Derivatives Live: opens in play-on-your-own mode (12 questions, report and practice); `?code=` or "Join a class game instead" joins a teacher's game. The review version of Futures Live (host at `/teacher/derivatives-live`), same engine. Four rounds: futures, options, swaps, credit default swaps, 10 questions each in the bank. Separate game codes (`derivlive`). |
| `/teach-it-back-review` | Students | Teach It Back: Review. With no code it opens the play-on-your-own mode (`soloHome()` in `teach-it-back.js`: main problem + 2 quick problems per skill, a 4-question Kahoot after each derivative, Three Clients, best score saved); with `?code=` it joins a class game (host at `/teacher/teach-it-back-review`). Same `teach-it-back.js` with `window.TIB_REVIEW=true`: new problem seeds, partners solve together every rotation (new partner each time), 6 skill rotations of 3 minutes, 3 review Kahoot breaks (`KAHOOT_R`), 2 Three Clients rotations, about 35 minutes. Separate game codes. |
| `/lock-it-in` | Projector | Lock It In: Unit 5 review of all four derivatives, 23 questions, teams answer with shapes. Self-contained, no database. |
| `/practice-hedging-desk` | Students | The Hedging Desk: futures, options, swaps and CDS practice desks with sliders and worked math, plus endless test-style practice problems. |
| `/credit` | Students | Join Credit Desk Live (the host QR code goes here) |
| `/credit-host` | Teacher (projector) | Credit Desk Live host screen: groups rate each borrower on iPads, then buy; you run the reveal. Uses the same database as The Bond Desk. |
| `/join` | Students | Join a live Bond Desk game (the host QR code goes here) |
| `/bond-feud` | Projector | Bond Feud: Unit 4 review game. Six Family Feud boards plus an 18-question Lightning Round, 2 to 8 teams. Self-contained, no database. |
| `/bond-ladder` | Students | Bond Ladder: Unit 4 review at tables of 3 (host at `/bond-ladder/teacher`). Each round is 2 to 4 Quick Fire questions plus one main task: rate a Rating Room issuer with the scorecard, make a Bond Desk trade, or read a Recession Radar mystery curve. Ladder moves: winner up a table, 2nd stays, last down (or regroup by place). Issuers, years and curves come from `rating-data.js`, `game-data.js` and `radar-data.js`; the Quick Fire bank in `bond-ladder/data.js` is copied from Bonds Live and Curves Live. Same database as Bonds Live. |
| `/curves-live` | Students | Curves Live: the Kahoot-style yield curve wrap-up quiz (host at `/teacher/curves-live`). Same engine and database as Bonds Live, separate game codes. Questions are listed at the top of the script in `curves-live.html` (keep `teacher/curves-live.html` in sync). |
| `/radar` | Students | Join Recession Radar Live (the host QR code goes here) |
| `/radar-host` | Teacher (projector) | Recession Radar Live host screen: ten real Treasury yield curves from mystery dates (two traps). Groups name the shape, call the timing, and bet 1 to 3 chips on iPads, with three Spot the Analyst rounds; you reveal the date and what happened. Ends with today's curve, the class forecast and the what-if simulator. Same database as The Bond Desk. |
| `/practice-recession-radar` | Students | Recession Radar Solo: all ten mystery curves on your own, then today's curve and the simulator. Progress saves in the browser. |
| `/practice-credit-desk` | Students | The Credit Desk: The Rating Room and The Bond Desk combined. Six years: rate the borrower with the scorecard, use that rating to find the fair yield and decide how much to buy, then see the agency's rating change and the rate move. Pairs with the Credit Desk Analyst Worksheet. |
| `/practice-bond-desk` | Students | Bond Desk Solo: all ten years on your own, with the why after each year. Progress saves in the browser. |
| `/practice-rating-room` | Students | Rating Room Practice: the 5 class case files, 4 bonus case files, unlimited random issuers, and a 12-question quiz |
| `/practice-fair-yield-sprint` | Students | Fair Yield Sprint: price random bonds as good deal, fair or overpriced in 60 seconds, or with no clock |
| `/practice-bond-terms` | Students | Bond Terms: 36 terms from both games as flashcards, a quiz and a word list. Missed terms get starred. |
| `/practice-bond-short-answer` | Students | Short Answer: 14 questions from both games. Students write, then self-check against a model answer and key points. |
| `/my-report` | Students | My Report: everything they finished on the practice pages, sent to the teacher dashboard with name and period |
| `/rating-room` | Teacher (projector) | The Rating Room class game |
| `/host` | Teacher (projector) | Bond Desk host screen |
| `/teacher` | Teacher | Links to both class games. Not linked from the student site. |
| `/teacher/reports` | Teacher | Student reports by period, with each student's short answers and a CSV download. Needs the teacher code. |

**Site address:** https://214-investing.vercel.app (the old https://bond-desk-gamma.vercel.app address still works too).

## Student reports: one-time setup

The reports use the same Upstash database as The Bond Desk. The dashboard is protected by a teacher code that only lives in Vercel (the GitHub repo is public, so the code is never in the files).

1. In Vercel, open the project, then **Settings → Environment Variables**.
2. Add a variable named `TEACHER_CODE`. For the value, type a code only you know. Save.
3. Go to **Deployments**, open the **⋯** menu on the newest deployment, and click **Redeploy**.
4. Open `/teacher/reports` and enter your code.

Reports are kept for 180 days (up to 3,000). Students type first name and last initial, plus their period. Use **Clear all reports** at the end of a unit, after downloading the CSV if you want a copy.

Old links and QR codes that point at `/?c=12345` still work: the home page forwards them to `/join`.

# The Bond Desk

A live classroom bond-investing game for Hersey Finance & Investing (Unit 4: Bonds).
Each desk (group) runs a $1,000,000 bond fund for ten years on an iPad. Each year three bonds hit the market; desks read the news, compare each bond's yield to its fair yield, and choose Pass, Buy $100K, or Buy $200K. The host screen reveals what happened and explains why.

The game gets harder as it goes. **Rookie Desk** (Years 1–2) shows each bond's fair yield and rate sensitivity. **Analyst** (Years 3–5) drops the fair yield. **Senior Analyst** (Years 6–8) drops the rate-sensitivity hint and adds more noise. **Portfolio Manager** (Years 9–10) uses quiet clues that take two headlines, or memory of an earlier year, to read.

- **Projector (teacher):** `https://214-investing.vercel.app/host`
- **iPads (students):** `https://214-investing.vercel.app/join` (or scan the QR code on the host screen)

## One-time setup (about 10 minutes)

1. **Import the repo into Vercel.** In Vercel, click **Add New → Project**, pick the `bond-desk` GitHub repo, leave every setting as is, and click **Deploy**.
2. **Add the free database.** In the new project, open the **Storage** tab, choose **Upstash** (listed as "Upstash for Redis" in the Marketplace), and create a free database. When it asks, connect it to the `bond-desk` project. Vercel adds the connection settings for you.
3. **Redeploy once.** Go to **Deployments**, open the menu (⋯) on the latest one, and click **Redeploy**, so the site picks up the database settings.
4. **Test it.** Open `/host` on your laptop and click **Start a new game**. Join from your phone with the QR code. If the host screen says the database isn't connected, step 2 or 3 didn't take.
5. **Check the district filter.** Open the student link on one student iPad a day before you play.

After that, any change pushed to GitHub goes live automatically.

## Running a game

1. Open `/host` and click **Start a new game**. A 5-digit code and QR code appear.
2. One iPad per desk: scan the QR code (or go to the site and type the code), then pick a desk name. Each desk gets a 3-digit PIN; have them write it down.
3. Click **Open Year 1**. Use the timer (default 5:00). Locked desks turn dark; answers stay hidden. iPads show how many desks are still deciding.
4. When every desk is locked, click **Everyone's in: reveal**. (If an iPad dies, use **Reveal anyway**.) The iPads switch to "Eyes on the board" and show only the desk's own picks.
5. Walk through **What happened**. Each bond shows the interest it paid, its secondary-market price at year end, a price check (good deal, fair price, or overpriced), and a one-line reason.
6. Click **Standings**. Only now do the iPads show each desk's results. Then open the next year.
7. After Year 10, the final screen shows the podium, year-by-year results, where each desk's money came from (interest vs. secondary-market gains and losses), and the lessons.

**If an iPad restarts:** reopen the site, tap the rejoin link, and enter the same desk name and PIN. Nothing is lost.
**If a desk doesn't answer:** its money stays in cash (Treasuries) that year.
**To fix a desk's choices:** tap its tile on the host screen during the year, or click **Reopen this year** after a reveal.
**No Wi-Fi?** On the host start screen, choose **Play without iPads**. You add desks by hand and tap in each desk's choices.

Games expire automatically 12 hours after the last activity. Only desk names you type are stored; no student names, emails, or logins.

## The rules students play by

- Fair yield = Treasury rate + the spread for the bond's rating (AAA +0.5, AA +0.8, A +1.2, BBB +2.0, BB +3.5, B +5.5, CCC +10.0).
- Money not invested earns the Treasury rate for the year.
- Each bond pays its yield as interest (the coupon). At year end, desks sell every bond on the secondary market. Its price per $100 moves with rates (rate sensitivity × change in rates) and with any rating change (+3% / +8% up, −4% / −8% down). A default pays no interest and sells for $40 per $100.
- Return for the year = interest collected + secondary-market price change.
- Fund rule: no more than $200K in junk bonds (BB and below) in any one year, or a $25,000 fine.

All companies, governments, and outcomes are made up and engineered so every class gets the same story. Benchmarks over ten years: all-cash finishes at $1,501,628; the best picks finish around $1,754,283; buying everything at $200K finishes at $949,785.

## Files

| File | What it is |
|---|---|
| `game-data.js` | All ten years: news, bonds, outcomes, difficulty levels, explanations, and the scoring math. Edit this to change content. |
| `host.html`, `host.js` | Projector screen |
| `join.html`, `play.js` | iPad screen |
| `core.js` | Game rules on the server (codes, joining, hidden answers) |
| `api/game.js` | Vercel function that connects the game to the database |
| `index.html` | Home page |
| `site.css`, `site.js` | Shared look, sidebar menu and text-size control for the home and practice pages. Add new pages to the menu in `site.js`. |
| `rating-room.html`, `rating-data.js` | The Rating Room class game and its case files, scorecard and blitz questions (shared with the practice page) |
| `credit-core.js`, `api/credit.js`, `credit-host.*`, `credit.html`, `credit-play.js`, `credit-view.js`, `credit-client.js` | Credit Desk Live: server rules, Vercel function, projector screen, iPad screen, shared pieces |
| `credit-desk-data.js` | The Credit Desk's six issuers, their true ratings (computed by the scorecard), and the scoring math |
| `radar-data.js`, `radar-core.js`, `api/radar.js`, `radar-host.*`, `radar.html`, `radar-play.js`, `radar-view.js`, `radar-client.js` | Recession Radar Live: curves, clues and outcomes; server rules; Vercel function; projector screen; iPad screen; shared chart and simulator |
| `practice-*.html` | Practice-on-your-own pages. Terms and short answer questions are listed at the top of the script in their pages. |
| `teacher/index.html`, `teacher/reports.html` | Teacher links and the student report dashboard |
| `my-report.html`, `api/report.js` | Student report page and the function that stores reports |
| `bond-short-answer-data.js` | The 14 short answer questions (shared by the Short Answer page, My Report and the dashboard) |
| `dev.js` | Local test server with a temporary in-memory database: `node dev.js` |

QR codes are generated in the browser with "QRCode for JavaScript" by Kazuhiko Arase (MIT license). "QR Code" is a registered trademark of DENSO WAVE INCORPORATED.

# Recession Radar

A live yield curve game for Unit 4: Bonds. **Projector:** `/radar-host` · **iPads:** `/radar`

- Ten real Treasury curves (monthly averages from FRED: 3M, 1Y, 2Y, 5Y, 7Y, 10Y), in mystery order: Dec 2003, Feb 2007, Dec 1992, Jun 1999 (trap), Aug 2000, Jun 1998, Jun 1989, Aug 2019, Sep 2007 (trap), Jul 2023. Recession dates are NBER's.
- The rule: spread = 10-year minus 3-month. Below 0 = inverted, 0 to +0.99 = flat, +1.00 or more = normal.
- Each round groups pick the shape, a call (no recession, or a recession starting in 0 to 6, 7 to 12, or 13 to 24 months) and 1 to 3 chips. Scoring: right shape +1; right yes/no wins the chips, wrong loses them; exact timing band when a recession comes +1. Perfect read of all ten: 46.
- Levels: Rookie (A to C), Analyst (D to G), Senior (H to J). Senior rounds also show the same curve 12 months earlier (gray dashed line), so groups can read whether it is inverting or un-inverting.
- Traps: D (Jun 1999) looks healthy but the Fed was starting a string of hikes; I (Sep 2007) looks flat and calm but had un-inverted because the Fed was rushing to cut.
- Spot the Analyst (E, I and J; toggle in the lobby): each group writes a one-sentence case with its answer. The board shows every case plus one analyst line, unsigned, and groups vote on iPads for the real analyst. +1 for finding the analyst; +1 for every group that picks your sentence. The analyst lines are paraphrased composites of common forecasts at the time, not quotes from one person. Off automatically in "Play without iPads."
- After curve J: today's curve. Groups make an unscored forecast, then the final screen shows the class forecast, the what-if simulator, final standings and the full Radar record.

**Refresh "Today" before you play.** Open `radar-data.js`, find `TODAY`, and update the date, the six yields (3M, 1Y, 2Y, 5Y, 7Y, 10Y), the 30-year, the Fed's target range, and the facts list. Source: U.S. Treasury, Daily Treasury Par Yield Curve Rates (home.treasury.gov). Push to GitHub and Vercel redeploys. Last refreshed: October 21, 2026.
