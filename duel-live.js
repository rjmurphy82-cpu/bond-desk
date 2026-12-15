/* ======================================================================
   Live game engine for Math Duel and Concept Duel (District 214 Finance & Investing), copied from the Accounting site
   Same database and join flow as the other live games on this site
   (/api/live on Vercel with Upstash Redis). Add ?mock=1 to any page to run
   it with no database (every tab in this browser shares one fake game).
   Each game page sets window.ROLE ("player" or "teacher") and calls
   L12.player({...}) or L12.host({...}).
   ====================================================================== */
(function () {
"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const comma = n => Number(n).toLocaleString("en-US");
const money = n => (n < 0 ? "−$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }, del(k) { try { localStorage.removeItem(k) } catch (e) { } } };
const params = new URLSearchParams(location.search);
const MOCK = params.get("mock") === "1";
// in test mode each tab is its own team, so the join is remembered per tab
const sess = MOCK ? { get(k, d) { try { const v = sessionStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)) } catch (e) { } } } : store;
const ROLE = window.ROLE || "player";
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 } }
function hashStr(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
function shuffle(r, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }
function beep(f, d, v) { try { const c = beep.c || (beep.c = new (window.AudioContext || window.webkitAudioContext)()); const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = v || .06; o.connect(g); g.connect(c.destination); const t = c.currentTime; g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d) } catch (e) { } }
const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") };
const normName = n => String(n || "").trim().replace(/\s+/g, " ").toLowerCase();
const num = v => { const x = parseFloat(String(v == null ? "" : v).replace(/[$,\s]/g, "").replace(/[−–]/g, "-")); return isFinite(x) ? x : NaN };

/* ---------- text size (A− / A+) ---------- */
let FS = 1, FSKEY = "c12FS";
function setFS(v) { FS = Math.max(.7, Math.min(2.2, Math.round(v * 100) / 100)); document.documentElement.style.setProperty("--fs", FS); store.set(FSKEY, FS) }
function wireFS(game) {
  FSKEY = "c12FS:" + game + ":" + ROLE;
  setFS(store.get(FSKEY, ROLE === "teacher" ? 1.3 : 1));
  const m = $("#aMinus"), p = $("#aPlus");
  if (m) m.onclick = () => setFS(FS - .1);
  if (p) p.onclick = () => setFS(FS + .1);
}

/* ---------- backend ---------- */
let OFF = 0, BEST = 1e9;
const SNOW = () => Date.now() + OFF;
function mockNet() {
  const KEY = "duelLiveMock", bc = ("BroadcastChannel" in window) ? new BroadcastChannel(KEY) : null, subs = [];
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") } catch (e) { return {} } };
  const write = t => { localStorage.setItem(KEY, JSON.stringify(t)); fire(); if (bc) bc.postMessage(1) };
  const at = (t, p) => p.split("/").filter(Boolean).reduce((o, k) => o == null ? undefined : o[k], t);
  const put = (t, p, v) => { const ks = p.split("/").filter(Boolean); let o = t; ks.slice(0, -1).forEach(k => { if (typeof o[k] !== "object" || o[k] === null) o[k] = {}; o = o[k] }); if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v };
  const fire = () => { const t = read(); subs.forEach(s => { const v = JSON.stringify(at(t, s.p) ?? null); if (v !== s.last) { s.last = v; s.cb(JSON.parse(v)) } }) };
  if (bc) bc.onmessage = fire; window.addEventListener("storage", e => { if (e.key === KEY) fire() });
  return {
    kind: "mock",
    get: async p => at(read(), p) ?? null,
    set: async (p, v) => { const t = read(); if (p.split("/").filter(Boolean).length === 2 && at(t, p)) throw new Error("Code in use"); put(t, p, v); write(t) },
    update: async (p, o) => { const t = read(); Object.entries(o).forEach(([k, v]) => put(t, p + "/" + k, v)); write(t) },
    remove: async p => { const t = read(); put(t, p, null); write(t) },
    on: (p, cb) => { const s = { p, cb, last: undefined }; subs.push(s); setTimeout(fire, 0); return () => { const i = subs.indexOf(s); if (i >= 0) subs.splice(i, 1) } }
  };
}
async function vercelNet() {
  const call = async (op, path, v) => {
    const t0 = Date.now(); const r = await fetch("/api/live", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op, path, v }) });
    const j = await r.json().catch(() => ({})); const t1 = Date.now();
    if (j.now && t1 - t0 < BEST + 40) { if (t1 - t0 < BEST) BEST = t1 - t0; OFF = j.now - (t0 + t1) / 2 }
    if (!r.ok) throw new Error(j.error || r.status); return j
  };
  try { const p = await call("ping"); if (!p.ok) return null } catch (e) { return null }
  return {
    kind: "vercel",
    get: async p => (await call("get", p)).v ?? null,
    set: (p, v) => call("set", p, v),
    update: (p, o) => call("update", p, o),
    remove: p => call("remove", p),
    on: (p, cb, ms) => {
      let last, stop = false, t;
      const tick = async () => {
        if (stop) return;
        if (!document.hidden) { try { const v = (await call("get", p)).v ?? null, s = JSON.stringify(v); if (s !== last) { last = s; cb(v) } } catch (e) { } }
        if (!stop) t = setTimeout(tick, ms || 1500)
      };
      tick(); return () => { stop = true; clearTimeout(t) }
    }
  };
}
let NET = null;
async function net() { if (NET) return NET; NET = MOCK ? mockNet() : await vercelNet(); return NET }

