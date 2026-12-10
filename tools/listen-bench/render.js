// Renders strummed chords with the site's recorded guitars (real samples) into WAV-like float arrays for testing
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const SND = '/home/claude/fretboard-library/snd/';
const THEORY = fs.readFileSync(path.join(__dirname, '..', 'theory.js'), 'utf8');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.route('**/*', (r) => {
    const u = r.request().url();
    if (u.startsWith('http://bench/snd/')) return r.fulfill({ body: fs.readFileSync(SND + u.slice('http://bench/snd/'.length)) });
    if (u === 'http://bench/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset="utf-8"></head><body><script>' + THEORY + '</script></body></html>' });
    return r.abort();
  });
  await p.goto('http://bench/');
  const insts = (process.argv[2] || 'steel,nylon,clean').split(',');
  const SET = process.argv[3] || 'main';
  const out = await p.evaluate(async ([insts, SET]) => {
    let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const SR = 22050;
    const syms = SET === 'more' ? ['°', '°7', 'm7♭5', '+', '6', 'm6', '7sus4'] : SET === 'slash' ? ['', 'm'] : ['', 'm', '7', 'maj7', 'm7', 'sus4', 'sus2', '9', 'maj9', 'm9'];
    // slash chords: the chord with another note in the bass (C/E, C/G, A/B, C/B♭; Am/C, Am/E, Am/G)
    const BASSES = { '': [4, 7, 2, 10], m: [3, 7, 10] };
    const NAMES = SHARP_NAMES;
    const tests = [];
    for (const inst of insts) {
      const idx = (await (await fetch('snd/' + inst + '.json')).json()).notes;
      const ab = await (await fetch('snd/' + inst + '.mp3')).arrayBuffer();
      const b8 = new Uint8Array(ab, 0, 10);
      const base = b8[0] === 0x49 && b8[1] === 0x44 && b8[2] === 0x33 ? 10 + (((b8[6] & 0x7f) << 21) | ((b8[7] & 0x7f) << 14) | ((b8[8] & 0x7f) << 7) | (b8[9] & 0x7f)) + (b8[5] & 0x10 ? 10 : 0) : 0;
      const oc = new OfflineAudioContext(1, SR, SR);
      const cache = {};
      const note = async (m) => {
        if (cache[m]) return cache[m];
        const e = idx[String(m)]; if (!e) return null;
        const buf = await oc.decodeAudioData(ab.slice(base + e[0], base + e[0] + e[1]));
        const d = buf.getChannelData(0);
        // skip the lead-in silence
        let mx = 0; for (let i = 0; i < Math.min(d.length, SR * 0.6); i++) mx = Math.max(mx, Math.abs(d[i]));
        let i0 = 0; while (i0 < d.length && Math.abs(d[i0]) < mx * 0.08) i0++;
        cache[m] = { d: d.subarray(Math.max(0, i0 - 100)), sr: buf.sampleRate };
        return cache[m];
      };
      for (let root = 0; root < 12; root++) for (const sym of syms) for (const bi of (SET === 'slash' ? BASSES[sym] : [null])) {
        const qi = ARP_ENTRIES.findIndex((e) => e.sym === sym);
        const ch = qi >= 0 ? pickerChord(qi, root, false) : null;
        if (!ch || ch.tones[0].pc !== root) continue;
        let shapes = [];
        try {
          // keep shapes that really sound the chord: root, 3rd, 7th and 9th all there for the 9th chords
          const need = sym.indexOf('9') >= 0 ? [ch.tones[0].pc, ch.tones[1].pc, ch.tones[3].pc, ch.tones[4].pc] : [];
          const bass = bi === null ? undefined : (root + bi) % 12;
          const lowOf = (sh) => { const s0 = sh.frets.findIndex((f) => f >= 0); return (OPEN[s0] + sh.frets[s0]) % 12; };
          shapes = chordShapes(ch.tones, 4, bass).list.filter((sh) => need.every((pc) => sh.frets.some((f, s) => f >= 0 && (OPEN[s] + f) % 12 === pc)))
            .filter((sh) => lowOf(sh) === (bass === undefined ? root : bass)).slice(0, 2);
        } catch (e) {}
        for (const sh of shapes) {
          const len = Math.floor(SR * 1.6);
          const x = new Float32Array(len);
          const t0 = Math.floor(SR * 0.15);
          const gap = 0.008 + rnd() * 0.02, up = rnd() < 0.25;
          const strs = []; sh.frets.forEach((f, s) => { if (f >= 0) strs.push(OPEN[s] + f); });
          if (up) strs.reverse();
          for (let k = 0; k < strs.length; k++) {
            const n = await note(strs[k]); if (!n) continue;
            const st = t0 + Math.floor(k * gap * SR), v = 0.6 + rnd() * 0.5;
            const step = n.sr / SR;
            for (let i = 0; st + i < len; i++) { const j = Math.floor(i * step); if (j >= n.d.length) break; x[st + i] += n.d[j] * v; }
          }
          // a little room noise
          for (let i = 0; i < len; i++) x[i] += (rnd() - 0.5) * 0.004;
          const u8 = new Uint8Array(x.buffer); let bin = ''; for (let i = 0; i < u8.length; i += 8192) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
          tests.push({ inst, name: NAMES[root] + sym + (bi === null ? '' : '/' + NAMES[(root + bi) % 12]), root, sym, bass: bi === null ? undefined : (root + bi) % 12, frets: sh.frets.join(','), sr: SR, x: btoa(bin) });
        }
      }
    }
    return tests;
  }, [insts, SET]);
  fs.writeFileSync(path.join(__dirname, SET === 'main' ? 'strums.json' : 'strums-' + SET + '.json'), JSON.stringify(out));
  console.log('rendered', out.length, 'strums');
  await b.close();
})();
