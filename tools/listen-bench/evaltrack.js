const path = require('path');
const T = require(path.resolve(process.argv[2]));
const tests = require('./strums.json');
const dec = (b) => { b = Buffer.from(b, 'base64'); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
let ok = 0, tot = 0;
for (let clip = 0; clip < 40; clip++) {
  const pick = []; for (let k = 0; k < 6; k++) pick.push(tests[Math.floor(rnd() * tests.length)]);
  const sr = pick[0].sr, parts = pick.map((t) => dec(t.x));
  const x = new Float32Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; parts.forEach((p) => { x.set(p, o); o += p.length; });
  const tr = T.chordTrack(x, sr, {});
  pick.forEach((t, k) => {
    const mid = (k + 0.6) * 1.6;
    const seg = tr.segments.find((s) => s.start <= mid && s.end >= mid);
    tot++; if (seg && seg.root === t.root && seg.sym === t.sym) ok++;
  });
}
console.log('clip reading: chord right at the middle of each strum', ok, '/', tot, (100 * ok / tot).toFixed(1) + '%');
