// Feature extraction for the chord model: the listener's own view of each strum (smoothed chroma, bass chroma, voted lowest note)
// at a few moments after the strum, as the live listener would see it.
const path = require('path');
const T = require(path.resolve(process.argv[2] || '../theory.js'));
const fs = require('fs');
const dec = (b) => { b = Buffer.from(b, 'base64'); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const out = [];
for (const set of ['', 'more', 'slash']) {
  const tests = require(set ? './strums-' + set + '.json' : './strums.json');
  tests.forEach((t, ti) => {
    const x = dec(t.x), sr = t.sr;
    const win = Math.round(sr * 0.375), hop = Math.round(sr * 0.09);
    const ema = new Float64Array(12), emaB = new Float64Array(12), lowV = new Float64Array(12);
    let k = 0;
    for (let end = hop; end <= x.length; end += hop, k++) {
      const d = T.downTo11k(x.subarray(Math.max(0, end - win), end), sr);
      const f = T.chromaFrame(d.x, d.sr, Math.max(0, d.x.length - T.CHROMA_N), 0);
      for (let i = 0; i < 12; i++) { ema[i] = 0.55 * ema[i] + 0.45 * f.chroma[i]; emaB[i] = 0.55 * emaB[i] + 0.45 * f.bass[i]; lowV[i] *= 0.6; }
      if (f.lowest >= 0 && f.rms > 0.004) lowV[f.lowest] += 0.4;
      const tsec = end / sr;
      // from just after the strum until it has rung a while
      if (tsec >= 0.45 && tsec <= 1.5 && k % 2 === 0) {
        let lw = -1, lb = 0; for (let i = 0; i < 12; i++) if (lowV[i] > lb) { lb = lowV[i]; lw = i; }
        out.push({ set: set || 'main', inst: t.inst, id: set + ti, root: t.root, sym: t.sym, bass: t.bass, c: Array.from(ema), b: Array.from(emaB), low: lb > 0.45 ? lw : -1, rms: f.rms, t: tsec });
      }
    }
  });
}
fs.writeFileSync(path.join(__dirname, 'feats.json'), JSON.stringify(out));
console.log('samples', out.length);