const app = () => $("#app");
function title(html) { const t = $("#ttl"); if (t) t.innerHTML = html }
function needSetup() {
  app().innerHTML = `<div class="panel" style="max-width:760px;margin:20px auto"><h2>${ROLE === "teacher" ? "Class games need the site's game database" : "The game isn't open yet"}</h2><p>${ROLE === "teacher" ? "This uses the same Upstash for Redis database as the other live games on this site. If those games work, reload this page." : "Ask your teacher to start the game, then reload this page."}</p><button class="btn" onclick="location.reload()">Reload</button></div>`
}

/* ======================================================================
   STUDENT / TEAM DEVICE
   cfg: {game, name (title), joinTitle, joinBlurb, nameLabel, namePH,
         render(state, ctx)}   ctx = {me, rec, save(patch), N}
   ====================================================================== */
const P = { me: null, rec: null, state: null, off: null, cfg: null };
function playerSave(patch) {
  if (!P.me) return Promise.resolve();
  P.rec = P.rec || {};
  Object.entries(patch).forEach(([k, v]) => { const ks = k.split("/"); let o = P.rec; ks.slice(0, -1).forEach(x => { if (typeof o[x] !== "object" || o[x] === null) o[x] = {}; o = o[x] }); o[ks[ks.length - 1]] = v });
  return net().then(N => N.update(`games/${P.me.code}/players/${P.me.pid}`, patch)).catch(() => { })
}
async function joinForm(err) {
  const cfg = P.cfg, N = await net().catch(() => null); if (!N) return needSetup();
  if (P.off) { P.off(); P.off = null }
  const SKEY = "c12P:" + cfg.game, last = sess.get(SKEY, null) || {}, qc = params.get("code");
  const code0 = qc && /^\d{4}$/.test(qc) ? qc : (last.code || "");
  title(cfg.name); const hb = $("#homeBtn"); if (hb) hb.style.display = "none";
  app().innerHTML = `<div class="panel" style="max-width:640px;margin:20px auto"><h1 style="font-size:2em;margin-bottom:6px">${cfg.joinTitle}</h1>
   <p class="muted">${cfg.joinBlurb}</p>
   <div class="fld"><label>Game code</label><input id="jc" class="code" inputmode="numeric" maxlength="4" value="${esc(code0)}" style="text-align:center;letter-spacing:.2em"></div>
   <div class="fld"><label>${cfg.nameLabel}</label><input id="jn" placeholder="${esc(cfg.namePH)}" value="${esc(last.name || "")}" autocomplete="off" maxlength="40"></div>
   <div id="jerr" style="color:var(--red);font-weight:700;margin-top:10px">${err || ""}</div>
   <div class="acts"><button class="btn" id="jgo">Join</button></div></div>`;
  if (!code0) $("#jc").focus(); else $("#jn").focus();
  $("#jn").onkeydown = e => { if (e.key === "Enter") $("#jgo").click() };
  $("#jgo").onclick = async () => {
    const code = $("#jc").value.trim(), name = $("#jn").value.trim().replace(/\s+/g, " ");
    if (!/^\d{4}$/.test(code)) return $("#jerr").textContent = "Type the 4-digit code from the board.";
    if (name.length < 2) return $("#jerr").textContent = "Type a name (at least 2 letters).";
    $("#jgo").disabled = true;
    try {
      const g = await N.get("games/" + code);
      if (!g || g.game !== cfg.game) { $("#jgo").disabled = false; return $("#jerr").textContent = "No " + cfg.plain + " game with that code." }
      const same = Object.values(g.players || {}).find(r => r && r.pid && normName(r.name) === normName(name));
      const pid = same ? same.pid : "p" + Math.floor(100000 + Math.random() * 900000);
      if (!same) await N.set(`games/${code}/players/${pid}`, { pid, name, t: Date.now() });
      const s = { code, pid, name: same ? same.name : name }; sess.set(SKEY, s); startDevice(s)
    } catch (e) { $("#jgo").disabled = false; $("#jerr").textContent = "Couldn't reach the game. Check the Wi-Fi and try again." }
  };
}
async function startDevice(s) {
  const cfg = P.cfg, N = await net().catch(() => null); if (!N) return needSetup();
  if (P.off) P.off();
  P.me = s; P.state = null;
  try { P.rec = (await N.get(`games/${s.code}/players/${s.pid}`)) || { pid: s.pid, name: s.name } } catch (e) { P.rec = { pid: s.pid, name: s.name } }
  const hb = $("#homeBtn"); if (hb) { hb.style.display = ""; hb.onclick = () => { if (P.off) P.off(); P.off = null; P.me = null; joinForm() } }
  P.off = N.on(`games/${s.code}/state`, st => {
    P.state = st;
    if (!st) { app().innerHTML = `<div class="panel center"><h2>This game has ended or the code is wrong.</h2><div class="acts" style="justify-content:center"><button class="btn" id="rj">Join another game</button></div></div>`; $("#rj").onclick = () => joinForm(); return }
    title(`${esc(s.name)} &nbsp;·&nbsp; ${cfg.name}`);
    cfg.render(st, { me: P.me, rec: P.rec, save: playerSave, N })
  }, 1500);
}
function player(cfg) {
  P.cfg = cfg; wireFS(cfg.game);
  const s = sess.get("c12P:" + cfg.game, null), qc = params.get("code");
  if (s && s.code && s.pid && (!qc || qc === s.code)) startDevice(s); else joinForm();
}

