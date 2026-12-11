/* On-screen calculator for the math games (The Vault, Vault Heist, Bid & Answer).
   A floating "Calculator" button opens a keypad with ( ) ^ and %, keeps a short history, and "Use answer" drops the result into the answer box (#ans).
   The expression is parsed here (no eval). */
(function () {
  "use strict";
  if (window.__calc) return; window.__calc = true;
  const css = `
  .calc-fab{position:fixed;right:16px;bottom:16px;z-index:80;background:#111;color:#fff;border:3px solid #C1102F;border-radius:999px;padding:12px 18px;font:700 18px "Barlow",Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer}
  .calc{position:fixed;right:16px;bottom:16px;z-index:81;width:min(340px,calc(100vw - 24px));background:#1b1b1b;color:#fff;border-radius:18px;padding:12px;box-shadow:0 12px 40px rgba(0,0,0,.5);font-family:"Barlow",Arial,sans-serif;touch-action:manipulation}
  .calc .top{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:12px;color:#aaa}
  .calc .top button{background:transparent;color:#fff;border:0;font-size:22px;cursor:pointer;padding:0 6px}
  .calc .hist{min-height:18px;font:14px Consolas,monospace;color:#9a9a9a;text-align:right;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
  .calc .scr{background:#000;border-radius:10px;padding:8px 10px;margin-bottom:8px}
  .calc .expr{font:600 20px Consolas,monospace;text-align:right;min-height:26px;word-break:break-all;color:#ddd}
  .calc .res{font:700 30px "Oswald","Arial Narrow",sans-serif;text-align:right;min-height:38px;color:#FFC23D;font-variant-numeric:tabular-nums}
  .calc .keys{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
  .calc .keys button{background:#333;color:#fff;border:0;border-radius:10px;font:700 20px "Barlow",Arial,sans-serif;padding:12px 0;cursor:pointer}
  .calc .keys button:active{filter:brightness(1.4)}
  .calc .keys .op{background:#4a4a4a}.calc .keys .eq{background:#C1102F}.calc .keys .fn{background:#2a2a2a;color:#FFC23D;font-size:17px}
  .calc .use{width:100%;margin-top:8px;background:#1E7A3C;color:#fff;border:0;border-radius:10px;padding:10px;font:700 17px "Barlow",Arial,sans-serif;cursor:pointer}
  .calc .use:disabled{opacity:.4}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // ---------- parser: numbers, + - * / ^ ( ) unary minus, % (as /100)
  function evaluate(src) {
    const s = src.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/,/g, "").replace(/\s+/g, "");
    let i = 0;
    const peek = () => s[i], take = () => s[i++];
    function num() { const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; return parseFloat(m[0]); }
    function atom() {
      if (peek() === "(") { take(); const v = expr(); if (peek() === ")") take(); return post(v); }
      if (peek() === "-") { take(); return -atom(); }
      if (peek() === "+") { take(); return atom(); }
      return post(num());
    }
    function post(v) { while (peek() === "%") { take(); v = v / 100; } return v; }
    function power() { const b = atom(); if (peek() === "^") { take(); return Math.pow(b, power()); } return b; }
    function term() { let v = power(); while (peek() === "*" || peek() === "/" || peek() === "(" ) { if (peek() === "(") { v *= power(); continue; } const o = take(), r = power(); v = o === "*" ? v * r : v / r; } return v; }
    function expr() { let v = term(); while (peek() === "+" || peek() === "-") { const o = take(), r = term(); v = o === "+" ? v + r : v - r; } return v; }
    if (!s) throw 0; const v = expr(); if (i < s.length || !isFinite(v)) throw 0; return v;
  }
  const fmt = v => { const r = Math.round(v * 1e6) / 1e6; return Math.abs(r) >= 1e12 ? r.toExponential(4) : String(r); };

  const fab = document.createElement("button"); fab.className = "calc-fab"; fab.type = "button"; fab.textContent = "🧮 Calculator"; fab.setAttribute("aria-label", "Open calculator");
  const box = document.createElement("div"); box.className = "calc"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Calculator");
  const KEYS = [["C", "fn"], ["(", "fn"], [")", "fn"], ["^", "fn"], ["⌫", "fn"], ["7"], ["8"], ["9"], ["÷", "op"], ["%", "fn"], ["4"], ["5"], ["6"], ["×", "op"], ["±", "fn"], ["1"], ["2"], ["3"], ["−", "op"], ["Ans", "fn"], ["0"], ["."], ["=", "eq"], ["+", "op"], ["", ""]];
  box.innerHTML = `<div class="top"><span>Calculator</span><button type="button" data-x aria-label="Close calculator">×</button></div>
    <div class="scr"><div class="hist"></div><div class="expr"></div><div class="res"></div></div>
    <div class="keys">${KEYS.map(([k, c]) => k ? `<button type="button" class="${c || ""}" data-k="${k}">${k}</button>` : `<span></span>`).join("")}</div>
    <button type="button" class="use">Use answer ↓</button>`;
  document.body.appendChild(fab); document.body.appendChild(box);
  const E = box.querySelector(".expr"), R = box.querySelector(".res"), Hh = box.querySelector(".hist"), use = box.querySelector(".use");
  let ex = "", last = null, justEq = false;
  const preview = () => { try { R.textContent = ex ? fmt(evaluate(ex)) : ""; } catch (e) { R.textContent = ""; } E.textContent = ex || "0"; use.disabled = R.textContent === "" && last == null; };
  function press(k) {
    if (k === "C") { ex = ""; justEq = false; }
    else if (k === "⌫") { ex = ex.slice(0, -1); justEq = false; }
    else if (k === "=") { try { const v = evaluate(ex); Hh.textContent = ex + " ="; last = v; ex = fmt(v); justEq = true; } catch (e) { R.textContent = "Check it"; return; } }
    else if (k === "±") { ex = ex ? (/^−\(.*\)$/.test(ex) ? ex.slice(2, -1) : "−(" + ex + ")") : "−"; justEq = false; }
    else if (k === "Ans") { if (last == null) return; ex = (justEq ? "" : ex) + fmt(last); justEq = false; }
    else { if (justEq && /[0-9.(]/.test(k)) ex = ""; ex += k; justEq = false; }
    preview();
  }
  box.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.hasAttribute("data-x")) return close(); if (b.dataset.k) press(b.dataset.k); });
  use.onclick = () => { let v; try { v = evaluate(ex); } catch (e) { v = last; } if (v == null) return; const inp = document.getElementById("ans");
    if (inp && !inp.disabled) { inp.value = fmt(Math.round(v * 100) / 100); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.focus({ preventScroll: true }); close(); } };
  function open() { box.hidden = false; fab.hidden = true; preview(); }
  function close() { box.hidden = true; fab.hidden = false; }
  fab.onclick = open;
  document.addEventListener("keydown", e => { if (box.hidden) return; const a = document.activeElement; if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
    const map = { "*": "×", "/": "÷", "-": "−", Enter: "=", Backspace: "⌫", Escape: "C" }; const k = map[e.key] || e.key;
    if (/^[0-9.+()^%]$/.test(k) || ["×", "÷", "−", "=", "⌫", "C"].includes(k)) { e.preventDefault(); press(k); } });
  window.CALC = { evaluate, open, close };
})();
