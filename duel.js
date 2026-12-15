/* ======================================================================
   Final Exam Duels: Math Duel and Concept Duel (Finance & Investing Final Exam Review)
   Built like Sort It Out on the Accounting site. Everyone joins on their own iPad with
   their name. Round 1 pairs are random; after that winners play winners and
   losers play losers (Swiss pairing, no rematches when it can be avoided).
   Both students in a duel get the SAME questions in the SAME order.
     Math Duel:    type the number (fresh numbers every duel, the Vault's problem types minus exponents (35), Units 1, 2, 4, 5, 7).
     Concept Duel: pick the answer (no calculations).
   Scoring: +1 right, −1 wrong. A miss shows the right answer and how to get
   it, and the iPad stays on that screen until the reading time is up (then
   the student taps Got it). Higher score wins; a tie goes to fewer misses,
   then to whoever reached the score first. An odd student out duels The
   House, which scores the class median.
   The board only ever shows the TOP THIRD of the standings.
   Each page sets window.ROLE ("player" or "teacher") and window.DUEL_KIND
   ("math" or "concept").
   ====================================================================== */
(function () {
"use strict";
const L = window.L12, { $, esc } = L;
const KIND = window.DUEL_KIND === "math" ? "math" : "concept", MATH = KIND === "math";
const GAME = MATH ? "mathduel" : "conceptduel";
const NAME = MATH ? "Math <span>Duel</span>" : "Concept <span>Duel</span>", PLAIN = MATH ? "Math Duel" : "Concept Duel";
const PATH = MATH ? "/duel-math" : "/duel-concept";

/* ---------- how long a miss holds the screen ----------
   About 3 words a second (a careful read, not a skim) on top of a base, so a
   short fix holds ~8 seconds and a full worked problem holds up to 20. */
const words = s => String(s || "").trim().split(/\s+/).filter(Boolean).length;
const holdMs = text => MATH ? Math.min(20, Math.max(12, Math.round(8 + words(text) / 3))) * 1000 : Math.min(15, Math.max(8, Math.round(4 + words(text) / 3))) * 1000;

/* ---------- questions ---------- */
let V = null, CB = null, BYID = {};
const RULE = {}, UNITOF = {};
if (MATH) { V = window.VAULT; V.VAULTS.forEach(v => v.types.forEach(t => { BYID[t] = V.NAMES[t]; RULE[t] = v.formulas[t]; UNITOF[t] = v.unit })) }
else { CB = window.CONCEPT_BANK; CB.forEach(c => BYID[c.id] = c) }
const UNITS = MATH ? V.VAULTS.map(v => [v.unit, v.topic]) : [];
// Problem types left out of the Math Duel: anything with exponents (future value, fee drag)
const NO_DUEL = new Set(["fv", "fee"]);
const typesFor = units => MATH ? V.VAULTS.filter(v => !units || !units.length || units.includes(v.unit)).flatMap(v => v.types).filter(t => !NO_DUEL.has(t)) : [];
const QC = {};
function rngQ(seed, i) { return L.rng((L.hashStr(seed + ":" + i)) >>> 0) }
// the i-th question of a duel: identical on both iPads (same seed, same i)
function qAt(seed, i, skills) {
  const k = seed + ":" + i; if (QC[k]) return QC[k];
  let q;
  if (MATH) {
    const sk = typesFor(skills), n = sk.length, lap = Math.floor(i / n);
    const order = L.shuffle(L.rng((L.hashStr(seed + ":lap" + lap)) >>> 0), sk), id = order[i % n];
    q = V.make(id, V.rng(L.hashStr(seed + ":q" + i))); q.id = id;
  } else {
    const n = CB.length, lap = Math.floor(i / n), order = L.shuffle(L.rng((L.hashStr(seed + ":lap" + lap)) >>> 0), CB), c = order[i % n];
    q = { id: c.id, tag: c.tag, q: c.q, right: c.o[0], why: c.why, opts: L.shuffle(rngQ(seed, i), c.o) };
  }
  return QC[k] = q;
}

/* ---------- standings ---------- */
function table(st) {
  const T = {}; const add = pid => T[pid] || (T[pid] = { pid, w: 0, l: 0, d: 0, c: 0, opp: [], house: 0, played: 0 });
  Object.keys(st.results || {}).map(Number).sort((a, b) => a - b).forEach(rd => (st.results[rd] || []).forEach(x => {
    const A = add(x.a); A.c += x.sa; A.played++;
    if (x.b === "HOUSE") { A.house++; A.opp.push("HOUSE"); x.w === "a" ? A.w++ : x.w === "b" ? A.l++ : A.d++; return }
    const B = add(x.b); B.c += x.sb; B.played++; A.opp.push(x.b); B.opp.push(x.a);
    if (x.w === "a") { A.w++; B.l++ } else if (x.w === "b") { B.w++; A.l++ } else { A.d++; B.d++ }
  }));
  Object.values(T).forEach(t => t.pts = t.w + t.d / 2);
  Object.values(T).forEach(t => t.sos = t.opp.reduce((s, o) => s + (T[o] ? T[o].pts : 0), 0));
  return T;
}
const recOf = t => t ? `${t.w}-${t.l}${t.d ? "-" + t.d : ""}` : "0-0";
const fmtS = n => { const v = Number.isInteger(n) ? String(Math.abs(n)) : Math.abs(n).toFixed(1); return (n < 0 ? "−" : "") + v };

/* ============================== STUDENT iPAD ============================== */
let VIEW = "", DUEL = null, OPP = { pid: null, v: null, off: null }, CTX = null;
function show(key, html) { if (VIEW === key) return false; VIEW = key; L.app().innerHTML = html; return true }
function myMatch(st, pid) {
  const ps = st.pairs || [], i = ps.findIndex(p => p.a === pid || p.b === pid); if (i < 0) return null;
  const p = ps[i], me = p.a === pid ? "a" : "b", o = me === "a" ? "b" : "a";
  return { ...p, idx: i, me, o, opp: p[o], oppName: p[o] === "HOUSE" ? "The House" : p[o + "n"], oppRec: p[o] === "HOUSE" ? "" : p[o + "r"], myRec: p[me + "r"] };
}
function watchOpp(pid) {
  if (OPP.pid === pid) return; if (OPP.off) OPP.off(); OPP = { pid, v: null, off: null };
  if (!pid || pid === "HOUSE") return;
  L.net().then(N => { if (OPP.pid !== pid) return; OPP.off = N.on(`games/${CTX.me.code}/players/${pid}`, v => { OPP.v = v; if (DUEL) DUEL.paintOpp() }, 1500) });
}
function stopDuel() { if (DUEL) { clearInterval(DUEL.tick); clearInterval(DUEL.lk); DUEL = null } const cd = $("#cd"); if (cd) cd.remove() }
const howTo = MATH ? "Type the number. +1 for a right answer, −1 for a wrong one." : "Pick the answer. +1 for a right answer, −1 for a wrong one.";
function missCard(id) {
  if (MATH) return `<div class="card12" style="margin-top:8px;border-left:6px solid var(--red)"><b>Unit ${UNITOF[id]} · ${esc(BYID[id] || id)}</b><div>${esc(RULE[id] || "")}</div></div>`;
  const c = BYID[id]; if (!c) return "";
  return `<div class="card12" style="margin-top:8px;border-left:6px solid var(--red)"><b>${esc(c.q)}</b><div><b style="color:var(--red)">${esc(c.o[0])}.</b> ${esc(c.why)}</div></div>`;
}
/* ---------- personal review: the student's 10 most-missed, saved on this iPad for /duel-review ---------- */
function saveReview(st, ctx) {
  L.store.set("duelReview:" + KIND, { kind: KIND, name: ctx.me.name, code: ctx.me.code, t: Date.now(), miss: ctx.rec.miss || {}, att: ctx.rec.att || {}, classMiss: st.classMiss || [] });
}
const reviewBtn = () => `<div class="panel center"><h3 style="font-size:1.4em">Your 10 most missed</h3><p style="font-size:1.1em;margin:6px 0 12px">Practice the ${MATH ? "problems" : "questions"} you missed most in today's duels, on your own. It's saved on this iPad, so you can come back to it tonight.</p><a class="btn" href="/duel-review?kind=${KIND}" style="display:inline-block;text-decoration:none;font-size:1.25em">Practice my 10 most missed ▶</a></div>`;
function playerRender(st, ctx) {
  CTX = ctx; const pid = ctx.me.pid, out = (st.out || []).includes(pid);
  const m = ["match", "duel", "result"].includes(st.phase) ? myMatch(st, pid) : null;
  watchOpp(st.phase === "duel" && m ? m.opp : null);
  if (st.phase === "duel" && m && !out) return duelView(st, m, ctx);
  stopDuel();
  if (st.phase === "report" || st.phase === "end") saveReview(st, ctx);
  if (st.phase === "report") { const ms = Object.entries(ctx.rec.miss || {}).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => id).filter(id => BYID[id]);
    return show("report" + ms.length, `<div class="panel center"><h1 style="font-size:2.2em">Eyes on the board</h1><p style="font-size:1.2em">Your teacher is showing what the class missed most.</p></div>${reviewBtn()}${ms.length ? `<div class="panel"><h3 style="font-size:1.3em">${MATH ? "Your skills to review" : "Your questions to review"}</h3>${ms.map(missCard).join("")}</div>` : ""}`) }
  if (st.phase === "end") { const me = table(st)[pid]; return show("end", `<div class="panel center"><h1 style="font-size:2.4em">That's the last duel!</h1><p class="osw" style="font-size:2em;margin:12px 0">You went ${recOf(me)}</p><p style="font-size:1.2em">Total score: ${fmtS(me ? me.c : 0)}</p><p class="muted" style="font-size:1.1em">Eyes on the board for the top of the standings.</p></div>${reviewBtn()}`) }
  if (out) return show("out", `<div class="panel center"><h1 style="font-size:2em">Sitting out</h1><p style="font-size:1.15em">Your teacher has you sitting out for now.</p></div>`);
  if (st.phase === "lobby" || !m) return show("wait" + st.phase + (st.round || 0), `<div class="panel center"><h1 style="font-size:2.2em">You're in, ${esc(ctx.me.name)}!</h1><p style="font-size:1.2em">${st.phase === "lobby" ? "Waiting for your teacher to pair the first round." : "You'll be paired in the next round."}</p><p class="muted">One on one. Same questions for both of you. ${howTo} A miss shows you how to do it, and you can't move on until you've had time to read it.</p></div>`);
  if (st.phase === "match") { const house = m.opp === "HOUSE"; return show("match" + st.round + ":" + m.opp, `<div class="panel center"><div class="osw muted" style="font-size:1.2em;letter-spacing:.1em">ROUND ${st.round} OF ${st.rounds} &nbsp;·&nbsp; TABLE ${m.t}</div>
     <div class="vs"><div class="p" style="background:var(--red)"><b>You</b>${esc(m.myRec)}</div><div class="x">VS</div><div class="p" style="background:var(--ink)"><b>${esc(m.oppName)}</b>${house ? "Scores the class median" : esc(m.oppRec)}</div></div>
     <p style="font-size:1.2em">${house ? "Odd number this round, so you duel <b>The House</b>. Beat the median score of everyone else to win." : "Find your opponent and sit across from each other."}</p>
     <p class="muted">Same questions for both of you, ${L.mmss(st.secs)} on the clock. ${howTo} A miss locks your screen on the correct ${MATH ? "work" : "answer"} for a few seconds, so slow down and get it right.${MATH ? " Calculators out." : ""}</p></div>`) }
  if (st.phase === "result") {
    const R = ((st.results || {})[st.round] || [])[m.idx];
    if (!R) return show("resw" + st.round, `<div class="panel center"><h2>Time! Adding up the scores...</h2></div>`);
    const mine = m.me === "a" ? R.sa : R.sb, theirs = m.me === "a" ? R.sb : R.sa, won = R.w === m.me, draw = R.w === "d", me = table(st)[pid];
    return show("res" + st.round, `<div class="panel center"><div class="osw muted" style="font-size:1.2em;letter-spacing:.1em">ROUND ${st.round} RESULT</div>
     <div class="res ${won ? "w" : draw ? "d" : "l"}">${won ? "YOU WON" : draw ? "DRAW" : "YOU LOST"}</div>
     <div class="osw" style="font-size:2.4em">${fmtS(mine)} &nbsp;to&nbsp; ${fmtS(theirs)}</div>
     <p style="font-size:1.15em">vs ${esc(m.oppName)}${R.tb ? ` &nbsp;·&nbsp; tied score, ${won ? "you" : "they"} ${R.tb === "w" ? "missed fewer" : "got there first"}` : ""}</p>
     <p style="font-size:1.4em" class="osw">Your record: ${recOf(me)}</p>
     <p class="muted">${st.round < st.rounds ? "Next round: winners play winners, losers play losers." : "Watch the board."}</p></div>`);
  }
}
function duelView(st, m, ctx) {
  const key = `duel${st.round}:${st.startAt}`;
  if (DUEL && DUEL.key === key) { DUEL.endAt = st.endAt; return }
  stopDuel(); VIEW = key;
  const PK = `fd_${GAME}_${ctx.me.code}_${ctx.me.pid}_r${st.round}_${st.startAt}`;
  // s = net score, r = right, w = wrong, t = ms into the duel when the score last changed, i = question number
  const P = L.store.get(PK, { i: 0, s: 0, r: 0, w: 0, t: 0, lockUntil: 0, lockI: -1, typed: "" });
  const seed = ctx.me.code + ":" + GAME + ":" + st.round + ":" + st.startAt + ":" + (m.opp === "HOUSE" ? "h" + ctx.me.pid : m.idx);
  const D = DUEL = { key, endAt: st.endAt, startAt: st.startAt, secs: st.secs, q: null, done: false, lk: null };
  L.app().innerHTML = `<div class="sb"><div class="side me"><span class="nm">You<small>${esc(m.myRec)}</small></span><span class="sc" id="msc">${fmtS(P.s)}</span></div>
     <div class="clock" id="clk">${L.mmss(st.secs)}</div>
     <div class="side op"><span class="nm">${esc(m.oppName)}<small>${m.opp === "HOUSE" ? "class median" : esc(m.oppRec)}</small></span><span class="sc" id="osc">${m.opp === "HOUSE" ? "?" : "0"}</span></div></div>
   <div class="tbar"><i id="bar" style="width:100%"></i></div><div id="stage"></div>`;
  // every answer also counts toward the teacher's report: att = times answered, miss = times missed (by question, or by skill for math)
  const push = (fin, q, wrong) => {
    const patch = { ["d/" + st.round]: { s: P.s, r: P.r, w: P.w, t: P.t, i: P.i, at: st.startAt, done: fin ? 1 : 0 } };
    if (q) {
      const att = ctx.rec.att || (ctx.rec.att = {}), ms = ctx.rec.miss || (ctx.rec.miss = {});
      att[q.id] = (att[q.id] || 0) + 1; patch["att/" + q.id] = att[q.id];
      if (wrong) { ms[q.id] = (ms[q.id] || 0) + 1; patch["miss/" + q.id] = ms[q.id] }
    }
    ctx.save(patch);
  };
  const save = () => L.store.set(PK, P);
  const bump = el => { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump") };
  const paintMe = () => { const el = $("#msc"); if (el) { el.textContent = fmtS(P.s); bump(el) } };
  D.paintOpp = () => { const el = $("#osc"); if (!el || m.opp === "HOUSE") return; const d = OPP.v && OPP.v.d && OPP.v.d[st.round]; if (d && d.at === st.startAt) { const v = fmtS(d.s || 0); if (el.textContent !== v) { el.textContent = v; bump(el) } } };
  D.paintOpp();
  const live = () => !D.done && L.SNOW() >= D.startAt && L.SNOW() < D.endAt;
  function next() { D.q = qAt(seed, P.i, st.skills); draw() }
  function draw() {
    const q = D.q, stage = $("#stage"); if (!stage) return;
    if (MATH) {
      stage.innerHTML = `<div class="card12" style="margin-top:6px"><div class="row" style="justify-content:space-between"><div class="kick">Unit ${UNITOF[q.id]} · ${esc(q.name)}</div><span class="muted">#${P.i + 1}</span></div>
        <div style="font-size:1.3em;margin:6px 0 10px">${esc(q.story)}</div>
        <div class="bigq" style="font-size:1.45em;margin-top:10px">${esc(q.q)}</div>
        <div class="mans">${q.pre ? `<span class="u">${esc(q.pre)}</span>` : ""}<input id="ans" inputmode="decimal" autocomplete="off" aria-label="${esc(q.q)}">${q.suf ? `<span class="u sf">${esc(q.suf)}</span>` : ""}<button class="btn" id="sub">Lock in</button></div>
        <div id="err" style="color:var(--red);font-weight:700;min-height:1.4em"></div></div>`;
      const inp = $("#ans"); inp.focus();
      inp.onkeydown = e => { if (e.key === "Enter") $("#sub").click() };
      $("#sub").onclick = () => { const raw = inp.value.trim(), ok = V.check(q, raw); if (!raw || ok === null) { $("#err").textContent = "Type a number first."; return } answer(ok, raw) };
    } else {
      stage.innerHTML = `<div class="card12" style="margin-top:6px"><div class="row" style="justify-content:space-between"><div class="kick">${esc(q.tag)}</div><span class="muted">#${P.i + 1}</span></div>
        <div class="bigq" style="margin:12px 0 6px;min-height:2.3em;font-size:1.45em">${esc(q.q)}</div>
        <div class="copts">${q.opts.map((o, k) => `<button data-k="${k}"><span class="lt">${"ABCD"[k]}</span>${esc(o)}</button>`).join("")}</div></div>`;
      stage.querySelectorAll("[data-k]").forEach(b => b.onclick = () => answer(q.opts[+b.dataset.k] === q.right, q.opts[+b.dataset.k]));
    }
  }
  function answer(ok, mine) {
    if (!live() || Date.now() < P.lockUntil) return;
    const q = D.q;
    if (ok) {
      P.s++; P.r++; P.t = Math.max(0, L.SNOW() - D.startAt); P.i++; save(); push(false, q, false); paintMe();
      const f = document.createElement("div"); f.className = "flash ok"; document.body.appendChild(f); setTimeout(() => f.remove(), 600);
      L.beep(880, .1); next(); return;
    }
    P.s--; P.w++; P.t = Math.max(0, L.SNOW() - D.startAt); P.typed = String(mine || "");
    const ms = holdMs(MATH ? q.steps.join(" ") + " " + RULE[q.id] : q.right + " " + q.why);
    P.lockUntil = Date.now() + ms; P.lockI = P.i; save(); push(false, q, true); paintMe(); L.beep(220, .25);
    missView(ms);
  }
  // the miss screen: right answer + how to get it; "Got it" unlocks only when the reading time is up
  function missView(total) {
    const q = D.q, stage = $("#stage"); if (!stage) return;
    stage.innerHTML = MATH
      ? `<div class="fb no" style="margin-top:6px"><div class="row" style="justify-content:space-between"><h3>Not quite &nbsp;<span class="pen">−1</span></h3><span class="muted">#${P.i + 1}</span></div>
          <div style="font-size:1.05em">${esc(q.story)}</div><div style="font-size:1.05em;margin-top:6px"><b>${esc(q.q)}</b></div>
          ${P.typed ? `<div class="muted" style="margin-top:6px">You typed ${esc(P.typed)}</div>` : ""}
          <div class="ans">${esc(V.show(q))}</div>
          <div class="fm"><div class="kick" style="color:var(--red)">How to do it</div><ol class="steps">${q.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
          ${RULE[q.id] && !q.steps.some(x => x.replace(/\s/g, "") === RULE[q.id].replace(/\s/g, "")) ? `<div class="wk"><b>Remember:</b> ${esc(RULE[q.id])}</div>` : ""}
          <div class="lock"><i id="lk" style="width:100%"></i></div><div class="gotit"><button class="btn" id="got" disabled>Read it first…</button></div></div>`
      : `<div class="fb no" style="margin-top:6px"><div class="row" style="justify-content:space-between"><h3>Not quite &nbsp;<span class="pen">−1</span></h3><span class="muted">#${P.i + 1}</span></div>
          <div style="font-size:1.15em">${esc(q.q)}</div>
          ${P.typed ? `<div class="muted" style="margin-top:6px">You picked: ${esc(P.typed)}</div>` : ""}
          <div class="ans">${esc(q.right)}</div>
          <div class="fm"><div class="kick" style="color:var(--red)">Why</div>${esc(q.why)}</div>
          <div class="lock"><i id="lk" style="width:100%"></i></div><div class="gotit"><button class="btn" id="got" disabled>Read it first…</button></div></div>`;
    const got = $("#got");
    got.onclick = () => { if (Date.now() < P.lockUntil || D.done) return; P.i++; P.lockUntil = 0; P.lockI = -1; P.typed = ""; save(); next() };
    clearInterval(D.lk);
    D.lk = setInterval(() => {
      const el = $("#lk"); if (!el || DUEL !== D) { clearInterval(D.lk); return }
      const left = P.lockUntil - Date.now(); el.style.width = Math.max(0, left / total * 100) + "%";
      if (left > 0) { got.textContent = `Read it first… ${Math.ceil(left / 1000)}`; return }
      clearInterval(D.lk); got.disabled = false; got.textContent = "Got it, next ▶";
    }, 100);
  }
  function finish() {
    if (D.done) return; D.done = true; clearInterval(D.lk); push(true); L.beep(520, .25); setTimeout(() => L.beep(392, .4), 260);
    const stage = $("#stage"); if (stage) stage.innerHTML = `<div class="panel center"><div class="res">TIME!</div><p class="osw" style="font-size:1.6em">Score: ${fmtS(P.s)}</p><p style="font-size:1.15em">${P.r} right, ${P.w} wrong</p><p class="muted">Waiting for your teacher to post the results...</p></div>`;
  }
  let lastCd = null;
  D.tick = setInterval(() => {
    const now = L.SNOW();
    if (now < D.startAt) {
      const n = Math.ceil((D.startAt - now) / 1000); let cd = $("#cd"); if (!cd) { cd = document.createElement("div"); cd.id = "cd"; cd.className = "cd"; document.body.appendChild(cd) }
      if (n !== lastCd) { lastCd = n; cd.innerHTML = `<div><div class="s">ROUND ${st.round} · YOU VS ${esc(m.oppName.toUpperCase())}</div><div class="n">${n > 3 ? "…" : n}</div><div class="s">GET READY</div></div>`; if (n <= 3) L.beep(660, .12) }
      return;
    }
    const cd = $("#cd"); if (cd) { cd.remove(); L.beep(990, .25) }
    if (!D.q && !D.done && now < D.endAt) { D.q = qAt(seed, P.i, st.skills); if (P.lockI === P.i && Date.now() < P.lockUntil + 60000 && P.lockUntil) missView(Math.max(1, P.lockUntil - Date.now())); else { if (P.lockI === P.i) { P.i++; P.lockI = -1; P.lockUntil = 0; save() } next() } }
    const left = (D.endAt - now) / 1000, clk = $("#clk");
    if (clk) { clk.textContent = L.mmss(Math.max(0, left)); clk.classList.toggle("low", left <= 10) }
    const bar = $("#bar"); if (bar) bar.style.width = Math.max(0, Math.min(100, left / D.secs * 100)) + "%";
    if (now >= D.endAt) finish();
  }, 100);
}

/* ============================== TEACHER ============================== */
let HTICK = null, FINAL = false;
const H = L.H;
const nameOf = pid => pid === "HOUSE" ? "The House" : (H.recs[pid] && H.recs[pid].name) || "?";
function allRows() {
  const st = H.state, T = table(st);
  L.active().forEach(p => { if (!T[p.pid]) T[p.pid] = { pid: p.pid, w: 0, l: 0, d: 0, c: 0, opp: [], pts: 0, sos: 0 } });
  const list = Object.values(T).filter(t => H.recs[t.pid]).sort((a, b) => b.pts - a.pts || b.c - a.c || b.sos - a.sos || nameOf(a.pid).localeCompare(nameOf(b.pid)));
  return L.rankRows(list.map(t => ({ pid: t.pid, name: nameOf(t.pid), line: recOf(t), sub: `score ${fmtS(t.c)} · strength of schedule ${t.sos}`, t })), r => r.t.pts + "|" + r.t.c + "|" + r.t.sos);
}
// only the top third of the class is ever shown on the board (ties at the cut stay in)
const cutOf = n => Math.max(1, Math.ceil(n / 3));
function rows() { const all = allRows(), cut = cutOf(all.length); return all.filter(r => r.rank <= cut) }
function leaders() { const r = rows(); return r.length ? r.map(r => `<div class="lead"><span class="r">${r.rank}</span><span class="n">${esc(r.name)}</span><span class="rec">${r.line}</span><span class="c">${fmtS(r.t.c)}</span></div>`).join("") : `<p class="muted">No duels yet.</p>` }
const topHead = () => `Top third <span class="muted" style="font-size:.6em">(${cutOf(allRows().length)} of ${allRows().length})</span>`;
function standings() { L.standingsView(); const h = L.app().querySelector("h1"); if (h) h.innerHTML = topHead() }
function downloadAll() {
  const all = allRows();
  const csv = [["Rank", "Name", "Record", "Total score", "Strength of schedule"], ...all.map(r => [r.rank, r.name, r.line, r.t.c, r.t.sos])].map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `${GAME}-all-records-${H.code}.csv`; a.click();
}
/* ---------- students who stay at one table (same list as Ratio Duel and Sort It Out, saved on this computer) ---------- */
const PINKEY = "rdPins", getPins = () => L.store.get(PINKEY, [{ name: "Bryce", t: 10 }]);
const pinMatches = (pin, name) => { const a = L.normName(pin), b = L.normName(name); return !!a && (b === a || b.startsWith(a + " ")) };
function pinnedPids() { const out = {}; getPins().forEach(pin => L.active().forEach(p => { if (pinMatches(pin.name, p.name) && !(p.pid in out)) out[p.pid] = pin.t })); return out }
function applyPins(pairs) {
  Object.entries(pinnedPids()).forEach(([pid, t]) => {
    const me = pairs.find(p => p.a === pid || p.b === pid); if (!me || me.t === t) return;
    const other = pairs.find(p => p.t === t); if (other) other.t = me.t; me.t = t });
}
function pinsPanel() {
  const pins = getPins(), ps = L.active();
  return `<div class="panel"><h3 style="font-size:1.3em">Stays at one table</h3>
    <p class="muted" style="font-size:.9em;margin:4px 0 10px">Win or lose, this student keeps their table every round. Their opponent walks to them. Saved on this computer (shared with Ratio Duel and Sort It Out).</p>
    ${pins.map((pin, i) => { const hit = ps.find(p => pinMatches(pin.name, p.name)); return `<div class="lead"><span class="n"><b>${esc(pin.name)}</b> at Table ${pin.t} <span class="muted" style="font-size:.85em">${hit ? "· joined as " + esc(hit.name) : "· not joined yet"}</span></span><button class="btn sec" data-unpin="${i}" style="padding:4px 12px;font-size:.85em">Remove</button></div>` }).join("")}
    <div class="row" style="margin-top:10px"><input id="pinN" placeholder="First name" style="flex:1;min-width:120px;padding:9px 10px;border:2px solid var(--ln);border-radius:9px;font-size:1em"><span>Table</span><input id="pinT" inputmode="numeric" value="10" style="width:70px;padding:9px 10px;border:2px solid var(--ln);border-radius:9px;font-size:1em;text-align:center"><button class="btn sec" id="pinAdd" style="padding:9px 16px">Add</button></div></div>`
}
function wirePins() {
  const redraw = () => hostRender(true);
  L.app().querySelectorAll("[data-unpin]").forEach(b => b.onclick = () => { const p = getPins(); p.splice(+b.dataset.unpin, 1); L.store.set(PINKEY, p); redraw() });
  const add = $("#pinAdd"); if (add) add.onclick = () => { const n = $("#pinN").value.trim(), t = parseInt($("#pinT").value, 10); if (!n || !(t > 0)) return;
    const p = getPins().filter(x => L.normName(x.name) !== L.normName(n) && x.t !== t); p.push({ name: n, t }); L.store.set(PINKEY, p); redraw() };
}
function pairRound(round) {
  const ids = L.active().map(p => p.pid); if (ids.length < 2) { alert("You need at least 2 students."); return }
  const T = table(H.state), R = L.rng(Date.now() % 2147483647);
  let list;
  if (round === 1) list = L.shuffle(R, ids);
  else { const tie = {}; ids.forEach(id => tie[id] = R()); list = ids.slice().sort((a, b) => ((T[b] ? T[b].pts : 0) - (T[a] ? T[a].pts : 0)) || ((T[b] ? T[b].c : 0) - (T[a] ? T[a].c : 0)) || tie[a] - tie[b]) }
  let bye = null;
  if (list.length % 2) { for (let i = list.length - 1; i >= 0; i--) { if (!T[list[i]] || !T[list[i]].house) { bye = list[i]; break } } if (!bye) bye = list[list.length - 1]; list = list.filter(x => x !== bye) }
  const faced = (a, b) => T[a] && T[a].opp.includes(b);
  const used = new Set(), pairs = [];
  list.forEach((a, i) => {
    if (used.has(a)) return; used.add(a);
    let j = list.findIndex((b, k) => k > i && !used.has(b) && !faced(a, b));
    if (j < 0) j = list.findIndex((b, k) => k > i && !used.has(b));
    if (j < 0) { bye = bye || a; return }
    used.add(list[j]); pairs.push({ a, b: list[j] });
  });
  if (bye) pairs.push({ a: bye, b: "HOUSE" });
  pairs.forEach((p, k) => { p.t = k + 1; p.an = nameOf(p.a); p.ar = recOf(T[p.a]); if (p.b !== "HOUSE") { p.bn = nameOf(p.b); p.br = recOf(T[p.b]) } });
  applyPins(pairs);
  L.setState({ phase: "match", round, pairs, startAt: 0, endAt: 0 });
}
// the table board: names and scores only. Records are never shown here (only the top third appears in the standings).
function matchCards(st, mode) {
  const res = (st.results || {})[st.round] || [];
  const cards = st.pairs.slice().map((p, i) => ({ p, i })).sort((x, y) => x.p.t - y.p.t).map(({ p, i }) => {
    const R = res[i], house = p.b === "HOUSE"; let sa = "", sb = "", ca = "", cb = "", tie = "";
    if (mode === "live") { const d = pid => { const x = H.recs[pid] && H.recs[pid].d && H.recs[pid].d[st.round]; return x && x.at === st.startAt ? x.s || 0 : 0 }; sa = fmtS(d(p.a)); sb = house ? "?" : fmtS(d(p.b)) }
    if (mode === "done" && R) { sa = fmtS(R.sa); sb = fmtS(R.sb); ca = R.w === "a" ? "win" : R.w === "b" ? "lose" : ""; cb = R.w === "b" ? "win" : R.w === "a" ? "lose" : ""; if (R.tb) tie = `<span class="tie">Tied: ${esc(R.w === "a" ? p.an : p.bn)} ${R.tb === "w" ? "missed fewer" : "got there first"}</span>`; else if (R.w === "d") tie = `<span class="tie">Draw</span>` }
    return `<div class="mt ${house ? "house" : ""}"><span class="tn">TABLE<br>${p.t}</span><span class="pn ${ca}">${esc(p.an)}</span><span class="ps">${sa}</span><span class="pn ${cb}">${house ? "The House <small>median</small>" : esc(p.bn)}</span><span class="ps">${sb}</span>${tie}</div>`;
  });
  return cards.length ? `<div class="mgrid">${cards.join("")}</div>` : "";
}
function lateList() { const inP = new Set(); (H.state.pairs || []).forEach(p => { inP.add(p.a); inP.add(p.b) }); return L.active().filter(p => !inP.has(p.pid)) }
function hostRender(fresh) {
  const st = H.state;
  if (H.view === "finale" || H.view === "standings") { if (!fresh) return }
  if (st.phase === "end") { clearInterval(HTICK); if (fresh) { L.finale(`${PLAIN} · Top third`, () => L.setState({ phase: "report" }), "Most missed"); const h = L.app().querySelector(".fhead h2"); if (h) h.textContent = "Top of the standings"; const cr = $("#cr"); if (cr) { const o = cr.onclick; cr.textContent = "Top third"; cr.onclick = () => { o(); const t = L.app().querySelector("h1"); if (t) t.innerHTML = topHead() } } } return }
  if (st.phase === "report") { clearInterval(HTICK); if (fresh || !$("#rpt")) return hostReport(); return }
  L.stopFireworks(); H.view = "";
  if (st.phase === "duel" && !fresh && $("#board")) { $("#board").innerHTML = matchCards(st, "live"); return }
  if (!fresh && st.phase !== "lobby" && st.phase !== "match") return;
  clearInterval(HTICK);
  if (st.phase === "lobby") return L.lobby({ how: `Everyone joins on their <b>own iPad</b> with just their name. ${st.rounds} rounds, ${L.mmss(st.secs)} a duel. +1 right, −1 wrong, and a miss locks the iPad on the correct ${MATH ? "work" : "answer"} for a few seconds. Round 1 is random; after that winners play winners.`, startLabel: "Pair Round 1", min: 2, unit: "student", units: "students", onStart: () => pairRound(1), extra: pinsPanel, wire: wirePins });
  if (st.phase === "match") return hostMatch();
  if (st.phase === "duel") return hostDuel();
  if (st.phase === "result") return hostResult();
}
function hostMatch() {
  const st = H.state, late = lateList(); L.head(`Round ${st.round} of ${st.rounds}`);
  L.app().innerHTML = `<div class="panel"><div class="row" style="justify-content:space-between"><div class="hnow"><small>ROUND ${st.round} OF ${st.rounds}</small>Find your opponent. Sit across from each other.</div>
     <div class="row"><button class="btn" id="go">Start the duel (${L.mmss(st.secs)}) ▶</button></div></div>
     ${st.round === 1 ? `<p style="font-size:1.1em;margin:8px 0 0">Round 1 is random. After this, winners play winners and losers play losers. +1 right, −1 wrong.</p>` : ""}
     ${late.length ? `<p style="font-size:1.05em;margin:8px 0 0"><b style="color:var(--red)">Not paired yet:</b> ${late.map(p => esc(p.name)).join(", ")}. <button class="btn sec" id="rp">Re-pair to include them</button></p>` : ""}</div>
   <div class="panel">${matchCards(st, "")}</div>
   <div class="row" style="justify-content:space-between"><button class="btn sec" id="rp2">Re-pair this round</button><button class="btn sec" id="qrb">Join QR</button><button class="btn sec" id="stand">Top third</button><button class="btn sec" id="end">End game now</button></div>`;
  $("#go").onclick = () => { const s = L.SNOW() + 5000; FINAL = false; L.setState({ phase: "duel", startAt: s, endAt: s + st.secs * 1000 }) };
  const rp = () => pairRound(st.round); if ($("#rp")) $("#rp").onclick = rp; $("#rp2").onclick = () => { if (confirm("Make new pairings for this round?")) rp() };
  $("#qrb").onclick = L.showJoinQR; $("#stand").onclick = standings; $("#end").onclick = () => L.endNow();
}
function hostDuel() {
  const st = H.state; L.head(`Round ${st.round} of ${st.rounds}`);
  L.app().innerHTML = `<div class="hostgrid"><div class="panel"><div class="hnow"><small>ROUND ${st.round} OF ${st.rounds} · DUEL</small><span id="msg">Get ready...</span></div><div class="htimer" id="tm"></div>
     <div class="row" style="justify-content:center;margin-top:10px"><button class="btn sec" id="stop">End this duel now</button><button class="btn sec" id="end">End game now</button></div></div>
    <div class="panel"><h3 style="font-size:1.4em">${topHead()}</h3><div style="margin-top:6px">${leaders()}</div></div></div>
    <div class="panel" id="board">${matchCards(st, "live")}</div>`;
  $("#stop").onclick = () => { if (confirm("End this duel now? Scores so far count.")) L.setState({ endAt: Math.min(st.endAt, L.SNOW()) }) };
  $("#end").onclick = () => { if (confirm("End the game now? This duel won't count. The final reveal uses the finished rounds.")) L.setState({ phase: "end" }) };
  let beeped = 0;
  const paint = () => {
    if (H.state.phase !== "duel") { clearInterval(HTICK); return } const now = L.SNOW(), s = H.state, el = $("#tm"); if (!el) return;
    if (now < s.startAt) { el.textContent = Math.ceil((s.startAt - now) / 1000); $("#msg").textContent = "Get ready..."; return }
    const left = (s.endAt - now) / 1000; el.textContent = L.mmss(left); el.classList.toggle("low", left <= 10); $("#msg").textContent = left > 0 ? "Duel on! +1 right, −1 wrong." : "Time! Adding up the scores...";
    if (left <= 0 && !beeped) { beeped = 1; L.beep(880, .3); setTimeout(() => L.beep(660, .4), 320) }
    if (now > s.endAt + 3500) finalizeRound();
  };
  paint(); HTICK = setInterval(paint, 250);
}
async function finalizeRound() {
  if (FINAL) return; FINAL = true; clearInterval(HTICK);
  try { H.recs = (await H.N.get(`games/${H.code}/players`)) || H.recs } catch (e) { }
  const st = H.state, rd = st.round;
  const sc = pid => { const d = H.recs[pid] && H.recs[pid].d && H.recs[pid].d[rd]; return d && d.at === st.startAt ? { s: d.s || 0, w: d.w || 0, t: d.t || 0 } : { s: 0, w: 0, t: 0 } };
  const real = []; st.pairs.forEach(p => { if (p.b !== "HOUSE") real.push(sc(p.a).s, sc(p.b).s) });
  real.sort((a, b) => a - b); const med = real.length ? (real.length % 2 ? real[(real.length - 1) / 2] : (real[real.length / 2 - 1] + real[real.length / 2]) / 2) : 0;
  const res = st.pairs.map(p => {
    const A = sc(p.a);
    if (p.b === "HOUSE") return { a: p.a, b: "HOUSE", sa: A.s, sb: med, w: A.s > med ? "a" : A.s < med ? "b" : "d" };
    const B = sc(p.b); let w = A.s > B.s ? "a" : B.s > A.s ? "b" : "d", tb = false;
    // tied score: fewer misses wins; still tied, whoever reached the score first
    if (w === "d" && A.w !== B.w) { w = A.w < B.w ? "a" : "b"; tb = "w" }
    else if (w === "d" && (A.t || B.t) && A.t !== B.t) { w = A.t < B.t ? "a" : "b"; tb = "t" }
    return { a: p.a, b: p.b, sa: A.s, sb: B.s, w, tb };
  });
  await L.setState({ phase: "result", results: { ...(st.results || {}), [rd]: res } });
}
function hostResult() {
  const st = H.state, last = st.round >= st.rounds; L.head(`Round ${st.round} of ${st.rounds}`);
  const T = table(st), und = Object.values(T).filter(t => t.l === 0 && t.d === 0 && t.w === st.round && H.recs[t.pid]).map(t => nameOf(t.pid));
  L.app().innerHTML = `<div class="hostgrid"><div><div class="panel"><div class="row" style="justify-content:space-between"><div class="hnow"><small>ROUND ${st.round} OF ${st.rounds} · RESULTS</small>${last ? "That was the last round!" : "Winners play winners next."}</div>
       <div class="row">${last ? `<button class="btn sec" id="more">Play one more round</button><button class="btn" id="fin">Most missed ▶</button>` : `<button class="btn" id="nx">Pair Round ${st.round + 1} ▶</button>`}</div></div>
       ${und.length && st.round > 1 ? `<div class="undef">⭐ <b>Still undefeated (${st.round}-0):</b> ${und.map(esc).join(", ")}</div>` : ""}</div>
     <div class="panel">${matchCards(st, "done")}</div></div>
    <div><div class="panel"><h3 style="font-size:1.4em">${topHead()}</h3><div style="margin-top:6px">${leaders()}</div><p class="muted" style="font-size:.8em;margin-top:8px">Ranked by record, then total score, then strength of schedule. Only the top third is shown.</p></div>
     <div class="row"><button class="btn sec" id="stand">Top third</button><button class="btn sec" id="qrb">Join QR</button><button class="btn sec" id="all" title="Every student's record, for your gradebook. Downloads a file; nothing shows on the board.">Download all records</button>${last ? "" : `<button class="btn sec" id="end">End game now</button>`}</div></div></div>`;
  if ($("#nx")) $("#nx").onclick = () => pairRound(st.round + 1);
  if ($("#more")) $("#more").onclick = () => { H.state.rounds = st.round + 1; pairRound(st.round + 1) };
  if ($("#fin")) $("#fin").onclick = () => L.setState({ phase: "report", classMiss: classTop(10) });
  if ($("#end")) $("#end").onclick = () => L.endNow();
  $("#stand").onclick = standings; $("#qrb").onclick = L.showJoinQR; $("#all").onclick = downloadAll;
}

/* ---------- most-missed report (every student, every round) ---------- */
// the class's most-missed ids (questions, or skills for math), most missed first
function classTop(n) { return stats().filter(x => x.att > 0 && x.miss > 0).sort((a, b) => b.miss / b.att - a.miss / a.att || b.miss - a.miss).slice(0, n).map(x => x.id) }
function stats() {
  const S = {}; Object.keys(BYID).forEach(id => S[id] = { id, att: 0, miss: 0, who: 0 });
  Object.values(H.recs || {}).forEach(r => { if (!r || !r.pid) return; Object.entries(r.att || {}).forEach(([id, n]) => { if (S[id]) S[id].att += n }); Object.entries(r.miss || {}).forEach(([id, n]) => { if (S[id] && n) { S[id].miss += n; S[id].who++ } }) });
  return Object.values(S);
}
const pctColor = p => p >= 85 ? "var(--ok)" : p >= 70 ? "var(--gold)" : "var(--red)";
function hostReport() {
  const all = stats(), seen = all.filter(x => x.att > 0);
  const tot = seen.reduce((a, x) => a + x.att, 0), wrong = seen.reduce((a, x) => a + x.miss, 0);
  let left, right, groups;
  if (MATH) {
    const sk = seen.map(x => ({ ...x, pct: Math.round((x.att - x.miss) / x.att * 100) })).sort((a, b) => a.pct - b.pct || b.att - a.att).slice(0, 10);
    left = sk.map((x, i) => `<div class="card12" style="margin-top:10px;border-left:8px solid ${pctColor(x.pct)};display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center">
        <div class="osw" style="font-size:2em;color:var(--red)">${i + 1}</div>
        <div><div class="muted" style="font-size:.85em;font-weight:700">Unit ${UNITOF[x.id]}</div><div class="osw" style="font-size:1.35em">${esc(BYID[x.id])}</div><div style="font-size:1.05em;margin-top:3px">${esc(RULE[x.id] || "")}</div></div>
        <div class="center"><div class="osw" style="font-size:2em">${x.pct}%</div><div class="muted" style="font-size:.85em">right<br>missed ${x.miss} of ${x.att}</div></div></div>`).join("") || `<p style="font-size:1.3em">No answers yet.</p>`;
    const weak = sk.filter(x => x.att >= 3)[0];
    right = weak ? `<div class="undef" style="margin-top:14px">Reteach first: <b>${esc(BYID[weak.id])}</b> (${weak.pct}% right)</div>` : "";
    groups = "";
  } else {
    const top = seen.filter(x => x.miss > 0).sort((a, b) => b.miss - a.miss || b.miss / b.att - a.miss / a.att).slice(0, 8);
    left = top.map((x, i) => { const c = BYID[x.id]; return `<div class="card12" style="margin-top:10px;border-left:8px solid var(--red);display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center">
        <div class="osw" style="font-size:2em;color:var(--red)">${i + 1}</div>
        <div><div class="muted" style="font-size:.85em;font-weight:700">${esc(c.tag)}</div><div class="osw" style="font-size:1.3em">${esc(c.q)}</div><div style="font-size:1.08em;margin-top:3px"><b style="color:var(--red)">${esc(c.o[0])}.</b> ${esc(c.why)}</div></div>
        <div class="center"><div class="osw" style="font-size:2em">${Math.round(x.miss / x.att * 100)}%</div><div class="muted" style="font-size:.85em">missed ${x.miss} of ${x.att}<br>${x.who} student${x.who === 1 ? "" : "s"}</div></div></div>` }).join("") || `<p style="font-size:1.3em">Nobody missed a question. Impressive.</p>`;
    const tags = [...new Set(CB.map(c => c.tag))];
    const g = tags.map(t => { const xs = seen.filter(x => BYID[x.id].tag === t), at = xs.reduce((a, x) => a + x.att, 0), m = xs.reduce((a, x) => a + x.miss, 0); return { name: t, at, pct: at ? Math.round((at - m) / at * 100) : null } }).filter(g => g.at);
    groups = `<div class="panel"><h3 style="font-size:1.5em">Right answers by unit</h3>${g.map(g => `<div style="margin-top:10px"><div class="row" style="justify-content:space-between"><b style="font-size:1.05em">${g.name}</b><span class="osw" style="font-size:1.2em">${g.pct}%</span></div><div class="prog" style="height:14px"><i style="width:${g.pct}%;background:${pctColor(g.pct)}"></i></div><div class="muted" style="font-size:.8em">${g.at} answered</div></div>`).join("")}`;
    const weak = g.filter(x => x.at >= 3).sort((a, b) => a.pct - b.pct)[0];
    right = weak ? `<div class="undef" style="margin-top:14px">Reteach first: <b>${weak.name}</b> (${weak.pct}% right)</div>` : "";
    groups += right + `</div>`; right = "";
  }
  L.head("Most missed");
  L.app().innerHTML = `<div id="rpt" class="hostgrid" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);align-items:start">
    <div class="panel"><div class="kick">Before the awards</div><h1 style="font-size:2.4em">${MATH ? "Skills, weakest first (top 10)" : "The most-missed questions"}</h1>
     <p style="font-size:1.15em;margin:4px 0 10px">Across every duel: <b>${tot.toLocaleString()}</b> ${MATH ? "problems" : "questions"} answered, <b>${tot ? Math.round((tot - wrong) / tot * 100) : 0}%</b> right.</p>${left}</div>
    <div>${groups}${right ? `<div class="panel">${right}</div>` : ""}
     <div class="acts"><button class="btn" id="aw" style="flex:1;font-size:1.3em">On to the awards ▶</button></div>
     <div class="acts"><button class="btn sec" id="ws" style="flex:1;font-size:1.15em">🖨 Class worksheet: our ${Math.min(10, classTop(10).length)} most missed</button></div>
     <div class="row"><button class="btn sec" id="csv2">Download ${MATH ? "skill" : "question"} report</button><button class="btn sec" id="all">Download all records</button><button class="btn sec" id="bk">Back to results</button></div></div></div>`;
  $("#aw").onclick = () => L.setState({ phase: "end" });
  $("#ws").onclick = () => { const ids = classTop(10); if (!ids.length) return alert("Nobody has missed anything yet."); window.open(`/teacher/duel-worksheet?kind=${KIND}&code=${H.code}&ids=${ids.join(",")}`, "_blank") };
  if (!(H.state.classMiss || []).length && classTop(10).length) L.setState({ classMiss: classTop(10) });
  $("#bk").onclick = () => L.setState({ phase: "result" });
  $("#all").onclick = downloadAll;
  $("#csv2").onclick = () => {
    const head = MATH ? ["Unit", "Skill", "Times answered", "Times missed", "Percent missed", "Students who missed it"] : ["Unit", "Question", "Correct answer", "Times answered", "Times missed", "Percent missed", "Students who missed it"];
    const rowsC = [head, ...seen.sort((a, b) => b.miss - a.miss).map(x => MATH ? ["Unit " + UNITOF[x.id], BYID[x.id], x.att, x.miss, Math.round(x.miss / x.att * 100) + "%", x.who] : [BYID[x.id].tag, BYID[x.id].q, BYID[x.id].o[0], x.att, x.miss, Math.round(x.miss / x.att * 100) + "%", x.who])];
    const csv = rowsC.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `${GAME}-report-${H.code}.csv`; a.click();
  };
}

/* ---------- setup ---------- */
const SECS = MATH ? [120, 180, 240] : [60, 90, 120];
const SKEY = GAME + "SetFI";
let SET = { rounds: 5, secs: MATH ? 180 : 90, skills: MATH ? UNITS.map(u => u[0]) : [], ...L.store.get(SKEY, {}) };
if (!SECS.includes(SET.secs)) SET.secs = SECS[1];
const blurb = MATH
  ? `<p style="font-size:1.1em"><b>Math Duel</b>. Everyone joins on their own iPad with their name. Round 1 pairs are random; after that <b>winners play winners and losers play losers</b>. Both students in a duel get the <b>same problems in the same order</b>: the calculations from the Final Exam Review Guide (P/E, yields, Rule of 72, EPS, IPO value, bond ratios and fair yield, futures, options, swaps, CDS, trailing stops and more), with fresh numbers every duel. Students <b>type the number</b>. Calculators out.</p>
     <p style="font-size:1.1em"><b>+1 right, −1 wrong.</b> A miss shows the answer and the worked steps, and the iPad <b>won't move on for 12 to 20 seconds</b> (longer work holds longer), then the student taps <b>Got it</b>. Higher score wins; a tie goes to fewer misses. The board only shows the <b>top third</b> of the standings.</p>`
  : `<p style="font-size:1.1em"><b>Concept Duel</b>. Everyone joins on their own iPad with their name. Round 1 pairs are random; after that <b>winners play winners and losers play losers</b>. Both students in a duel get the <b>same questions in the same order</b>: ${CB.length} concept questions from the Final Exam Review Guide (Units 1, 2, 4, 5 and 7). No calculations.</p>
     <p style="font-size:1.1em"><b>+1 right, −1 wrong.</b> A miss shows the right answer and why, and the iPad <b>won't move on for 8 to 15 seconds</b> (longer explanations hold longer), then the student taps <b>Got it</b>. Higher score wins; a tie goes to fewer misses. The board only shows the <b>top third</b> of the standings.</p>`;
if (L.ROLE === "teacher") L.host({
  game: GAME, name: NAME, plain: PLAIN, studentPath: PATH, unitCap: "Student", kicker: "Finance & Investing Final Exam Review · Units 1, 2, 4, 5, 7",
  setupHTML: () => `${blurb}
    <div class="fld"><label>Rounds</label><div class="chips" id="rds">${[3, 4, 5, 6].map(v => `<button data-v="${v}" aria-pressed="${SET.rounds === v}">${v}</button>`).join("")}</div></div>
    <div class="fld"><label>Time per duel</label><div class="chips" id="sec">${SECS.map(v => `<button data-v="${v}" aria-pressed="${SET.secs === v}">${v < 120 ? v + " sec" : v / 60 + " min"}</button>`).join("")}</div></div>
    ${MATH ? `<div class="fld"><label>Units (tap to turn off)</label><div class="chips" id="sks">${UNITS.map(([u, t]) => `<button data-s="${u}" aria-pressed="${SET.skills.includes(u)}">${esc(t)}</button>`).join("")}</div></div>` : ""}`,
  wireSetup: () => {
    const chips = (id, k) => document.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => { SET[k] = +b.dataset.v; L.store.set(SKEY, SET); document.querySelectorAll(`#${id} button`).forEach(x => x.setAttribute("aria-pressed", x === b)) });
    chips("rds", "rounds"); chips("sec", "secs");
    document.querySelectorAll("#sks button").forEach(b => b.onclick = () => { const u = +b.dataset.s, s = new Set(SET.skills); s.has(u) ? s.delete(u) : s.add(u); if (!s.size) return; SET.skills = UNITS.map(x => x[0]).filter(x => s.has(x)); L.store.set(SKEY, SET); b.setAttribute("aria-pressed", s.has(u)) });
  },
  newState: () => ({ rounds: SET.rounds, secs: SET.secs, skills: MATH ? SET.skills.slice() : [], results: {}, pairs: [] }),
  render: hostRender,
  standings: rows
});
else L.player({ game: GAME, name: NAME, plain: PLAIN, joinTitle: `${PLAIN}: Final Exam Review`, joinBlurb: `One on one duels. Type the code on the board and your name. +1 right, −1 wrong.<br><a href="/duel-solo?kind=${KIND}" style="display:inline-block;margin-top:8px;font-weight:700;color:var(--red)">No class game right now? Play on your own against the computer →</a>`, nameLabel: "Your name", namePH: "First name, last initial", render: playerRender });
})();
