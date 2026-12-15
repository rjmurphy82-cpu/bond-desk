/* ======================================================================
   My 10 Most Missed: a solo review run after Math Duel or Concept Duel.
   The duel saves each student's misses on their iPad (localStorage
   "duelReview:math" / "duelReview:concept"). This page builds THEIR list:
   the 10 they missed most (ties: missed the largest share of the time).
   If they missed fewer than 10, the class's most-missed fill the rest,
   then other questions from the bank.
   How it plays: work through the 10 one at a time. A right answer clears
   the card. A miss shows the answer and how to get it, locks the screen
   for the same reading time as the duel, and sends the card back 3 spots
   later (math comes back with new numbers). Done when all 10 are cleared.
   ?kind=math or ?kind=concept
   ====================================================================== */
(function () {
"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } } };
const KIND = new URLSearchParams(location.search).get("kind") === "math" ? "math" : "concept", MATH = KIND === "math";
const app = $("#app");
const words = s => String(s || "").trim().split(/\s+/).filter(Boolean).length;
const holdMs = text => MATH ? Math.min(20, Math.max(12, Math.round(8 + words(text) / 3))) * 1000 : Math.min(15, Math.max(8, Math.round(4 + words(text) / 3))) * 1000;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
function beep(f, d) { try { const c = beep.c || (beep.c = new (window.AudioContext || window.webkitAudioContext)()); const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = .06; o.connect(g); g.connect(c.destination); const t = c.currentTime; g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d) } catch (e) { } }

/* ---------- the bank ---------- */
const V = window.VAULT, BYID = {}, RULE = {}, UNITOF = {};
if (MATH) V.VAULTS.forEach(v => v.types.forEach(t => { if (t === "fv" || t === "fee") return; BYID[t] = V.NAMES[t]; RULE[t] = v.formulas[t]; UNITOF[t] = v.unit })); // no exponent problems in the duels
else window.CONCEPT_BANK.forEach(c => BYID[c.id] = c);
const label = id => MATH ? `Unit ${UNITOF[id]} · ${BYID[id]}` : BYID[id].tag;
function makeQ(id) {
  if (MATH) { const q = V.make(id, V.rng(Math.floor(Math.random() * 4294967296))); q.id = id; return q }
  const c = BYID[id]; return { id, q: c.q, right: c.o[0], why: c.why, opts: shuffle(c.o) };
}

/* ---------- build THIS student's 10 ---------- */
const data = store.get("duelReview:" + KIND, null);
function buildList() {
  const miss = (data && data.miss) || {}, att = (data && data.att) || {};
  const mine = Object.keys(miss).filter(id => miss[id] > 0 && BYID[id]).sort((a, b) => miss[b] - miss[a] || miss[b] / (att[b] || 1) - miss[a] / (att[a] || 1));
  const list = mine.slice(0, 10).map(id => ({ id, why: `You missed this ${miss[id] === 1 ? "once" : miss[id] + " times"} in the duels` }));
  ((data && data.classMiss) || []).forEach(id => { if (list.length < 10 && BYID[id] && !list.some(x => x.id === id)) list.push({ id, why: "One of the class's most missed" }) });
  shuffle(Object.keys(BYID)).forEach(id => { if (list.length < 10 && !list.some(x => x.id === id)) list.push({ id, why: "Bonus review" }) });
  return list;
}

/* ---------- screens ---------- */
let RUN = null;
function intro() {
  const list = buildList(), mineN = list.filter(x => x.why.startsWith("You missed")).length;
  app.innerHTML = `<div class="panel" style="max-width:860px;margin:10px auto">
    <div class="kick">Final Exam Review · ${MATH ? "Math Duel" : "Concept Duel"}</div>
    <h1 style="font-size:2.2em">${data ? `${esc(data.name)}'s` : "Your"} 10 most missed</h1>
    ${data ? `<p style="font-size:1.15em">From your duels on ${new Date(data.t).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}. ${mineN === 10 ? "All 10 are ones you missed." : mineN ? `${mineN} are ones you missed; the rest are the class's most missed${mineN + ((data.classMiss || []).length) < 10 ? " and a few bonus " + (MATH ? "problems" : "questions") : ""}.` : "You didn't miss any! These are the class's most missed."}</p>`
      : `<p style="font-size:1.15em">No duel results are saved on this iPad, so here are 10 ${MATH ? "problems" : "questions"} from the review guide to practice. Play a duel in class to get your own list.</p>`}
    <div class="rvlist">${list.map((x, i) => `<div><span class="n">${i + 1}</span><span><b>${esc(label(x.id))}</b>${MATH ? "" : `<br>${esc(BYID[x.id].q)}`}<br><small>${esc(x.why)}</small></span></div>`).join("")}</div>
    <div class="card12" style="margin-top:14px"><b>How it works.</b> Clear all 10. A right answer clears the card. A miss shows you ${MATH ? "the worked steps" : "the answer and why"}, holds the screen while you read it, and sends the card back a few spots later${MATH ? " with new numbers" : ""}. No clock: take your time and get it right.</div>
    <div class="acts"><button class="btn" id="go" style="font-size:1.3em">Start ▶</button></div></div>`;
  $("#go").onclick = () => start(list);
}
function start(list) {
  RUN = { cards: list.map(x => ({ ...x, cleared: false, misses: 0 })), queue: list.map((_, i) => i), q: null, lockUntil: 0, missTotal: 0, t0: Date.now(), lk: null };
  next();
}
function bar(cur) {
  const c = RUN.cards, now = cur == null ? RUN.queue[0] : cur;
  return `<div class="rvbar">${c.map((x, i) => `<i class="${x.cleared ? "ok" : now === i ? "now" : ""}"></i>`).join("")}<span>${c.filter(x => x.cleared).length} of ${c.length} cleared</span></div>`;
}
function next() {
  if (!RUN.queue.length) return done();
  const card = RUN.cards[RUN.queue[0]];
  RUN.q = makeQ(card.id);
  const q = RUN.q;
  const head = `<div class="row" style="justify-content:space-between"><div class="kick">${esc(label(card.id))}</div><span class="muted">${card.misses ? "Back again" : esc(card.why)}</span></div>`;
  if (MATH) {
    app.innerHTML = `${bar()}<div class="card12" style="margin-top:8px">${head}
      <div style="font-size:1.3em;margin:8px 0 10px">${esc(q.story)}</div><div class="bigq" style="font-size:1.45em">${esc(q.q)}</div>
      <div class="mans">${q.pre ? `<span class="u">${esc(q.pre)}</span>` : ""}<input id="ans" inputmode="decimal" autocomplete="off" aria-label="${esc(q.q)}">${q.suf ? `<span class="u sf">${esc(q.suf)}</span>` : ""}<button class="btn" id="sub">Check</button></div>
      <div id="err" style="color:var(--red);font-weight:700;min-height:1.4em"></div></div>`;
    const inp = $("#ans"); inp.focus(); inp.onkeydown = e => { if (e.key === "Enter") $("#sub").click() };
    $("#sub").onclick = () => { const raw = inp.value.trim(), ok = V.check(q, raw); if (!raw || ok === null) { $("#err").textContent = "Type a number first."; return } answer(ok, raw) };
  } else {
    app.innerHTML = `${bar()}<div class="card12" style="margin-top:8px">${head}
      <div class="bigq" style="margin:12px 0 6px;font-size:1.45em">${esc(q.q)}</div>
      <div class="copts">${q.opts.map((o, k) => `<button data-k="${k}"><span class="lt">${"ABCD"[k]}</span>${esc(o)}</button>`).join("")}</div></div>`;
    app.querySelectorAll("[data-k]").forEach(b => b.onclick = () => answer(q.opts[+b.dataset.k] === q.right, q.opts[+b.dataset.k]));
  }
}
function answer(ok, mine) {
  if (Date.now() < RUN.lockUntil) return;
  const i = RUN.queue.shift(), card = RUN.cards[i], q = RUN.q;
  if (ok) {
    card.cleared = true; beep(880, .1);
    app.insertAdjacentHTML("beforeend", `<div class="flash ok"></div>`);
    setTimeout(next, 450); return;
  }
  card.misses++; RUN.missTotal++; beep(220, .25);
  RUN.queue.splice(Math.min(3, RUN.queue.length), 0, i); // comes back 3 cards later (sooner if fewer are left)
  const text = MATH ? q.steps.join(" ") + " " + (RULE[q.id] || "") : q.right + " " + q.why, total = holdMs(text);
  RUN.lockUntil = Date.now() + total;
  app.innerHTML = `${bar(i)}<div class="fb no" style="margin-top:8px"><h3>Not quite</h3>
    ${MATH ? `<div style="font-size:1.05em">${esc(q.story)}</div><div style="margin-top:6px"><b>${esc(q.q)}</b></div><div class="muted" style="margin-top:6px">You typed ${esc(mine)}</div>
      <div class="ans">${esc(V.show(q))}</div><div class="fm"><div class="kick" style="color:var(--red)">How to do it</div><ol class="steps">${q.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
      ${RULE[q.id] && !q.steps.some(x => x.replace(/\s/g, "") === RULE[q.id].replace(/\s/g, "")) ? `<div class="wk"><b>Remember:</b> ${esc(RULE[q.id])}</div>` : ""}`
    : `<div style="font-size:1.15em">${esc(q.q)}</div><div class="muted" style="margin-top:6px">You picked: ${esc(mine)}</div>
      <div class="ans">${esc(q.right)}</div><div class="fm"><div class="kick" style="color:var(--red)">Why</div>${esc(q.why)}</div>`}
    <p class="muted" style="margin:10px 0 0">This one comes back in a few cards${MATH ? " with new numbers" : ""}.</p>
    <div class="lock"><i id="lk" style="width:100%"></i></div><div class="gotit"><button class="btn" id="got" disabled>Read it first…</button></div></div>`;
  const got = $("#got");
  got.onclick = () => { if (Date.now() >= RUN.lockUntil) next() };
  clearInterval(RUN.lk);
  RUN.lk = setInterval(() => {
    const el = $("#lk"); if (!el) { clearInterval(RUN.lk); return }
    const left = RUN.lockUntil - Date.now(); el.style.width = Math.max(0, left / total * 100) + "%";
    if (left > 0) { got.textContent = `Read it first… ${Math.ceil(left / 1000)}`; return }
    clearInterval(RUN.lk); got.disabled = false; got.textContent = "Got it, next ▶";
  }, 100);
}
function done() {
  const mins = Math.max(1, Math.round((Date.now() - RUN.t0) / 60000)), tough = RUN.cards.filter(c => c.misses).sort((a, b) => b.misses - a.misses);
  const key = "duelReviewBest:" + KIND, best = store.get(key, null), first = RUN.missTotal === 0;
  if (best === null || RUN.missTotal < best) store.set(key, RUN.missTotal);
  beep(660, .15); setTimeout(() => beep(880, .25), 160);
  app.innerHTML = `${bar()}<div class="panel center" style="max-width:860px;margin:10px auto"><div class="res w">ALL 10 CLEARED</div>
    <p class="osw" style="font-size:1.8em;margin:8px 0">${RUN.missTotal === 0 ? "Perfect run: no misses" : `${RUN.missTotal} miss${RUN.missTotal === 1 ? "" : "es"} along the way`}</p>
    <p style="font-size:1.1em">About ${mins} minute${mins === 1 ? "" : "s"}.${best !== null ? ` Your best on this iPad: ${Math.min(best, RUN.missTotal)} miss${Math.min(best, RUN.missTotal) === 1 ? "" : "es"}.` : ""}</p>
    ${tough.length ? `<div style="text-align:left;margin-top:12px"><h3 style="font-size:1.3em">Still worth another look</h3>${tough.map(c => `<div class="card12" style="margin-top:8px;border-left:6px solid var(--red)"><b>${esc(label(c.id))}</b> <span class="muted">· missed ${c.misses}× today</span>${MATH ? `<div>${esc(RULE[c.id] || "")}</div>` : `<div>${esc(BYID[c.id].q)}</div><div><b style="color:var(--red)">${esc(BYID[c.id].o[0])}.</b> ${esc(BYID[c.id].why)}</div>`}</div>`).join("")}</div>` : ""}
    <div class="acts" style="justify-content:center"><button class="btn" id="again">Run it again${MATH ? " (new numbers)" : ""}</button>${tough.length ? `<button class="btn sec" id="hard">Just the ${tough.length} I missed</button>` : ""}</div></div>`;
  $("#again").onclick = () => start(shuffle(RUN.cards.map(({ id, why }) => ({ id, why }))));
  if ($("#hard")) $("#hard").onclick = () => start(tough.map(({ id }) => ({ id, why: "Missed in your last run" })));
}
intro();
})();
