// Theory Card: shared by the Backtest Lab (student) and the teacher review page.
// cardHTML(c) draws the gallery-walk card; finalHTML(c) adds how the theory performed and the student's reflection.
// c is a plain snapshot built on the student's iPad, so this file needs no engine or market data.
export const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
const money = v => "$" + Math.round(v).toLocaleString("en-US");
const pc = (v, d = 1) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(d) + "%";
const START = 10000;
const MOS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const mon = m => MOS[+m.slice(5) - 1] + " " + m.slice(0, 4);
export const STRESS_SHORT = ["35% crash:", "A friend's stock doubles:", "3 flat years:", "One holding hits half:"];
export const DEBRIEF = ["Would you really have followed your rules through your worst drop? What would have tempted you?", "Did your theory beat just holding the S&P 500? Was it skill, or luck in the years you tested?", "Your rules made trades that cost fees and taxes in real life. Would that change your answer?", "You changed one number and ran it again. What happened, and what does that tell you about trusting a backtest?"];
export const CSS = `/* theory card */
.tcard{background:#fff;color:#111;border-radius:18px;overflow:hidden;box-shadow:0 6px 24px rgba(0,0,0,.12);max-width:1100px;margin:0 auto 14px}
.tc-top{background:#111;color:#fff;display:flex;gap:18px;align-items:center;padding:18px 24px}
.tc-st{flex:none;width:86px;height:86px;border-radius:50%;background:#C1102F;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--display);line-height:1}.tc-st small{font-size:12px;letter-spacing:.12em}.tc-st b{font-size:40px}
.tc-name{font-family:var(--display);font-weight:700;font-size:36px;line-height:1.05}.tc-by{font-size:16px;color:#D6D3D1;margin-top:4px}.tc-tags{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.tc-tags span{background:#C1102F;border-radius:999px;padding:2px 12px;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.tc-body{display:grid;grid-template-columns:1fr 1.25fr;gap:0}
.tc-col{padding:18px 24px}.tc-col+.tc-col{border-left:1px solid #eee}
.tc-h{font-size:12.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#C1102F;margin:14px 0 6px}.tc-h:first-child{margin-top:0}
.tc-quote{font-size:21px;line-height:1.35;font-weight:600}
.tc-own{display:flex;gap:6px;flex-wrap:wrap}.tc-own span{border:1.5px solid #ddd;border-radius:8px;padding:3px 10px;font-size:15px}.tc-own span b{color:#C1102F;font-family:var(--display);margin-right:5px}
.tc-rule{display:grid;grid-template-columns:110px 1fr;gap:10px;padding:8px 0;border-top:1px solid #eee;font-size:17px;line-height:1.35}.tc-rule:first-of-type{border-top:0}.tc-rule b{font-family:var(--display);color:#C1102F;letter-spacing:.05em;font-size:15px;padding-top:2px}
.tc-pledge{background:#FBE7EA;border-radius:12px;padding:12px 16px;font-size:18px;line-height:1.4}.tc-pledge b{color:#C1102F}
.tc-stress{font-size:15px;line-height:1.35}.tc-stress div{padding:5px 0;border-top:1px dashed #e3e3e3}.tc-stress i{color:#666;font-style:normal;font-weight:700}
.tc-foot{background:#111;color:#fff;padding:12px 24px;display:flex;gap:10px 28px;flex-wrap:wrap;align-items:flex-start}.tf small{display:block;font-size:11.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#ff8a9c}.tf b{font-family:var(--display);font-size:24px;font-weight:700;line-height:1.1}.tf.wide{flex:1;min-width:240px}.tf.wide span{font-size:16px;line-height:1.35}
.tcard em{color:#999;font-style:italic;font-weight:400}
@media(max-width:820px){.tc-body{grid-template-columns:1fr}.tc-col+.tc-col{border-left:0;border-top:1px solid #eee}}

.tf-res{padding:16px 24px;border-bottom:1px solid #eee}
.tf-verdict{font-family:var(--display,Arial);font-size:24px;font-weight:700;margin-bottom:10px}
.tf-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px}
.tf-tile{border:1px solid #eee;border-radius:10px;padding:8px 12px}.tf-tile.dk{background:#111;color:#fff;border-color:#111}
.tf-tile .k{font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.75}.tf-tile .v{font-family:var(--display,Arial);font-size:28px;font-weight:700;line-height:1.1}.tf-tile .s{font-size:13px;opacity:.8}
.tf-pos{color:#1E7A3C}.tf-neg{color:#B3261E}.tf-tile.dk .tf-pos{color:#7EE2A0}.tf-tile.dk .tf-neg{color:#FF8A99}
.tf-pred{width:100%;border-collapse:collapse;font-size:14.5px;margin-top:8px}.tf-pred td,.tf-pred th{padding:4px 8px;border-bottom:1px solid #eee;text-align:left}.tf-pred th{font-size:11.5px;text-transform:uppercase;letter-spacing:.06em;color:#666}
.tf-ref{padding:14px 24px;border-top:1px solid #eee}.tf-ref .q{font-weight:700;font-size:14.5px;margin-top:8px}.tf-ref .a{font-size:16px;line-height:1.4;white-space:pre-wrap}
.tf-legend{display:flex;gap:16px;font-size:13px;margin:2px 0 0 6px;color:#333}.tf-legend i{display:inline-block;width:18px;height:4px;border-radius:2px;margin-right:6px;vertical-align:middle}
@media(max-width:820px){.tf-tiles{grid-template-columns:1fr 1fr}}
`;
export function cardHTML(c) {
  const pb = { yes: "beat", no: "not beat", same: "about tie" }[c.pred.beat];
  return `<div class="tcard"><div class="tc-top"><div class="tc-st"><small>STATION</small><b>${esc(c.station || "?")}</b></div>
    <div style="flex:1"><div class="tc-name">${esc(c.name || "My Theory")}</div><div class="tc-by">by ${esc(c.who)}${c.legend ? ` · borrowing from ${esc(c.legend)}` : ""}</div><div class="tc-tags">${(c.fams || []).map(f => `<span>${esc(f)}</span>`).join("")}</div></div></div>
    <div class="tc-body"><div class="tc-col">
      <div class="tc-h">I believe</div><div class="tc-quote">"${esc(c.belief)}"</div>
      ${c.leftOut ? `<div class="tc-h">What I'm leaving out from ${esc((c.legends && c.legends.length ? c.legends : [c.legend || "the legend"]).map(l => l.split(" ").pop()).join(" and "))}</div><div style="font-size:16px">${esc(c.leftOut)}</div>` : ""}
      <div class="tc-h">What I can own</div><div class="tc-own">${c.own.map(([T, n]) => `<span><b>${esc(T)}</b>${esc(n === T ? "" : n)}</span>`).join("")}<span><b>$</b>Money market</span></div>
      <div class="tc-h">My pledge</div><div class="tc-pledge"><b>I will never</b> ${c.never ? esc(c.never) : `<em>(not written yet)</em>`}<br><b>even if</b> ${c.evenIf ? esc(c.evenIf) : `<em>(not written yet)</em>`}</div></div>
    <div class="tc-col"><div class="tc-h">My rules</div>${c.rules.map(([k, t]) => `<div class="tc-rule"><b>${esc(k)}</b><span>${esc(t)}</span></div>`).join("")}
      <div class="tc-h">Stress test: what my rules say</div><div class="tc-stress">${STRESS_SHORT.map((q, i) => `<div><i>${q}</i> ${c.stress[i] ? esc(c.stress[i]) : `<em>(not answered yet)</em>`}</div>`).join("")}</div></div></div>
    <div class="tc-foot"><div class="tf"><small>I predict it will</small><b>${esc(pb ? pb[0].toUpperCase() + pb.slice(1) : "?")} the S&amp;P 500</b></div><div class="tf"><small>Worst drop</small><b>${c.pred.dd !== "" && c.pred.dd != null ? esc(c.pred.dd) + "%" : "?"}</b></div><div class="tf"><small>Trades in 10 years</small><b>${c.pred.trades !== "" && c.pred.trades != null ? esc(c.pred.trades) : "?"}</b></div>${c.risk ? `<div class="tf wide"><small>Biggest risk</small><span>${esc(c.risk)}</span></div>` : ""}</div></div>`;
}
export function finalHTML(c) {
  const list = (c.results && c.results.length ? c.results : c.res ? [c.res] : []);
  if (!list.length) return cardHTML(c);
  const lab = { yes: "Yes", no: "No", same: "About the same" };
  const card = cardHTML(c);
  const block = r => {
    const diff = r.end - r.b.end, beat = Math.abs(diff) < r.b.end * 0.03 ? "same" : diff > 0 ? "yes" : "no", yrs = r.years || Math.round((r.months.length - 1) / 12);
    const verdict = { yes: `Beat the S&P 500 by ${money(diff)}`, no: `The S&P 500 won by ${money(-diff)}`, same: "About even with the S&P 500" }[beat];
    const prox = r.proxied && Object.keys(r.proxied).length ? `<div style="font-size:12.5px;color:#666;margin-top:4px">Before they existed, ${Object.entries(r.proxied).map(([T, p]) => `${esc(T)} uses ${esc(p.proxy)} (until ${esc(mon(p.until))})`).join(" and ")}.</div>` : "";
    return `<div class="tf-res"><div class="tc-h">How it performed over ${yrs} years · ${esc(mon(r.months[0]))} to ${esc(mon(r.months.at(-1)))}${r.mock ? " · SAMPLE DATA" : ""}</div>
    <div class="tf-verdict">${esc(verdict)}</div>
    <div class="tf-tiles"><div class="tf-tile dk"><div class="k">$10,000 became</div><div class="v">${money(r.end)}</div><div class="s"><span class="${r.total >= 0 ? "tf-pos" : "tf-neg"}">${pc(r.total, 0)}</span> · ${pc(r.cagr)} a year</div></div>
      <div class="tf-tile"><div class="k">S&amp;P 500 became</div><div class="v">${money(r.b.end)}</div><div class="s">${pc(r.b.total, 0)} · ${pc(r.b.cagr)} a year</div></div>
      <div class="tf-tile"><div class="k">Worst drop</div><div class="v tf-neg">−${r.dd.toFixed(0)}%</div><div class="s">${esc(mon(r.ddFrom))} to ${esc(mon(r.ddTo))} · S&amp;P −${r.b.dd.toFixed(0)}%</div></div>
      <div class="tf-tile"><div class="k">Trades</div><div class="v">${r.trades}</div><div class="s">invested ${r.invested.toFixed(0)}% of the time</div></div></div>
    ${chartSVG(r, c.name || "My theory")}${prox}
    <table class="tf-pred"><tr><th></th><th>Predicted (10 years)</th><th>Actual</th></tr><tr><td>Beat the S&amp;P 500?</td><td>${lab[c.pred.beat] || "–"}</td><td><b>${lab[beat]}</b></td></tr>
      <tr><td>Worst drop</td><td>${c.pred.dd !== "" && c.pred.dd != null ? esc(c.pred.dd) + "%" : "–"}</td><td><b>${r.dd.toFixed(0)}%</b></td></tr><tr><td>Trades</td><td>${c.pred.trades !== "" && c.pred.trades != null ? esc(c.pred.trades) : "–"}</td><td><b>${r.trades}</b></td></tr>${c.pred.why ? `<tr><td>My reason</td><td colspan="2">${esc(c.pred.why)}</td></tr>` : ""}
      ${r.best ? `<tr><td>Best / worst full year</td><td colspan="2">${r.best.y} (${pc(r.best.r)}) / ${r.worst.y} (${pc(r.worst.r)})</td></tr>` : ""}</table></div>`;
  };
  const results = list.map(block).join("");
  const ref = c.debrief && c.debrief.some(Boolean) ? `<div class="tf-ref"><div class="tc-h">Reflection</div>${DEBRIEF.map((q, i) => `<div class="q">${i + 1}. ${esc(q)}</div><div class="a">${esc(c.debrief[i] || "(not answered)")}</div>`).join("")}
    ${c.loophole || c.fix ? `<div class="q">Loophole a classmate found, and my fix</div><div class="a">${esc(c.loophole || "–")}${c.fix ? "\nFix: " + esc(c.fix) : ""}</div>` : ""}</div>` : "";
  // results go right under the header
  const i = card.indexOf('<div class="tc-body">');
  return card.slice(0, i) + results + card.slice(i).replace(/<\/div>$/, ref + "</div>");
}
export function chartSVG(res, label) {
  const W = 1000, H = 340, pl = 64, pr = 16, pt = 14, pb = 34, all = [...res.values, ...res.bench], lo = Math.min(...all) * 0.95, hi = Math.max(...all) * 1.03;
  const x = i => pl + i / (res.values.length - 1) * (W - pl - pr), y = v => pt + (1 - (v - lo) / (hi - lo)) * (H - pt - pb);
  const path = v => v.map((p, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p).toFixed(1)).join("");
  const ticks = []; const step = (hi - lo) > 30000 ? 10000 : (hi - lo) > 12000 ? 5000 : 2000; for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(t);
  const yrs = res.months.map((m, i) => [m, i]).filter(([m]) => m.endsWith("-01"));
  const i0 = res.months.indexOf(res.ddFrom), i1 = res.months.indexOf(res.ddTo);
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Growth of $10,000: your theory vs. the S&P 500">
    ${i1 > i0 ? `<rect x="${x(i0)}" y="${pt}" width="${x(i1) - x(i0)}" height="${H - pt - pb}" fill="#B3261E" opacity=".08"/><text x="${(x(i0) + x(i1)) / 2}" y="${pt + 14}" font-size="12" text-anchor="middle" fill="#B3261E" font-family="Arial">worst drop</text>` : ""}
    ${ticks.map(t => `<line x1="${pl}" x2="${W - pr}" y1="${y(t)}" y2="${y(t)}" stroke="#e5e5e5"/><text x="${pl - 8}" y="${y(t) + 4}" font-size="12" text-anchor="end" fill="#666" font-family="Arial">$${(t / 1000).toFixed(0)}k</text>`).join("")}
    ${yrs.map(([m, i]) => `<text x="${x(i)}" y="${H - 12}" font-size="12" text-anchor="middle" fill="#666" font-family="Arial">${m.slice(0, 4)}</text>`).join("")}
    <line x1="${pl}" x2="${W - pr}" y1="${y(START)}" y2="${y(START)}" stroke="#999" stroke-dasharray="4 4"/>
    <path d="${path(res.bench)}" fill="none" stroke="#9A9A9A" stroke-width="2.5"/>
    <path d="${path(res.values)}" fill="none" stroke="#C1102F" stroke-width="3.5"/>
    <text x="${x(res.values.length - 1) - 4}" y="${y(res.values.at(-1)) - 8}" font-size="13" font-weight="700" text-anchor="end" fill="#C1102F" font-family="Arial">${money(res.end)}</text>
    <text x="${x(res.bench.length - 1) - 4}" y="${y(res.bench.at(-1)) + (res.bench.at(-1) > res.values.at(-1) ? -8 : 18)}" font-size="13" text-anchor="end" fill="#666" font-family="Arial">${money(res.b.end)}</text></svg>
    <div class="tf-legend"><span><i style="background:#C1102F"></i>${esc(label)}</span><span><i style="background:#9A9A9A"></i>Just holding the S&amp;P 500</span></div>`;
}