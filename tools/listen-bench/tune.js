// quick tuning of the note-check thresholds on stored listener snapshots (settled part of each strum)
const T = require('../theory.js');
const S = require('./feats.json').filter((s) => s.t >= 0.9 && s.t <= 1.3);
const setOf = (s) => s.set;
function acc(filter) {
  let ok = 0, n = 0; const by = {};
  S.forEach((s) => {
    if (filter && !filter(s)) return;
    const h = T.hearChord(s.c, s.b, Math.max(s.rms, 0.01), null, s.low, null);
    const good = h && h.root === s.root && h.sym === s.sym && (s.set === 'slash' ? true : h.bass === undefined);
    n++; if (good) ok++;
    const k = s.set + ':' + (s.sym || 'maj'); by[k] = by[k] || [0, 0]; by[k][1]++; if (good) by[k][0]++;
  });
  return { a: ok / n, by };
}
const objective = () => { const m = acc((s) => s.set === 'main').a, o = acc((s) => s.set === 'more').a; return 0.6 * m + 0.4 * o; };
Object.assign(T.HEAR_SLASH, { bassShare: 2 });   // tune the chord types with slash detection off
const keys = Object.keys(T.HEAR_X);
let best = objective();
console.log('start', best.toFixed(4), JSON.stringify(T.HEAR_X));
for (let round = 0; round < 3; round++) {
  for (const k of keys) {
    for (const d of [-0.15, -0.08, -0.04, 0.04, 0.08, 0.15]) {
      const old = T.HEAR_X[k];
      T.HEAR_X[k] = Math.max(0.05, +(old + d).toFixed(3));
      const v = objective();
      if (v > best + 1e-4) { best = v; } else T.HEAR_X[k] = old;
    }
  }
  console.log('round', round, best.toFixed(4), JSON.stringify(T.HEAR_X));
}
const r = acc();
console.log(Object.entries(r.by).map(([k, [a, b]]) => k + ' ' + Math.round(100 * a / b)).join(' '));
