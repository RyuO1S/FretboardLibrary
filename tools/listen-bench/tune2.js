const T = require('../theory.js');

const S = require('./feats.json').filter((s) => s.t >= 0.9 && s.t <= 1.3);
function acc(set) {
  let ok = 0, n = 0; const by = {};
  S.forEach((s) => {
    if (s.set !== set) return;
    const h = T.hearChord(s.c, s.b, 0.02, null, s.low, null);
    const good = h && h.root === s.root && h.sym === s.sym && h.bass === s.bass;
    n++; if (good) ok++;
    const k = (s.sym || 'maj') + (s.bass !== undefined ? '/' + ((s.bass - s.root + 12) % 12) : ''); by[k] = by[k] || [0, 0]; by[k][1]++; if (good) by[k][0]++;
  });
  return (100 * ok / n).toFixed(1) + '%  ' + Object.entries(by).map(([k, [a, b]]) => k + ' ' + Math.round(100 * a / b)).join(' ');
}
const cfg = JSON.parse(process.argv[2] || '{}');
Object.assign(T.HEAR_SLASH, cfg);
for (const set of ['main', 'more', 'slash']) console.log(set.padEnd(6), acc(set));
