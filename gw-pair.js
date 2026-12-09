// Gallery Walk pairing. Pure function, shared by the host screen and the tests.
// Everyone moves at once: in each round, the student at position i visits the station at position (i + offset) mod N.
// So every station gets exactly one visitor per round, nobody visits themselves, and nobody sees the same theory twice.
// Offsets are spread across the room and chosen to pair students from different investing families when possible.
export function rotation(players, rounds) {
  const P = [...players].sort((a, b) => a.station - b.station), N = P.length;
  if (N < 2) return [];
  const R = Math.min(rounds, N - 1);
  const fam = p => (p.fams || []).map(String);
  const diff = off => P.reduce((s, p, i) => { const q = P[(i + off) % N], a = fam(p), b = fam(q); return s + (a.length && b.length && !a.some(f => b.includes(f)) ? 1 : 0); }, 0);
  const used = new Set(), offs = [];
  for (let k = 1; k <= R; k++) {
    const ideal = Math.round(k * N / (R + 1)), win = Math.max(1, Math.floor(N / (2 * (R + 1))));
    let best = null;
    for (let o = 1; o < N; o++) {
      if (used.has(o)) continue;
      const dist = Math.min(Math.abs(o - ideal), N - Math.abs(o - ideal)), inWin = dist <= win;
      const score = [inWin ? 1 : 0, inWin ? diff(o) : 0, -dist];
      if (!best || score[0] > best.s[0] || (score[0] === best.s[0] && (score[1] > best.s[1] || (score[1] === best.s[1] && score[2] > best.s[2])))) best = { o, s: score };
    }
    used.add(best.o); offs.push(best.o);
  }
  return offs.map(o => P.map((p, i) => ({ from: p, to: P[(i + o) % N] })));
}