/* ======================================================================
   TEACHER (projector)
   cfg: {game, name, plain, studentPath, setupHTML(), readSetup(), newState(opts),
         render(fresh), standings() -> rows [{name, line, sub}] best first}
   ====================================================================== */
const H = { N: null, code: null, state: null, recs: {}, off: null, cfg: null, view: "" };
const setState = async patch => { H.state = { ...H.state, ...patch }; H.cfg.render(true); try { await H.N.set(`games/${H.code}/state`, H.state) } catch (e) { } };
function players() { return Object.values(H.recs || {}).filter(r => r && r.pid).sort((a, b) => a.name.localeCompare(b.name)) }
function active() { const out = H.state.out || []; return players().filter(p => !out.includes(p.pid)) }
async function hostSetup(err) {
  const cfg = H.cfg, N = await net().catch(() => null); if (!N) return needSetup();
  stopFireworks(); H.view = "";
  title(`${cfg.name} &nbsp;·&nbsp; Teacher`);
  const HKEY = "c12H:" + cfg.game, last = store.get(HKEY, "");
  app().innerHTML = `<div class="panel" style="max-width:980px;margin:20px auto"><div class="kick">${cfg.kicker || "Final Exam Review"}</div><h1 style="font-size:2.3em">${cfg.name}</h1>
   ${cfg.setupHTML()}
   <div class="acts"><button class="btn" id="go">Create game</button>${MOCK ? `<span class="pill">Test mode (no database)</span>` : ""}</div>
   <h3 style="margin-top:22px">Resume a game</h3><div class="row" style="margin-top:8px"><input id="rc" class="code" value="${esc(last)}" maxlength="4" inputmode="numeric" style="width:130px;padding:10px;font-size:22px;letter-spacing:.2em;text-align:center;border:2px solid var(--ln);border-radius:9px"><button class="btn sec" id="resume">Resume</button></div>
   <div id="rer" style="color:var(--red);font-weight:700;margin-top:8px">${err || ""}</div></div>`;
  if (cfg.wireSetup) cfg.wireSetup();
  $("#resume").onclick = async () => {
    const code = $("#rc").value.trim(); if (!/^\d{4}$/.test(code)) return $("#rer").textContent = "Type the 4-digit code.";
    try { const g = await N.get("games/" + code); if (!g || g.game !== cfg.game) return $("#rer").textContent = "No " + cfg.plain + " game with that code (games are erased after 4 hours)."; hostOpen(N, code, g.state) } catch (e) { $("#rer").textContent = "Couldn't reach the game database." }
  };
  $("#go").onclick = async () => {
    $("#go").disabled = true; const state = { phase: "lobby", out: [], ...cfg.newState(cfg.readSetup ? cfg.readSetup() : {}) };
    for (let t = 0; t < 6; t++) {
      const code = String(1000 + Math.floor(Math.random() * 9000));
      try { await N.set("games/" + code, { game: cfg.game, created: Date.now(), state }); return hostOpen(N, code, state) } catch (e) { if (!/in use|409/i.test(String(e.message))) break }
    }
    $("#go").disabled = false; $("#rer").textContent = "Couldn't create a game. Check the connection and try again."
  };
}
function hostOpen(N, code, state) {
  store.set("c12H:" + H.cfg.game, code);
  if (H.off) H.off();
  Object.assign(H, { N, code, state: state || { phase: "lobby" }, recs: {}, view: "" });
  H.off = N.on(`games/${code}/players`, v => { H.recs = v || {}; if (H.view !== "finale" && H.view !== "standings") H.cfg.render(false) }, 1500);
  H.cfg.render(true);
}
function head(t) { title(`${H.cfg.name} &nbsp;·&nbsp; Code ${H.code}${t ? " &nbsp;·&nbsp; " + t : ""}`) }
const joinURL = () => location.origin + H.cfg.studentPath + "?code=" + H.code + (MOCK ? "&mock=1" : "");
const shortURL = () => (location.host || "") + H.cfg.studentPath;
function drawQR(el, url) {
  if (!el) return; if (H.qrFor === url && H.qrSvg) { el.innerHTML = H.qrSvg; return }
  import("/qr.js").then(m => { H.qrSvg = m.qrSVG(url, "#141414"); H.qrFor = url; el.innerHTML = H.qrSvg }).catch(() => { el.style.display = "none" })
}
function lobby(o) {
  const ps = players(), out = H.state.out || [], n = ps.filter(p => !out.includes(p.pid)).length;
  head("");
  app().innerHTML = `<div class="hostgrid"><div class="panel"><div class="muted" style="font-size:1.1em">Scan to join, or go to</div><div class="osw" style="font-size:1.8em">${esc(shortURL())}</div>
    <div class="row" style="gap:28px;align-items:center;flex-wrap:nowrap;margin-top:10px"><div><div class="muted" style="font-size:1.1em">Game code</div><div class="osw" style="font-size:7em;line-height:1;letter-spacing:.08em;color:var(--red)">${H.code}</div></div><div id="qr" style="width:300px;height:300px;flex:none"></div></div>
    <p style="font-size:1.1em;margin-top:12px">${o.how}</p>
    <div class="acts"><button class="btn" id="startG" ${n < (o.min || 1) ? "disabled" : ""}>${o.startLabel} (${n} ${n === 1 ? o.unit : o.units}) ▶</button><button class="btn sec" id="erase">Erase game</button></div></div>
   <div style="min-width:0"><div class="panel"><h3 style="font-size:1.5em">Joined: ${n}</h3><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">${ps.map(p => `<span class="pill ${out.includes(p.pid) ? "out" : ""}">${esc(p.name)}<button data-x="${p.pid}" title="${out.includes(p.pid) ? "Put back in" : "Remove"}">${out.includes(p.pid) ? "↺" : "×"}</button></span>`).join("") || `<p class="muted">Waiting...</p>`}</div>
   <p class="muted" style="margin-top:12px;font-size:.9em">Tap × to remove a duplicate or a device that isn't playing.</p></div>${o.extra ? o.extra() : ""}</div></div>`;
  drawQR($("#qr"), joinURL());
  app().querySelectorAll("[data-x]").forEach(b => b.onclick = () => toggleOut(b.dataset.x));
  $("#startG").onclick = o.onStart;
  if (o.wire) o.wire();
  $("#erase").onclick = hostErase;
}
function toggleOut(pid) { const out = new Set(H.state.out || []); out.has(pid) ? out.delete(pid) : out.add(pid); setState({ out: [...out] }) }
function showJoinQR() {
  const o = document.createElement("div"); o.className = "ovl";
  o.innerHTML = `<div class="box center" style="max-width:760px"><div class="muted" style="font-size:24px">Scan to join, or go to</div><div class="osw" style="font-size:34px">${esc(shortURL())}</div>
    <div class="row" style="justify-content:center;gap:36px;flex-wrap:nowrap;margin:14px 0"><div><div class="muted" style="font-size:22px">Game code</div><div class="osw" style="font-size:130px;line-height:1;letter-spacing:.08em;color:var(--red)">${H.code}</div></div><div id="qrBig" style="width:320px;height:320px;flex:none"></div></div>
    <button class="btn" id="qrx">Close</button></div>`;
  document.body.appendChild(o); o.onclick = e => { if (e.target === o) o.remove() }; o.querySelector("#qrx").onclick = () => o.remove();
  drawQR(o.querySelector("#qrBig"), joinURL())
}
function endNow(msg) { if (!confirm(msg || "End the game now and show the final standings?")) return; setState({ phase: "end" }) }
async function hostErase() { if (!confirm("Erase this game and all its scores?")) return; try { H.off && H.off(); await H.N.remove("games/" + H.code) } catch (e) { } store.del("c12H:" + H.cfg.game); H.code = null; stopFireworks(); hostSetup() }
function standingsView(back) {
  H.view = "standings"; stopFireworks();
  const rows = H.cfg.standings();
  app().innerHTML = `<div class="panel"><div class="row" style="justify-content:space-between"><h1 style="font-size:2em">All standings</h1><div class="row"><button class="btn sec" id="csv">Download scores</button><button class="btn" id="bk">Back</button></div></div>
    <table class="st" style="margin-top:12px"><tr><th>#</th><th>${H.cfg.unitCap || "Team"}</th><th>Result</th><th>Details</th></tr>
    ${rows.map((r, i) => `<tr><td>${r.rank || i + 1}</td><td>${esc(r.name)}</td><td class="osw">${r.line}</td><td>${r.sub || ""}</td></tr>`).join("")}</table></div>`;
  $("#bk").onclick = () => { H.view = ""; back ? back() : H.cfg.render(true) };
  $("#csv").onclick = () => {
    const csv = [["Rank", "Name", "Result", "Details"], ...rows.map((r, i) => [r.rank || i + 1, r.name, String(r.line).replace(/<[^>]+>/g, ""), String(r.sub || "").replace(/<[^>]+>/g, "")])].map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `${H.cfg.game}-${H.code}.csv`; a.click()
  };
}

