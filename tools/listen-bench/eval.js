// Plays every rendered strum through the live listener's pipeline and counts how often it names the right chord
const path = require('path');
const T = require(path.resolve(process.argv[2] || '../theory.js'));
const tests = require(process.env.BENCH ? './strums-' + process.env.BENCH + '.json' : './strums.json');
const N = T.SHARP_NAMES;
function decode(b64) { const b = Buffer.from(b64, 'base64'); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); }
function live(x, sr) {
  const win = Math.round(sr * 0.375), hop = Math.round(sr * 0.09);
  const LS = { ema: null, emaB: null, cand: null, candN: 0, cur: null };
  const opts = T.HEAR_OPTS ? {} : undefined;
  let st = T.listenState ? T.listenState() : null;
  for (let end = hop; end <= x.length; end += hop) {
    const buf = x.subarray(Math.max(0, end - win), end);
    let h;
    if (T.listenStep) h = T.listenStep(st, buf, sr);
    else {
      const d = T.downTo11k(buf, sr);
      const f = T.chromaFrame(d.x, d.sr, Math.max(0, d.x.length - T.CHROMA_N), LS.tune || 0);
      if (f.rms > 0.01) { LS.tS = 0.92 * (LS.tS || 0) + f.ts; LS.tC = 0.92 * (LS.tC || 0) + f.tc; LS.tune = T.tuneFrom(LS.tS, LS.tC); }
      if (!LS.ema) { LS.ema = new Float64Array(12); LS.emaB = new Float64Array(12); }
      for (let i = 0; i < 12; i++) { LS.ema[i] = 0.55 * LS.ema[i] + 0.45 * f.chroma[i]; LS.emaB[i] = 0.55 * LS.emaB[i] + 0.45 * f.bass[i]; }
      LS.lowV = LS.lowV || new Float64Array(12);
      for (let i = 0; i < 12; i++) LS.lowV[i] *= 0.6;
      if (f.lowest >= 0) LS.lowV[f.lowest] += 0.4;
      let lw = -1, lb = 0; for (let i = 0; i < 12; i++) if (LS.lowV[i] > lb) { lb = LS.lowV[i]; lw = i; }
      if (process.env.LOWW && T.HEAR_LOW) T.HEAR_LOW.w = +process.env.LOWW;
      if (process.env.HS && T.HEAR_SLASH) Object.assign(T.HEAR_SLASH, JSON.parse(process.env.HS));
      if (process.env.HX && T.HEAR_X) Object.assign(T.HEAR_X, JSON.parse(process.env.HX));
      if (process.env.H7 && T.HEAR_7) { const [a, b2, c2] = process.env.H7.split(',').map(Number); Object.assign(T.HEAR_7, { b7: a, maj7: b2, m7: c2 }); }
      h = T.hearChord(LS.ema, LS.emaB, f.rms, null, lb > (+process.env.LOWV || 0.45) ? lw : -1, process.env.SIMPLE ? new Set(['', 'm', '7', 'm7']) : null, lb > (+process.env.SURE || 0.8));
    }
    if (!h || h.score < 0.72) { LS.cand = null; LS.candN = 0; continue; }
    const id = h.root + ':' + h.sym + (h.bass !== undefined ? '/' + h.bass : '');
    if (LS.cand === id) LS.candN++; else { LS.cand = id; LS.candN = 1; }
    if (LS.candN >= 3 && !LS.cur) LS.cur = { id, t: end / sr, h };
    if (LS.candN >= 3) LS.fin = { id, t: end / sr, h };
  }
  if (process.env.FINAL) return LS.fin || LS.cur;
  return LS.cur;
}
let ok = 0, okRoot = 0, none = 0, okChord = 0, okNotes = 0;
const pcsOf = (root, sym) => { const qi = T.ARP_ENTRIES.findIndex((e) => e.sym === sym); if (qi < 0) return ''; return Array.from(new Set(T.pickerChord(qi, root, false).tones.map((x) => x.pc))).sort((a, b) => a - b).join(','); };
const sound = (root, sym, bass) => pcsOf(root, sym) + '|' + (bass === undefined ? root : bass);
const conf = {}, byType = {}, byInst = {};
tests.forEach((t) => {
  const r = live(decode(t.x), t.sr);
  const want = t.root + ':' + t.sym + (t.bass !== undefined ? '/' + t.bass : '');
  const got = r ? r.id : 'none';
  const good = got === want;
  if (good) ok++;
  if (r && +got.split(':')[0] === t.root) okRoot++;
  if (r && got.split('/')[0] === want.split('/')[0]) okChord = (okChord || 0) + 1;
  if (r) { const [gr, rest] = got.split(':'); const [gs, gb] = rest.split('/'); if (sound(+gr, gs, gb === undefined ? undefined : +gb) === sound(t.root, t.sym, t.bass) || good) okNotes++; }
  if (!r) none++;
  const tk = (t.sym || 'maj') + (t.bass !== undefined ? '/' + ((t.bass - t.root + 12) % 12) : ''); byType[tk] = byType[tk] || [0, 0]; byType[tk][1]++; if (good) byType[tk][0]++;
  byInst[t.inst] = byInst[t.inst] || [0, 0]; byInst[t.inst][1]++; if (good) byInst[t.inst][0]++;
  if (!good) { const k = (t.sym || 'maj') + (t.bass !== undefined ? '/' + ((t.bass - t.root + 12) % 12) : '') + ' -> ' + (r ? (() => { const [rr, ss] = got.split(':'); const iv = ((+rr - t.root) + 12) % 12; return (iv ? '+' + iv + ' ' : '') + (ss || 'maj'); })() : 'none'); conf[k] = (conf[k] || 0) + 1; }
});
const pct = (a, b) => (100 * a / b).toFixed(1) + '%';
console.log('exact', pct(ok, tests.length), '| same notes and bass', pct(okNotes, tests.length), '| right chord ignoring bass', pct(okChord, tests.length), '| right root', pct(okRoot, tests.length), '| no answer', none, '/', tests.length);
console.log('by type', Object.entries(byType).map(([k, [a, b]]) => k + ' ' + pct(a, b)).join('  '));
console.log('by guitar', Object.entries(byInst).map(([k, [a, b]]) => k + ' ' + pct(a, b)).join('  '));
console.log('top mistakes', Object.entries(conf).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => k + ' ×' + v).join(' | '));
