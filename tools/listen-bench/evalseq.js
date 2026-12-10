// chord changes: strums one after another, the previous chord still ringing; what does the listener show during each chord?
const path = require('path');
const T = require(path.resolve(process.argv[2]));
const tests = require('./strums.json').filter((t) => !process.env.SIMPLESET || ['', 'm', '7', 'm7'].includes(t.sym));
const dec = (b) => { b = Buffer.from(b, 'base64'); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
let seed = 9; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const ONSET = !!process.env.ONSET, NEWAPI = T.hearChord.length >= 5;
let ok = 0, tot = 0, flick = 0;
for (let clip = 0; clip < 30; clip++) {
  const pick = []; for (let k = 0; k < 6; k++) pick.push(tests[Math.floor(rnd() * tests.length)]);
  const sr = pick[0].sr, step = Math.round(sr * 1.25);
  const x = new Float32Array(step * 6 + sr * 2);
  pick.forEach((t, k) => { const p = dec(t.x); for (let i = 0; i < p.length; i++) x[k * step + i] += p[i]; });
  const win = Math.round(sr * 0.375), hop = Math.round(sr * 0.09);
  const LS = { cand: null, candN: 0, cur: null, ema: new Float64Array(12), emaB: new Float64Array(12), lowV: new Float64Array(12), onAgo: 9 };
  const shown = [];
  for (let end = hop; end <= x.length; end += hop) {
    let buf = x.subarray(Math.max(0, end - win), end);
    if (ONSET) {
      let a = 0, b = 0; for (let i = buf.length - hop; i < buf.length; i++) a += buf[i] * buf[i]; for (let i = buf.length - 2 * hop; i < buf.length - hop; i++) b += buf[i] * buf[i];
      if (a > 2.2 * b && a / hop > 1e-5) { LS.onAgo = 0; LS.ema.fill(0); LS.emaB.fill(0); LS.lowV.fill(0); } else LS.onAgo += hop;
      if (LS.onAgo + hop < buf.length) { buf = Float32Array.from(buf); buf.fill(0, 0, buf.length - LS.onAgo - hop); }
    }
    const d = T.downTo11k(buf, sr);
    const f = T.chromaFrame(d.x, d.sr, Math.max(0, d.x.length - T.CHROMA_N), 0);
    for (let i = 0; i < 12; i++) { LS.ema[i] = 0.55 * LS.ema[i] + 0.45 * f.chroma[i]; LS.emaB[i] = 0.55 * LS.emaB[i] + 0.45 * f.bass[i]; }
    for (let i = 0; i < 12; i++) LS.lowV[i] *= 0.6; if (f.lowest >= 0) LS.lowV[f.lowest] += 0.4;
    let lw = -1, lb = 0; for (let i = 0; i < 12; i++) if (LS.lowV[i] > lb) { lb = LS.lowV[i]; lw = i; }
    const h = NEWAPI ? T.hearChord(LS.ema, LS.emaB, f.rms, null, lb > 0.45 ? lw : -1, null, lb > (+process.env.SURE || 0.8)) : T.hearChord(LS.ema, LS.emaB, f.rms, null);
    if (h && h.score >= 0.72) { const id = h.root + ':' + h.sym; if (LS.cand === id) LS.candN++; else { LS.cand = id; LS.candN = 1; } if (LS.candN >= 3 && LS.cur !== id) { LS.cur = id; shown.push({ t: end / sr, id }); } }
  }
  pick.forEach((t, k) => {
    const at = (k * step) / sr + 1.0;
    const s = shown.filter((z) => z.t <= at).pop();
    tot++; if (s && s.id === t.root + ':' + t.sym) ok++; else if (process.env.SHOW) console.log((t.sym || 'maj'), '->', s ? (() => { const [r, rest] = s.id.split(':'); return '+' + ((+r - t.root + 12) % 12) + ' ' + (rest || 'maj'); })() : 'none');
    flick += shown.filter((z) => z.t > (k * step) / sr && z.t <= (k * step) / sr + 1.25).length - 1;
  });
}
console.log('chord changes: right 1 s after each strum', ok, '/', tot, (100 * ok / tot).toFixed(1) + '% | extra name changes', flick);
