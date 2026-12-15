/* ======================================================================
   Class Most-Missed worksheet (printable), opened from the Most missed
   screen of Math Duel or Concept Duel:
   /teacher/duel-worksheet?kind=concept|math&code=1234&ids=a,b,c
   ids = the class's most-missed questions (or math skills), most missed first.
   Student pages first, then an answer key that starts on its own page.
   Math problems get new numbers each time the page opens (or tap New numbers).
   Hersey Finance & Investing look (brown and orange), letter size.
   ====================================================================== */
(function () {
"use strict";
const q$ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const P = new URLSearchParams(location.search), MATH = P.get("kind") === "math", CODE = P.get("code") || "";
const V = window.VAULT, BYID = {}, RULE = {}, UNITOF = {};
if (MATH) V.VAULTS.forEach(v => v.types.forEach(t => { if (t === "fv" || t === "fee") return; BYID[t] = V.NAMES[t]; RULE[t] = v.formulas[t]; UNITOF[t] = v.unit })); // no exponent problems in the duels
else window.CONCEPT_BANK.forEach(c => BYID[c.id] = c);
const ids = (P.get("ids") || "").split(",").filter(id => BYID[id]).slice(0, 10);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
let KEY = true;

function build() {
  if (!ids.length) { q$("#sheet").innerHTML = `<div class="page"><h2>Open this from a game</h2><p>Run Math Duel or Concept Duel, then on the <b>Most missed</b> screen click <b>Class worksheet</b>. The worksheet is built from what your class missed.</p></div>`; return }
  const items = ids.map(id => MATH ? { id, q: V.make(id, V.rng(Math.floor(Math.random() * 4294967296))) } : { id, c: BYID[id], opts: shuffle(BYID[id].o) });
  const head = `<div class="band"><span>HERSEY FINANCE &amp; INVESTING</span><span>Final Exam Review</span></div>
    <h1>Our ${items.length} Most-Missed ${MATH ? "Problems" : "Questions"}</h1>
    <div class="sub">From today's ${MATH ? "Math Duel" : "Concept Duel"}${CODE ? ` (game ${esc(CODE)})` : ""} · ${today}</div>
    <div class="nm"><span>Name</span><i></i><span>Period</span><i class="sh"></i></div>
    <div class="how">${MATH ? "These are the skills our class missed most. For each problem, write the formula first, then show your work and box your answer. Calculators allowed." : "These are the questions our class missed most. Circle the best answer, then explain <b>why</b> in your own words. The why is what makes it stick."}</div>`;
  const body = items.map((it, n) => MATH
    ? `<div class="item"><div class="qh"><span class="no">${n + 1}</span><span class="tg">Unit ${UNITOF[it.id]} · ${esc(BYID[it.id])}</span></div>
        <p class="qt">${esc(it.q.story)} <b>${esc(it.q.q)}</b></p>
        <div class="line"><span>Formula</span><i></i></div><div class="work">Work</div>
        <div class="line ans"><span>Answer</span><i></i>${it.q.suf ? `<em>${esc(it.q.suf)}</em>` : ""}</div></div>`
    : `<div class="item"><div class="qh"><span class="no">${n + 1}</span><span class="tg">${esc(it.c.tag)}</span></div>
        <p class="qt"><b>${esc(it.c.q)}</b></p>
        <div class="opts">${it.opts.map((o, k) => `<div><span>${"ABCD"[k]}</span>${esc(o)}</div>`).join("")}</div>
        <div class="line"><span>Why?</span><i></i></div><div class="line"><span></span><i></i></div></div>`).join("");
  const key = `<div class="page keyp"><div class="band"><span>HERSEY FINANCE &amp; INVESTING</span><span>Answer Key</span></div>
    <h1>Answer Key: Our Most-Missed ${MATH ? "Problems" : "Questions"}</h1>
    ${items.map((it, n) => MATH
      ? `<div class="kitem"><b>${n + 1}. ${esc(BYID[it.id])}: ${esc(V.show(it.q))}</b><ol>${it.q.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>`
      : `<div class="kitem"><b>${n + 1}. ${"ABCD"[it.opts.indexOf(it.c.o[0])]}) ${esc(it.c.o[0])}</b><div>${esc(it.c.why)}</div></div>`).join("")}
    <div class="foot">MR. MURPHY | FINANCE &amp; INVESTING | FINAL EXAM REVIEW</div></div>`;
  q$("#sheet").innerHTML = `<div class="page">${head}<div class="items ${MATH ? "m" : "c"}">${body}</div><div class="foot">MR. MURPHY | FINANCE &amp; INVESTING | FINAL EXAM REVIEW</div></div>${KEY ? key : ""}`;
}
q$("#prt").onclick = () => window.print();
q$("#key").onclick = () => { KEY = !KEY; q$("#key").textContent = KEY ? "Answer key: on" : "Answer key: off"; build() };
if (MATH) q$("#new").onclick = build; else q$("#new").remove();
build();
})();
