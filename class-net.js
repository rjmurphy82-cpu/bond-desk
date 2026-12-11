/* Shared helpers for the final-exam class games (Vault Heist, Bid & Answer):
   the live database (same /api/live store as the other Live games, or a mock with ?mock=1), join QR codes, and small utilities. */
(function () {
  "use strict";
  const MOCK = /[?&]mock=1/.test(location.search);
  function mockNet(key) {
    const bc = ("BroadcastChannel" in window) ? new BroadcastChannel(key) : null, subs = [];
    const read = () => { try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) { return {}; } };
    const write = t => { localStorage.setItem(key, JSON.stringify(t)); fire(); if (bc) bc.postMessage(1); };
    const at = (t, p) => p.split("/").filter(Boolean).reduce((o, k) => o == null ? undefined : o[k], t);
    const put = (t, p, v) => { const ks = p.split("/").filter(Boolean); let o = t; ks.slice(0, -1).forEach(k => { if (typeof o[k] !== "object" || o[k] === null) o[k] = {}; o = o[k]; }); if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v; };
    const fire = () => { const t = read(); subs.forEach(s => { const v = JSON.stringify(at(t, s.p) ?? null); if (v !== s.last) { s.last = v; s.cb(JSON.parse(v)); } }); };
    if (bc) bc.onmessage = fire; window.addEventListener("storage", e => { if (e.key === key) fire(); });
    return { kind: "mock", get: async p => at(read(), p) ?? null, set: async (p, v) => { const t = read(); put(t, p, v); write(t); },
      update: async (p, o) => { const t = read(); Object.entries(o).forEach(([k, v]) => put(t, p + "/" + k, v)); write(t); },
      on: (p, cb, ms) => { const s = { p, cb, last: undefined }; subs.push(s); setTimeout(fire, 0); return () => { const i = subs.indexOf(s); if (i >= 0) subs.splice(i, 1); }; } };
  }
  async function vercelNet() {
    const call = async (op, path, v) => { const r = await fetch("/api/live", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op, path, v }) });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || r.status); return j; };
    try { const p = await call("ping"); if (!p.ok) return null; } catch (e) { return null; }
    return { kind: "vercel", get: async p => (await call("get", p)).v ?? null, set: (p, v) => call("set", p, v), update: (p, o) => call("update", p, o),
      on: (p, cb, ms) => { let last, stop = false, t;
        const tick = async () => { if (stop) return; if (!document.hidden) { try { const v = (await call("get", p)).v ?? null, s = JSON.stringify(v); if (s !== last) { last = s; cb(v); } } catch (e) {} } if (!stop) t = setTimeout(tick, ms || 1200); };
        tick(); return () => { stop = true; clearTimeout(t); }; } };
  }
  let NET = null;
  async function net(key) { if (NET) return NET; NET = MOCK ? mockNet(key || "classGameMock") : await vercelNet(); return NET; }
  async function newCode(N, meta) {
    for (let t = 0; t < 25; t++) { const code = String(Math.floor(1000 + Math.random() * 9000)); if (await N.get("games/" + code)) continue;
      try { await N.set("games/" + code, meta); return code; } catch (e) { if (!/in use/i.test(e.message)) throw e; } }
    throw new Error("No free code");
  }
  // QR comes from the site's /qr.js module; the page loads it with: import { qrSVG } from "/qr.js"; window.qrSVG = qrSVG;
  function qrSvg(text) { try { return window.qrSVG ? window.qrSVG(text, "#111") : ""; } catch (e) { return ""; } }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function tone(f, d, type) { try { const c = tone.c || (tone.c = new (window.AudioContext || window.webkitAudioContext)()); const o = c.createOscillator(), g = c.createGain(); o.type = type || "sine"; o.frequency.value = f; g.gain.value = .07; o.connect(g); g.connect(c.destination); const t = c.currentTime; g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d); } catch (e) {} }
  const fanfare = () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .22), i * 120));
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const TEAM_COLORS = ["#C1102F", "#1F6FB2", "#1E7A3C", "#B8860B", "#6B3FA0", "#D2691E", "#0E8C8C", "#A0306E", "#4A5A6A", "#8B5A2B"];
  const TEAM_NAMES = ["Red", "Blue", "Green", "Gold", "Purple", "Orange", "Teal", "Pink", "Slate", "Brown"];
  window.CLASS = { MOCK, net, newCode, qrSvg, esc, tone, fanfare, store, TEAM_COLORS, TEAM_NAMES };
})();