/* ---------- finale: 5th to 1st, slow, with room for applause ---------- */
function fanfare() { [[523, 0], [659, .12], [784, .24], [1047, .4]].forEach(([f, t]) => setTimeout(() => beep(f, .35, .08), t * 1000)) }
let FW = null, FIN = [];
function stopFireworks() { FIN.forEach(clearTimeout); FIN = []; if (FW) { cancelAnimationFrame(FW.raf); FW = null } document.body.classList.remove("finale-on") }
function startFireworks(on) {
  const cv = $("#fw"); if (!cv) return; const cx = cv.getContext("2d"); if (FW) cancelAnimationFrame(FW.raf);
  const dpr = Math.min(2, devicePixelRatio || 1); const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr }; size(); addEventListener("resize", size);
  const COLS = ["#C1102F", "#E8193C", "#FFFFFF", "#FFFFFF", "#D9D9D9", "#C1102F"];
  const rockets = [], parts = []; const t0 = performance.now();
  const launch = () => { const W = cv.width, Hh = cv.height; rockets.push({ x: W * (.12 + Math.random() * .76), y: Hh, vx: (Math.random() - .5) * 1.2 * dpr, vy: -(Hh * .0125 + Math.random() * Hh * .004), ty: Hh * (.12 + Math.random() * .35), c: COLS[Math.floor(Math.random() * COLS.length)] }) };
  const burst = r => { const n = 70 + Math.floor(Math.random() * 40), sp = (2.2 + Math.random() * 2.2) * dpr, ring = Math.random() < .35; for (let k = 0; k < n; k++) { const a = Math.PI * 2 * k / n + Math.random() * .1, v = ring ? sp : sp * (.35 + Math.random() * .75); parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, d: .008 + Math.random() * .01, c: Math.random() < .25 ? "#FFFFFF" : r.c, s: (1.6 + Math.random() * 1.4) * dpr }) } };
  FW = { raf: 0 };
  const frame = now => {
    if (!FW) return; const el = now - t0; const rate = el < 7000 ? 260 : el < 20000 ? 900 : 1800;
    if (on && now - (FW.lastL || 0) > rate) { FW.lastL = now; launch(); if (el < 7000 && Math.random() < .5) launch() }
    cx.globalCompositeOperation = "destination-out"; cx.fillStyle = "rgba(0,0,0,.22)"; cx.fillRect(0, 0, cv.width, cv.height); cx.globalCompositeOperation = "lighter";
    for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.x += r.vx; r.y += r.vy; r.vy += .09 * dpr; cx.fillStyle = r.c; cx.beginPath(); cx.arc(r.x, r.y, 2.2 * dpr, 0, 7); cx.fill(); if (r.y <= r.ty || r.vy >= 0) { burst(r); rockets.splice(i, 1) } }
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.x += p.vx; p.y += p.vy; p.vx *= .985; p.vy = p.vy * .985 + .045 * dpr; p.life -= p.d; if (p.life <= 0) { parts.splice(i, 1); continue } cx.globalAlpha = Math.max(0, p.life); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 7); cx.fill() }
    cx.globalAlpha = 1; FW.raf = requestAnimationFrame(frame)
  };
  if (!on) { [0, 1, 2].forEach(launch); rockets.forEach(r => { r.y = r.ty; burst(r) }); rockets.length = 0; parts.forEach(p => { p.x += p.vx * 25; p.y += p.vy * 25 }); cx.globalCompositeOperation = "lighter"; parts.forEach(p => { cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 7); cx.fill() }); return }
  FW.raf = requestAnimationFrame(frame);
}
function finale(kicker, onBack, backLabel) {
  H.view = "finale";
  const rows = H.cfg.standings();
  const slot = (r, i, cls) => r ? `<div class="pod ${cls}" data-i="${i}"><div class="who"><div class="medal">${r.rank || i + 1}</div><div class="nm">${esc(r.name)}</div><div class="pts">${r.line}</div></div><div class="block"><span>${["1st", "2nd", "3rd"][i]}</span></div></div>` : `<div class="pod ${cls} empty"></div>`;
  const rest = rows.slice(3, 5).map((r, k) => `<div class="row45" data-i="${k + 3}"><span class="r">${r.rank || k + 4}</span><span class="n">${esc(r.name)}</span><span class="s">${r.line}</span></div>`).join("");
  document.body.classList.add("finale-on");
  app().innerHTML = `<div class="finale"><canvas id="fw"></canvas><div class="rays"></div>
    <div class="fhead"><img class="lg" src="/logo-214.png" alt="District 214"><div class="kick">${esc(kicker)}</div><h2>Final standings</h2></div>
    <div class="podium">${slot(rows[1], 1, "p2")}${slot(rows[0], 0, "p1")}${slot(rows[2], 2, "p3")}</div><div class="rest">${rest}</div>
    <div class="fbar"><button class="btn" id="cr">All standings</button><button class="btn" id="again">Replay</button>${onBack ? `<button class="btn" id="resumeG">${backLabel || "Back to the game"}</button>` : ""}<button class="btn" id="erase">Erase game</button></div></div>`;
  $("#cr").onclick = () => { stopFireworks(); standingsView(() => finale(kicker, onBack, backLabel)) };
  $("#again").onclick = () => { stopFireworks(); finale(kicker, onBack, backLabel) };
  $("#erase").onclick = () => { stopFireworks(); hostErase() };
  if (onBack) $("#resumeG").onclick = () => { stopFireworks(); H.view = ""; onBack() };
  const ord5 = [4, 3, 2, 1, 0].filter(i => rows[i]), at = [2000, 7000, 12500, 18000, 24500];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  FIN.forEach(clearTimeout);
  FIN = ord5.map((i, n) => setTimeout(() => { const el = app().querySelector(`.finale [data-i="${i}"]`); if (!el) return; el.classList.add("in"); if (i === 0) { fanfare(); startFireworks(!reduce) } else beep(i < 3 ? 660 : 520, .12) }, at[n + (5 - ord5.length)] || at[n]));
}
function host(cfg) {
  H.cfg = cfg; wireFS(cfg.game);
  app().style.maxWidth = "1700px";
  hostSetup();
}
// rank rows that are fully tied on key()
function rankRows(rows, key) { let k = 0, prev = null; rows.forEach((r, i) => { const v = key(r); if (v !== prev) { k = i + 1; prev = v } r.rank = k }); return rows }

window.L12 = { $, esc, comma, money, store, params, MOCK, ROLE, rng, hashStr, shuffle, beep, mmss, num, normName, SNOW, net, title, app,
  player, P, host, H, setState, players, active, lobby, head, showJoinQR, endNow, hostErase, standingsView, finale, stopFireworks, rankRows, fanfare };
})();
