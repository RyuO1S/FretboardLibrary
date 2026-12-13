/* Music theory engine: spelling, library entries, fretboard dots, drop voicings */
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const SHARP_NAMES = ['C', 'C\u266f', 'D', 'D\u266f', 'E', 'F', 'F\u266f', 'G', 'G\u266f', 'A', 'A\u266f', 'B'];
const FLAT_NAMES = ['C', 'D\u266d', 'D', 'E\u266d', 'E', 'F', 'G\u266d', 'G', 'A\u266d', 'A', 'B\u266d', 'B'];
const OPEN = [40, 45, 50, 55, 59, 64]; // low E to high E (MIDI)
const STRING_NAMES = ['E', 'A', 'D', 'G', 'B', 'E'];
const MAX_FRET = 22;

function accStr(n) {
  return n === 0 ? '' : n > 0 ? '\u266f'.repeat(n) : '\u266d'.repeat(-n);
}

function parseNoteName(name) {
  const li = LETTERS.indexOf(name[0]);
  let acc = 0;
  for (const ch of name.slice(1)) {
    if (ch === '\u266f' || ch === '#') acc++;
    else if (ch === '\u266d' || ch === 'b') acc--;
  }
  return { li, acc, pc: (((LETTER_PC[li] + acc) % 12) + 12) % 12 };
}

function parseLabel(label) {
  const m = /^(bb|b|#)?(\d+)$/.exec(label);
  const acc = !m[1] ? 0 : m[1] === '#' ? 1 : m[1] === 'b' ? -1 : -2;
  const deg = +m[2];
  const semis = MAJOR[(deg - 1) % 7] + 12 * Math.floor((deg - 1) / 7) + acc;
  return { acc, deg, semis };
}

function spell(rootName, label) {
  const r = parseNoteName(rootName);
  const l = parseLabel(label);
  const letterIdx = (r.li + l.deg - 1) % 7;
  const pc = (((r.pc + l.semis) % 12) + 12) % 12;
  let off = (((pc - LETTER_PC[letterIdx]) % 12) + 12) % 12;
  if (off > 6) off -= 12;
  return { name: LETTERS[letterIdx] + accStr(off), pc, label, semis: l.semis };
}

function fmtLabel(label) {
  return label.replace(/bb/, '\u266d\u266d').replace(/b/, '\u266d').replace(/#/, '\u266f');
}

/* ---------- Library ---------- */
const ENTRIES = [];
function add(group, name, f, o) {
  ENTRIES.push(Object.assign({ id: 'e' + ENTRIES.length, group, name, f, kind: 'scale', sym: '' }, o || {}));
}

// Scales
add('Scales', 'Major (Ionian)', '1 2 3 4 5 6 7');
add('Scales', 'Natural minor (Aeolian)', '1 2 b3 4 5 b6 b7');
add('Scales', 'Harmonic minor', '1 2 b3 4 5 b6 7');
add('Scales', 'Melodic minor', '1 2 b3 4 5 6 7');
add('Scales', 'Major pentatonic', '1 2 3 5 6');
add('Scales', 'Minor pentatonic', '1 b3 4 5 b7');
add('Scales', 'Blues', '1 b3 4 b5 5 b7');
add('Scales', 'Whole tone', '1 2 3 #4 #5 b7');
add('Scales', 'Diminished (whole-half)', '1 2 b3 4 b5 b6 6 7');
add('Scales', 'Chromatic', '1 b2 2 b3 3 4 b5 5 b6 6 b7 7');

// Modes
add('Modes', 'Ionian', '1 2 3 4 5 6 7');
add('Modes', 'Dorian', '1 2 b3 4 5 6 b7');
add('Modes', 'Phrygian', '1 b2 b3 4 5 b6 b7');
add('Modes', 'Lydian', '1 2 3 #4 5 6 7');
add('Modes', 'Mixolydian', '1 2 3 4 5 6 b7');
add('Modes', 'Aeolian', '1 2 b3 4 5 b6 b7');
add('Modes', 'Locrian', '1 b2 b3 4 b5 b6 b7');

// Dominant scales
add('Dominant scales', 'Dominant (Mixolydian)', '1 2 3 4 5 6 b7');
add('Dominant scales', 'Lydian dominant', '1 2 3 #4 5 6 b7');
add('Dominant scales', 'Altered', '1 b2 b3 b4 b5 b6 b7');   // C D\u266d E\u266d F\u266d G\u266d A\u266d B\u266d: the 7th mode of melodic minor (its \u266d4 is the chord's major 3rd)
add('Dominant scales', 'Phrygian dominant', '1 b2 3 4 5 b6 b7');
add('Dominant scales', 'Diminished (half-whole)', '1 b2 b3 3 #4 5 6 b7');
add('Dominant scales', 'Bebop dominant', '1 2 3 4 5 6 b7 7');

// Arpeggios
const ARP = (name, f, sym) => add('Arpeggios', name, f, { kind: 'arp', sym });
ARP('Major triad', '1 3 5', '');
ARP('Minor triad', '1 b3 5', 'm');
ARP('Diminished triad', '1 b3 b5', '\u00b0');
ARP('Augmented triad', '1 3 #5', '+');
ARP('Suspended 2', '1 2 5', 'sus2');
ARP('Suspended 4', '1 4 5', 'sus4');
ARP('Major 7th', '1 3 5 7', 'maj7');
ARP('Dominant 7th', '1 3 5 b7', '7');
ARP('Minor 7th', '1 b3 5 b7', 'm7');
ARP('Half-diminished (m7\u266d5)', '1 b3 b5 b7', 'm7\u266d5');
ARP('Diminished 7th', '1 b3 b5 bb7', '\u00b07');
ARP('Minor-major 7th', '1 b3 5 7', 'm(maj7)');
ARP('Major 6th', '1 3 5 6', '6');
ARP('Minor 6th', '1 b3 5 6', 'm6');
ARP('Dominant 7sus4', '1 4 5 b7', '7sus4');
ARP('Major 9th', '1 3 5 7 9', 'maj9');
ARP('Dominant 9th', '1 3 5 b7 9', '9');
ARP('Minor 9th', '1 b3 5 b7 9', 'm9');
ARP('Dominant 7\u266d9', '1 3 5 b7 b9', '7\u266d9');
ARP('Dominant 7\u266f9', '1 3 5 b7 #9', '7\u266f9');

// Diatonic arpeggios
const DIA = (group, roman, rootLabel, f, sym) =>
  add(group, roman + ' ' + (sym || 'major'), f, { kind: 'diatonic', roman, rootLabel, sym });
const M7 = 'Diatonic 7ths, major key';
DIA(M7, 'I', '1', '1 3 5 7', 'maj7');
DIA(M7, 'ii', '2', '1 b3 5 b7', 'm7');
DIA(M7, 'iii', '3', '1 b3 5 b7', 'm7');
DIA(M7, 'IV', '4', '1 3 5 7', 'maj7');
DIA(M7, 'V', '5', '1 3 5 b7', '7');
DIA(M7, 'vi', '6', '1 b3 5 b7', 'm7');
DIA(M7, 'vii', '7', '1 b3 b5 b7', 'm7\u266d5');
const N7 = 'Diatonic 7ths, minor key';
DIA(N7, 'i', '1', '1 b3 5 b7', 'm7');
DIA(N7, 'ii', '2', '1 b3 b5 b7', 'm7\u266d5');
DIA(N7, '\u266dIII', 'b3', '1 3 5 7', 'maj7');
DIA(N7, 'iv', '4', '1 b3 5 b7', 'm7');
DIA(N7, 'v', '5', '1 b3 5 b7', 'm7');
DIA(N7, '\u266dVI', 'b6', '1 3 5 7', 'maj7');
DIA(N7, '\u266dVII', 'b7', '1 3 5 b7', '7');
const T3 = 'Diatonic triads, major key';
DIA(T3, 'I', '1', '1 3 5', '');
DIA(T3, 'ii', '2', '1 b3 5', 'm');
DIA(T3, 'iii', '3', '1 b3 5', 'm');
DIA(T3, 'IV', '4', '1 3 5', '');
DIA(T3, 'V', '5', '1 3 5', '');
DIA(T3, 'vi', '6', '1 b3 5', 'm');
DIA(T3, 'vii', '7', '1 b3 b5', '\u00b0');

// Drop voicings (4-note chords)
const DROPCHORDS = [
  ['Major 7th', '1 3 5 7', 'maj7'],
  ['Dominant 7th', '1 3 5 b7', '7'],
  ['Minor 7th', '1 b3 5 b7', 'm7'],
  ['Half-diminished (m7\u266d5)', '1 b3 b5 b7', 'm7\u266d5'],
  ['Diminished 7th', '1 b3 b5 bb7', '\u00b07'],
  ['Minor-major 7th', '1 b3 5 7', 'm(maj7)'],
  ['Major 6th', '1 3 5 6', '6'],
  ['Minor 6th', '1 b3 5 6', 'm6'],
];
for (const n of [2, 3]) {
  for (const [name, f, sym] of DROPCHORDS) {
    add('Drop ' + n + ' voicings', name, f, { kind: 'drop', drop: n, sym });
  }
}

// Chord tone order, bottom to top, by index into [root, 3rd, 5th, 7th]
const INV = {
  2: [
    ['Root position', [0, 2, 3, 1]],
    ['1st inversion', [1, 3, 0, 2]],
    ['2nd inversion', [2, 0, 1, 3]],
    ['3rd inversion', [3, 1, 2, 0]],
  ],
  3: [
    ['Root position', [0, 3, 1, 2]],
    ['1st inversion', [1, 0, 2, 3]],
    ['2nd inversion', [2, 1, 3, 0]],
    ['3rd inversion', [3, 2, 0, 1]],
  ],
};
// Strings as indexes: 0 = low E ... 5 = high E
const SETS = {
  2: [[0, 1, 2, 3], [1, 2, 3, 4], [2, 3, 4, 5]],
  3: [[0, 2, 3, 4], [1, 3, 4, 5]],
};
function setLabel(set) {
  return set.map((s) => 6 - s).join('-');
}

// how many sharps and flats a spelling needs (a double sharp or flat counts twice), and whether it has any doubles
const accCount = (notes) => notes.reduce((a, n) => a + (n.name.length - 1), 0);
const hasDouble = (notes) => notes.some((n) => /\u266f\u266f|\u266d\u266d/.test(n.name));
function spellAll(entry, keyPc, useFlats) {
  const keyName = (useFlats ? FLAT_NAMES : SHARP_NAMES)[keyPc];
  let rootName = keyName;
  if (entry.kind === 'diatonic') rootName = spell(keyName, entry.rootLabel).name;
  let notes = entry.f.split(' ').map((l) => spell(rootName, l));
  // the blues scale's blue note between 4 and 5 is written \u266f4 where \u266d5 would need a double flat (E\u266d blues: A, not B\u266d\u266d)
  // (and where it would be C\u266d or F\u266d: B\u266d blues has E, not F\u266d)
  notes = notes.map((n) => (n.label === 'b5' && /\u266d\u266d|^[CF]\u266d$/.test(n.name) && notes.some((m) => m.label === '5') ? Object.assign(spell(rootName, '#4'), { label: 'b5', semis: n.semis }) : n));
  return { keyName, rootName, notes };
}
function buildPattern(entry, keyPc, useFlats) {
  const a = spellAll(entry, keyPc, useFlats);
  // keys that would need double sharps or flats (D\u266f major, G\u266d minor) are written the usual way instead (E\u266d major, F\u266f minor),
  // when that is simpler; keys that are fine either way (F\u266f / G\u266d major, G\u266f minor with its F\ud834\udd2a leading note) follow the choice
  // so are keys that need a C\u266d, F\u266d, E\u266f or B\u266f when the other spelling needs none (A\u266d minor \u2192 G\u266f minor, D\u266d blues \u2192 C\u266f blues)
  const odd = (ns) => ns.some((n) => /^([CF]\u266d|[EB]\u266f)$/.test(n.name));
  if (entry.kind !== 'drop' && entry.kind !== 'arp' && (hasDouble(a.notes) || odd(a.notes))) {
    const b = spellAll(entry, keyPc, !useFlats);
    if (accCount(b.notes) < accCount(a.notes) && (hasDouble(a.notes) || (!odd(b.notes) && !hasDouble(b.notes)))) return b;
  }
  return a;
}

function dotsFor(notes) {
  const byPc = new Map();
  notes.forEach((n) => byPc.set(n.pc, n));
  const dots = [];
  for (let s = 0; s < 6; s++) {
    for (let f = 0; f <= MAX_FRET; f++) {
      const n = byPc.get((OPEN[s] + f) % 12);
      if (n) dots.push({ s, f, note: n });
    }
  }
  return dots;
}

function findVoicings(notes, order, strings) {
  const want = order.map((i) => notes[i]);
  const res = [];
  for (let f0 = 0; f0 <= MAX_FRET; f0++) {
    let prev = OPEN[strings[0]] + f0;
    if (prev % 12 !== want[0].pc) continue;
    const frets = [f0];
    let ok = true;
    for (let k = 1; k < want.length; k++) {
      const base = OPEN[strings[k]];
      let found = -1;
      for (let f = 0; f <= MAX_FRET; f++) {
        const p = base + f;
        if (p > prev && p % 12 === want[k].pc) { found = f; break; }
      }
      if (found < 0) { ok = false; break; }
      frets.push(found);
      prev = base + found;
    }
    if (!ok) continue;
    const fretted = frets.filter((x) => x > 0);
    const span = fretted.length ? Math.max(...fretted) - Math.min(...fretted) : 0;
    if (span > 4) continue;
    res.push({ strings, frets, tones: want, min: fretted.length ? Math.min(...fretted) : 0, max: fretted.length ? Math.max(...fretted) : 0 });
  }
  return res.sort((a, b) => a.min - b.min);
}

function midiFor(s, f) {
  return OPEN[s] + f;
}

/* ---------- Scale patterns (positions) ----------
   5-6 note scales: 2 notes per string. 7-8 note scales: 3 notes per string.
   Pattern k starts on scale degree k on the low E string and climbs through the scale in pitch order.
   Everything else (arpeggios, chromatic) uses fret windows. */
const WINDOWS = [[0, 5], [3, 8], [6, 11], [9, 14], [12, 17], [15, 20], [17, 22]];

function npsOccurrence(notes, startIdx, f0, per) {
  const n = notes.length;
  let pitch = OPEN[0] + f0;
  const dots = [];
  for (let j = 0; j < 6 * per; j++) {
    const s = Math.floor(j / per);
    const ci = (startIdx + j) % n;
    if (j > 0) pitch += (notes[ci].pc - notes[(ci - 1 + n) % n].pc + 12) % 12;
    const fret = pitch - OPEN[s];
    if (fret < 0 || fret > MAX_FRET) return null;
    dots.push({ s, f: fret, note: notes[ci] });
  }
  return dots;
}

function patternsFor(entry, notes) {
  // The blues scale uses the pentatonic boxes with the blue note (b5) added inside each box.
  const blues = entry.kind === 'scale' && notes.length === 6 && notes.some((x) => x.label === 'b5');
  const core = blues ? notes.filter((x) => x.label !== 'b5') : notes;
  const blue = blues ? notes.find((x) => x.label === 'b5') : null;
  const n = core.length;
  const per = entry.kind === 'scale' ? (n === 5 ? 2 : n === 7 || n === 8 ? 3 : 0) : 0;
  const out = [];
  if (per) {
    for (let k = 0; k < n; k++) {
      const occurrences = [];
      for (let f0 = 0; f0 <= MAX_FRET; f0++) {
        if ((OPEN[0] + f0) % 12 !== core[k].pc) continue;
        const dots = npsOccurrence(core, k, f0, per);
        if (!dots) continue;
        const fr = dots.map((d) => d.f);
        const min = Math.min(...fr);
        const max = Math.max(...fr);
        if (blue) {
          for (let s = 0; s < 6; s++) {
            for (let f = min; f <= max; f++) if ((OPEN[s] + f) % 12 === blue.pc) dots.push({ s, f, note: blue });
          }
        }
        occurrences.push({ dots, min, max });
      }
      occurrences.sort((a, b) => a.min - b.min);
      out.push({ label: 'Pattern ' + (k + 1) + ' \u00b7 starts on ' + core[k].name, occurrences });
    }
  } else {
    const all = dotsFor(notes);
    for (const [a, b] of WINDOWS) {
      out.push({ label: 'Frets ' + a + '\u2013' + b, occurrences: [{ dots: all.filter((d) => d.f >= a && d.f <= b), min: a, max: b }] });
    }
  }
  return out;
}

/* ---------- Harmonization: chords built by stacking thirds on each degree of a 7-note scale ---------- */
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const TRIAD_Q = { '4,7': '', '3,7': 'm', '3,6': '\u00b0', '4,8': '+' };
const SEV_Q = {
  '4,7,11': 'maj7', '4,7,10': '7', '3,7,10': 'm7', '3,6,10': 'm7\u266d5', '3,6,9': '\u00b07',
  '3,7,11': 'm(maj7)', '4,8,11': 'maj7\u266f5', '4,8,10': '7\u266f5', '4,6,10': '7\u266d5', '3,6,11': '\u00b0(maj7)',
};
function chordLabel(i, semis) {
  if (i === 0) return '1';
  if (i === 1) return semis === 3 ? 'b3' : '3';
  if (i === 2) return semis === 6 ? 'b5' : semis === 8 ? '#5' : '5';
  return semis === 9 ? 'bb7' : semis === 10 ? 'b7' : '7';
}
function harmonize(notes, entry) {
  if (entry.kind !== 'scale' || notes.length !== 7) return null;
  const build = (size) =>
    notes.map((r, i) => {
      const tones = [0, 2, 4, 6].slice(0, size).map((k) => notes[(i + k) % 7]);
      const semis = tones.map((t) => (t.pc - r.pc + 12) % 12);
      const q = (size === 3 ? TRIAD_Q : SEV_Q)[semis.slice(1).join(',')];
      const sym = q === undefined ? '' : q;
      const m = /^(bb|b|#)?(\d)/.exec(r.label);
      const acc = m[1] === 'bb' ? '\u266d\u266d' : m[1] === 'b' ? '\u266d' : m[1] === '#' ? '\u266f' : '';
      let num = ROMAN[+m[2] - 1];
      if (semis[1] === 3) num = num.toLowerCase();
      const tag = size === 3
        ? (sym === '\u00b0' || sym === '+' ? sym : '')
        : ({ maj7: 'maj7', '7': '7', m7: '7', 'm7\u266d5': '\u00f87', '\u00b07': '\u00b07' }[sym] || sym);
      return {
        roman: acc + num + tag,
        name: r.name + sym,
        sym,
        known: q !== undefined,
        tones: tones.map((t, k) => ({ name: t.name, pc: t.pc, label: chordLabel(k, semis[k]), semis: semis[k] })),
      };
    });
  // 9th chords: the 7th chord plus the scale note a 9th above the root (Imaj9, ii9, V9; V7\u266d9 in harmonic minor).
  // Where the key only gives a \u266d9 on a minor or half-diminished chord (iii, vii), that is not a usual chord: the 7th stays.
  const sev = build(4);
  const ninths = sev.map((c, i) => {
    const r = notes[i], n9 = notes[(i + 1) % 7];
    const s9 = (n9.pc - r.pc + 12) % 12;
    const to = s9 === 2 ? { maj7: 'maj9', '7': '9', m7: 'm9' }[c.sym] : s9 === 1 && c.sym === '7' ? '7\u266d9' : undefined;
    if (!to) return c;
    const tag = { maj9: 'maj9', '9': '9', m9: '9', '7\u266d9': '7\u266d9' }[to];
    return Object.assign({}, c, { sym: to, name: r.name + to, roman: c.roman.replace(/(maj7|7)$/, '') + tag, tones: c.tones.concat([{ name: n9.name, pc: n9.pc, label: s9 === 1 ? 'b9' : '9', semis: s9 + 12 }]) });
  });
  return { triads: build(3), sevenths: sev, ninths };
}

/* ---------- Chords related to a key (beyond the seven diatonic ones) ----------
   Row: [roman as triad, roman as 7th chord, root as interval above the tonic, triad formula, 7th formula] */
const SYM_OF = { '1 3 5': '', '1 b3 5': 'm', '1 b3 b5': '\u00b0', '1 3 5 b7': '7', '1 b3 5 b7': 'm7', '1 3 5 7': 'maj7', '1 b3 b5 bb7': '\u00b07' };
const T_MAJ = '1 3 5', T_MIN = '1 b3 5', T_DIM = '1 b3 b5';
const S_DOM = '1 3 5 b7', S_MIN7 = '1 b3 5 b7', S_MAJ7 = '1 3 5 7', S_DIM7 = '1 b3 b5 bb7';
const SECONDARY_HINT = 'Each one points at a chord in the key. It adds tension that the next chord resolves.';
const REL = {
  major: [
    { title: 'Secondary dominants', hint: SECONDARY_HINT, rows: [
      ['V/ii', 'V7/ii', '6', T_MAJ, S_DOM],
      ['V/iii', 'V7/iii', '7', T_MAJ, S_DOM],
      ['V/IV', 'V7/IV', '1', T_MAJ, S_DOM],
      ['V/V', 'V7/V', '2', T_MAJ, S_DOM],
      ['V/vi', 'V7/vi', '3', T_MAJ, S_DOM],
    ] },
    { title: 'Borrowed from the parallel minor', hint: 'Chords taken from the minor key on the same tonic. They add a darker colour.', rows: [
      ['iv', 'iv7', '4', T_MIN, S_MIN7],
      ['\u266dIII', '\u266dIIImaj7', 'b3', T_MAJ, S_MAJ7],
      ['\u266dVI', '\u266dVImaj7', 'b6', T_MAJ, S_MAJ7],
      ['\u266dVII', '\u266dVII7', 'b7', T_MAJ, S_DOM],
    ] },
    { title: 'Substitutes and leading-tone chords', hint: '\u266dII is the Neapolitan chord. As a 7th chord it replaces V7 (tritone substitution). vii\u00b07 leads up to I.', rows: [
      ['\u266dII', '\u266dII7', 'b2', T_MAJ, S_DOM],
      ['vii\u00b0', 'vii\u00b07', '7', T_DIM, S_DIM7],
    ] },
  ],
  minor: [
    { title: 'Dominant chords (harmonic minor)', hint: 'The raised 7th gives a major V and a leading-tone diminished chord. Both pull strongly to i.', rows: [
      ['V', 'V7', '5', T_MAJ, S_DOM],
      ['vii\u00b0', 'vii\u00b07', '7', T_DIM, S_DIM7],
    ] },
    { title: 'Secondary dominants', hint: SECONDARY_HINT, rows: [
      ['V/III', 'V7/III', 'b7', T_MAJ, S_DOM],
      ['V/iv', 'V7/iv', '1', T_MAJ, S_DOM],
      ['V/VI', 'V7/VI', 'b3', T_MAJ, S_DOM],
    ] },
    { title: 'Borrowed and colour chords', hint: 'IV comes from the Dorian mode. \u266dII is the Neapolitan chord.', rows: [
      ['IV', 'IV7', '4', T_MAJ, S_DOM],
      ['\u266dII', '\u266dIImaj7', 'b2', T_MAJ, S_MAJ7],
    ] },
  ],
};
function relatedChords(homeNotes, mode, type) {
  const tonic = homeNotes[0].name;
  return REL[mode].map((g) => ({
    title: g.title,
    hint: g.hint,
    chords: g.rows.map((row) => {
      const f = type === 'seventh' ? row[4] : row[3];
      const root = spell(tonic, row[2]);
      return { roman: type === 'seventh' ? row[1] : row[0], name: root.name + SYM_OF[f], tones: f.split(' ').map((l) => spell(root.name, l)) };
    }),
  }));
}

/* ---------- Chord shapes: playable fingerings found by search ----------
   A shape is 6 numbers, low E to high e: -1 = muted, 0 = open, n = fret.
   Rules: played strings are side by side, at least 4 of them, root in the bass, every essential tone present
   (the 5th may be left out of a 7th chord), a 4-fret span, and no more than 4 fingers (a barre counts as one). */
function fingerCount(fr) {
  // Every fretted note needs a finger. The index finger can bar the lowest fret when the shape has no open strings.
  const byFret = {};
  fr.forEach((x, s) => { if (x > 0) (byFret[x] = byFret[x] || []).push(s); });
  const frets = Object.keys(byFret).map(Number);
  if (!frets.length) return { count: 0, effort: 0, barre: null };
  const minF = Math.min.apply(null, frets);
  const ss = byFret[minF];
  let count = frets.reduce((n, x) => n + byFret[x].length, 0);
  let effort = count;
  let barre = null;
  if (fr.indexOf(0) < 0 && ss.length >= 2) {
    barre = { fret: minF, from: ss[0], to: ss[ss.length - 1] };
    count = count - ss.length + 1;
    effort = count + 1; // a barre is harder than a single finger
  }
  return { count, effort, barre };
}

const SHAPE_CACHE = new Map();
// bass (optional): the note that must be lowest, for slash chords like C/E or A/B
function chordShapes(tones, max, bass) {
  max = max || 4;
  const slash = Number.isInteger(bass) && bass !== tones[0].pc ? bass : null;
  const ck = tones.map((t) => t.pc).join(',') + '|' + max + '|' + (slash === null ? '' : slash);
  if (SHAPE_CACHE.has(ck)) return SHAPE_CACHE.get(ck);
  const pcs = new Set(tones.map((t) => t.pc));
  const bassIsTone = slash === null || pcs.has(slash);
  if (slash !== null) pcs.add(slash);
  const rootPc = slash === null ? tones[0].pc : slash;
  // must sound: root, 3rd and 7th (the 5th may go), and the 9th of a 9th chord, which is what makes it one
  const need = (tones.length >= 4 ? [tones[0].pc, tones[1].pc, tones[3].pc].concat(tones.length >= 5 ? [tones[4].pc] : []) : tones.map((t) => t.pc)).concat(slash === null ? [] : [slash]);
  const all = [];
  const seen = new Set();
  for (const strict of [true, false]) {
    for (let lo = 0; lo <= 12; lo++) {
      const fmin = Math.max(lo, 1);
      const fmax = Math.min(lo + 3, MAX_FRET);
      const cand = [];
      for (let s = 0; s < 6; s++) {
        const c = [];
        if (lo <= 3 && pcs.has(OPEN[s] % 12)) c.push(0);
        for (let f = fmin; f <= fmax; f++) if (pcs.has((OPEN[s] + f) % 12)) c.push(f);
        cand.push(c);
      }
      const cur = [-1, -1, -1, -1, -1, -1];
      const leaf = () => {
        const played = cur.filter((x) => x >= 0).length;
        if (played < 4) return;
        const first = cur.findIndex((x) => x >= 0);
        const here = new Set();
        cur.forEach((f, s) => { if (f >= 0) here.add((OPEN[s] + f) % 12); });
        if (!need.every((p) => here.has(p))) return;
        const bassPc = (OPEN[first] + cur[first]) % 12;
        if ((strict || slash !== null) && bassPc !== rootPc) return;
        // a bass note that is not in the chord (the B of A/B) belongs only at the bottom
        if (!bassIsTone && cur.some((f, s) => s !== first && f >= 0 && (OPEN[s] + f) % 12 === slash)) return;
        const key = cur.join(',');
        if (seen.has(key)) return;
        const fg = fingerCount(cur);
        if (fg.count > 4) return;
        seen.add(key);
        const fretted = cur.filter((x) => x > 0);
        const mn = fretted.length ? Math.min.apply(null, fretted) : 0;
        const mx = fretted.length ? Math.max.apply(null, fretted) : 0;
        const opens = cur.filter((x) => x === 0).length;
        const omitted = tones.length >= 4 && !here.has(tones[2].pc);
        const score = fg.effort * 1.5 + (6 - played) * 1.6 + (mx - mn) * 0.5 + (omitted ? 0.8 : 0) + mn * 0.3 - opens * 0.2 + (strict ? 0 : 3);
        all.push({ frets: cur.slice(), barre: fg.barre, min: mn, max: mx, fingers: fg.count, score, inversion: bassPc !== rootPc });
      };
      const dfs = (s, phase) => {
        if (s === 6) { if (phase > 0) leaf(); return; }
        cur[s] = -1;
        dfs(s + 1, phase === 0 ? 0 : 2);
        if (phase !== 2) for (const f of cand[s]) { cur[s] = f; dfs(s + 1, 1); }
        cur[s] = -1;
      };
      dfs(0, 0);
    }
    if (all.length) break;
  }
  all.sort((a, b) => a.score - b.score);
  const posOf = (c) => (c.frets.indexOf(0) >= 0 ? 0 : c.min);
  const list = [];
  for (const c of all) {
    if (list.length >= max) break;
    if (list.every((p) => Math.abs(posOf(p) - posOf(c)) >= 3)) list.push(c);
  }
  list.sort((a, b) => posOf(a) - posOf(b) || a.score - b.score);
  const res = { best: all[0] || null, list, all };
  SHAPE_CACHE.set(ck, res);
  return res;
}

/* ---------- Progression workspace helpers (pure: no audio, no page) ----------
   A slot is one chord in the progression:
   { name, roman, tones: [{name, pc, label, semis}], frets: [6 numbers] or null, beats: 1..8 } */
const PROG_MAX = 128;   // plenty of room: a whole song
const SPEEDS = [0.5, 0.75, 1, 1.5, 2];
/* Strumming and picking patterns. steps: one character per step, `grid` steps per beat, the pattern repeats.
   D down-strum  U up-strum (top strings)  d u soft ghost strums  x muted chuck  C "chick" strum of the upper strings
   K short chop (top 3 strings)  B bass note  A alternate bass  P pluck the top 3 notes together  T bass + pluck
   1 2 3 single top notes (1 = highest)  M palm-muted low strings  . rest (let it ring) */
const RHYTHMS = [
  { id: 'hold', name: 'Chord', group: 'Basic', hint: 'One strum that rings for the whole chord.' },
  { id: 'strum', name: 'Quarter strums', group: 'Basic', grid: 2, steps: 'D.D.D.D.', hint: 'A down-strum on every beat.' },
  { id: 'arp', name: 'Arpeggio', group: 'Basic', hint: 'Single notes up the chord and back down, in eighths.' },
  { id: 'pop', name: 'Pop', group: 'Strumming', grid: 2, steps: 'D.DU.UDU', hint: 'Down, down-up, up-down-up: the classic campfire pattern.' },
  { id: 'rock', name: 'Rock 8ths', group: 'Strumming', grid: 2, steps: 'DdDdDdDd', hint: 'Driving down-strokes on every eighth, accent on the beat.' },
  { id: 'folk', name: 'Folk boom-chick', group: 'Strumming', grid: 2, steps: 'B.CuA.Cu', hint: 'Bass note, strum, alternate bass, strum. Country and folk.' },
  { id: 'shuffle', name: 'Blues shuffle', group: 'Strumming', grid: 2, steps: 'DuDuDuDu', swing: 0.67, hint: 'Swung eighths, long-short, long-short.' },
  { id: 'funk', name: 'Funk 16ths', group: 'Strumming', grid: 4, steps: 'DxuxxUxDxuDxUxux', short: true, hint: 'Tight sixteenths: short accents between muted scratches.' },
  { id: 'reggae', name: 'Reggae', group: 'Offbeat', grid: 2, steps: '..K...K.', hint: 'Short chops on beats 2 and 4. Leave space.' },
  { id: 'ska', name: 'Ska', group: 'Offbeat', grid: 2, steps: '.K.K.K.K', hint: 'Short up-stroke chops on every offbeat.' },
  { id: 'bossa', name: 'Bossa nova', group: 'Picking', grid: 2, steps: 'T..PA.P.B.P.AP..', soft: true, hint: 'Thumb plays bass on 1 and 3, fingers pluck a syncopated two-bar figure.' },
  { id: 'travis', name: 'Travis picking', group: 'Picking', grid: 2, steps: 'B3A2B3A1', hint: 'Thumb alternates bass on every beat, fingers pick the offbeats.' },
  { id: 'ballad', name: 'Ballad picking', group: 'Picking', grid: 2, steps: 'B321A123', hint: 'Bass, then fingers roll down and back up the top strings.' },
  { id: 'gallop', name: 'Gallop', group: 'Rock and metal', grid: 4, steps: 'M.MMM.MMM.MMM.MM', short: true, hint: 'Palm-muted eighth plus two sixteenths.' },
  { id: 'waltz', name: 'Waltz 3/4', group: 'Strumming', grid: 2, beats: 3, steps: 'B.C.C.', hint: 'Bass on 1, chord on 2 and 3. Give chords 3 or 6 beats.' },
];
const PROG_STYLES = RHYTHMS.map((r) => r.id);
// patterns people make themselves; the page keeps this list in step with the saved progression
const CUSTOM_RHYTHMS = [];
const STEP_CHARS = 'DdUuxCKBAPT123MS.';
const rhythmOf = (id) => (id && typeof id === 'object' ? id : RHYTHMS.find((r) => r.id === id) || CUSTOM_RHYTHMS.find((r) => r.id === id) || RHYTHMS[0]);
function cleanRhythm(r) {
  if (!r || typeof r !== 'object' || typeof r.id !== 'string' || !/^c[a-z0-9]{1,24}$/.test(r.id)) return null;
  const grid = [2, 3, 4].indexOf(r.grid) >= 0 ? r.grid : 2;
  const beats = Number.isInteger(r.beats) && r.beats >= 1 && r.beats <= GROOVE_MAX_BEATS ? r.beats : 4;
  const n = grid * beats;
  const steps = (typeof r.steps === 'string' ? r.steps : '').split('').map((c) => (STEP_CHARS.indexOf(c) >= 0 ? c : '.')).join('').slice(0, n).padEnd(n, '.');
  const name = (typeof r.name === 'string' && r.name.trim() ? r.name.trim() : 'My pattern').slice(0, 40);
  // picking patterns: one 6-bit string mask per step (bit 0 = low E ... bit 5 = high e), shown as S in steps
  let picks = null;
  if (Array.isArray(r.picks)) {
    picks = [];
    for (let i = 0; i < n; i++) { const m = r.picks[i]; picks.push(Number.isInteger(m) && m > 0 && m < 64 ? m : 0); }
    if (!picks.some((m) => m)) picks = null;
  }
  const st = picks ? picks.map((m) => (m ? 'S' : '.')).join('') : steps.replace(/S/g, '.');
  return { id: r.id, name, group: 'My patterns', custom: true, grid, beats, steps: st, picks, swing: r.swing ? 0.67 : 0, short: !!r.short, hint: picks ? 'Your own picking pattern.' : 'Your own pattern.' };
}
// re-time a pattern to a new length or subdivision, keeping each stroke at the same moment where it still fits
function regridPicks(picks, grid, beats, newGrid, newBeats) {
  const out = new Array(newGrid * newBeats).fill(0);
  picks.forEach((m, i) => {
    if (!m) return;
    const j = Math.round((i / grid) * newGrid);
    if (j < out.length) out[j] |= m;
  });
  return out;
}
// the note a string sounds in a chord shape; a muted string below the shape plays the bass, a muted one inside is silent
function stringNote(slot, s, midis, bass) {
  if (slot.frets) {
    if (slot.frets[s] >= 0) return OPEN[s] + slot.frets[s];
    const lowest = slot.frets.findIndex((f) => f >= 0);
    return s < lowest ? bass : null;
  }
  return midis[Math.max(0, Math.min(midis.length - 1, s - (6 - midis.length)))];
}
function regridSteps(steps, grid, beats, newGrid, newBeats) {
  const out = new Array(newGrid * newBeats).fill('.');
  steps.split('').forEach((c, i) => {
    if (c === '.') return;
    const j = Math.round((i / grid) * newGrid);
    if (j < out.length && out[j] === '.') out[j] = c;
  });
  return out.join('');
}

function slotMidis(slot) {
  if (slot.frets) {
    const m = [];
    slot.frets.forEach((f, s) => { if (f >= 0) m.push(OPEN[s] + f); });
    return m.sort((a, b) => a - b);
  }
  // no fingering found: stack the chord tones upward from the root near middle C (with a slash bass under them)
  let prev = 48 + ((((slot.tones[0].pc - 48) % 12) + 12) % 12) - 1;
  const up = slot.tones.map((t) => {
    let m = prev + 1;
    while (m % 12 !== t.pc) m++;
    prev = m;
    return m;
  });
  if (Number.isInteger(slot.bass) && slot.bass !== slot.tones[0].pc) { let b = up[0] - 1; while (b % 12 !== slot.bass) b--; up.unshift(b); }
  return up;
}

// What to play for one slot, as times in seconds from the start of the slot. bs = seconds per beat.
// A pattern from RHYTHMS. startBeat keeps long patterns (bossa nova) running across chord changes.
function rhythmPlan(slot, r, bs, startBeat) {
  const midis = slotMidis(slot);
  const n = midis.length;
  const dur = slot.beats * bs;
  const notes = [], hits = [];
  if (!n) return { dur, notes, hits };
  const root = Number.isInteger(slot.bass) ? slot.bass : slot.tones[0].pc;
  const fifth = slot.tones[2] ? slot.tones[2].pc : null;
  const bass = midis.find((m) => m % 12 === root) || midis[0];
  const alt = (fifth !== null && midis.find((m) => m > bass && m % 12 === fifth && m < bass + 12)) || midis.find((m) => m > bass) || bass;
  const upperAll = midis.filter((m) => m > alt);
  const upper = upperAll.length >= 2 ? upperAll : midis.slice(1);
  const top = (k) => midis.slice(-k);
  const grid = r.grid, len = r.steps.length, sd = bs / grid;
  const steps = Math.round(slot.beats * grid);
  const off = Math.round((startBeat || 0) * grid);
  const soft = r.soft ? 0.8 : 1;
  const gapTo = (pos) => { let g = 1; while (g < len && r.steps[(pos + g) % len] === '.') g++; return g; };
  const add = (list, t, spread, vol, ring, cut) => list.forEach((m, k) => notes.push(Object.assign({ t: t + k * spread, midi: m, dur: ring, vol: vol * soft }, cut ? { cut } : {})));
  for (let k = 0; k < steps; k++) {
    const g = off + k;
    const pos = g % len;
    const c = r.steps[pos];
    if (c === '.') continue;
    let t = k * sd;
    if (r.swing && grid === 2 && g % 2 === 1) t = (k - 1) * sd + 2 * sd * r.swing;
    const barLen = grid * (r.beats || 4);
    const acc = g % barLen === 0 ? 1.15 : g % grid === 0 ? 1 : 0.85;
    const ring = r.short ? 0.16 : Math.min(2.6, Math.max(0.25, gapTo(pos) * sd + 0.3));
    const sp = Math.min(0.018, sd * 0.12);
    hits.push({ t, pos });
    if (c === 'D') add(midis, t, sp, 0.17 * acc, ring);
    else if (c === 'd') add(midis, t, sp, 0.09, ring);
    else if (c === 'U') add(top(Math.min(4, n)).reverse(), t, sp, 0.14 * acc, ring);
    else if (c === 'u') add(top(Math.min(4, n)).reverse(), t, sp, 0.075, ring);
    else if (c === 'x') add(g % 2 ? midis.slice().reverse() : midis, t, 0.005, 0.07, 0.05, 900);
    else if (c === 'C') add(upper, t, sp, 0.15 * acc, ring);
    else if (c === 'K') add(top(Math.min(3, n)).reverse(), t, 0.008, 0.16 * acc, 0.13);
    else if (c === 'B') add([bass], t, 0, 0.22 * acc, Math.max(ring, bs * 1.2));
    else if (c === 'A') add([alt], t, 0, 0.2 * acc, Math.max(ring, bs * 1.2));
    else if (c === 'P') add(top(Math.min(3, n)), t, 0.004, 0.13 * acc, ring);
    else if (c === 'T') { add([bass], t, 0, 0.22 * acc, Math.max(ring, bs * 1.2)); add(top(Math.min(3, n)), t, 0.004, 0.13 * acc, ring); }
    else if (c === '1' || c === '2' || c === '3') add([midis[Math.max(0, n - +c)]], t, 0, 0.17 * acc, ring);
    else if (c === 'M') add(midis.slice(0, Math.min(3, n)), t, 0.004, 0.2 * acc, 0.11, 700);
    else if (c === 'S' && r.picks) {
      const list = [];
      for (let s = 0; s < 6; s++) if (r.picks[pos] & (1 << s)) { const m = stringNote(slot, s, midis, bass); if (m !== null && list.indexOf(m) < 0) list.push(m); }
      add(list.sort((a, b) => a - b), t, 0.004, 0.17 * acc, ring);
    }
  }
  return { dur, notes, hits };
}

function slotPlan(slot, style, bs, startBeat) {
  const rh = rhythmOf(style);
  if (rh.steps && rh.id !== 'strum') return rhythmPlan(slot, rh, bs, startBeat);
  const midis = slotMidis(slot);
  const dur = slot.beats * bs;
  const notes = [];
  const strum = (t, spread, vol, ring) => {
    midis.forEach((m, k) => notes.push({ t: t + k * spread, midi: m, dur: ring, vol }));
  };
  if (rh.id === 'arp') {
    // eighth notes, up the chord and back down
    const seq = midis.length > 2 ? midis.concat(midis.slice(1, -1).reverse()) : midis;
    const n = Math.max(1, Math.round(slot.beats * 2));
    for (let i = 0; i < n; i++) {
      notes.push({ t: i * (bs / 2), midi: seq[i % seq.length], dur: Math.min(2.4, Math.max(0.5, bs * 2.2)), vol: i % 2 === 0 ? 0.24 : 0.19 });
    }
  } else if (rh.id === 'strum') {
    // a down-strum on every beat, the first one a little stronger
    for (let b = 0; b < slot.beats; b++) strum(b * bs, Math.min(0.03, bs * 0.08), b === 0 ? 0.19 : 0.15, Math.min(2.6, bs * 1.6 + 0.3));
    const off = Math.round((startBeat || 0) * 2);
    return { dur, notes, hits: Array.from({ length: slot.beats }, (_, b) => ({ t: b * bs, pos: (off + b * 2) % 8 })) };
  } else {
    // one strum that rings for the length of the slot
    strum(0, Math.min(0.045, bs * 0.1), 0.19, Math.min(4.8, dur * 1.1 + 0.5));
  }
  return { dur, notes };
}

// Tap tempo: timestamps in ms. Only the latest run of taps counts (a gap over 2 s starts over).
function tempoFromTaps(taps) {
  const run = [];
  for (let i = taps.length - 1; i >= 0; i--) {
    if (run.length && run[0] - taps[i] > 2000) break;
    run.unshift(taps[i]);
  }
  const r = run.slice(-6);
  if (r.length < 2) return null;
  const avg = (r[r.length - 1] - r[0]) / (r.length - 1);
  return Math.max(40, Math.min(220, Math.round(60000 / avg)));
}

function moveItem(arr, from, to) {
  const a = arr.slice();
  if (from === to || from < 0 || to < 0 || from >= a.length || to >= a.length) return a;
  a.splice(to, 0, a.splice(from, 1)[0]);
  return a;
}

// Checks anything read back from storage before it is trusted
function cleanProg(raw) {
  const out = { slots: [], bpm: 96, speed: 1, style: 'hold', loop: true, click: false, customs: [] };
  if (!raw || typeof raw !== 'object') return out;
  if (Array.isArray(raw.customs)) {
    raw.customs.slice(0, 40).forEach((r) => { const c = cleanRhythm(r); if (c && !out.customs.some((x) => x.id === c.id)) out.customs.push(c); });
  }
  const okStyle = (s) => PROG_STYLES.indexOf(s) >= 0 || out.customs.some((c) => c.id === s);
  if (Array.isArray(raw.slots)) {
    raw.slots.slice(0, PROG_MAX).forEach((s) => {
      if (!s || typeof s.name !== 'string' || !Array.isArray(s.tones) || !s.tones.length || s.tones.length > 8) return;
      const ok = s.tones.every((t) => t && Number.isInteger(t.pc) && t.pc >= 0 && t.pc < 12 && typeof t.name === 'string' && /^(bb|b|#|\u266d\u266d|\u266d|\u266f)?\d+$/.test(t.label));
      if (!ok) return;
      const frets = Array.isArray(s.frets) && s.frets.length === 6 && s.frets.every((f) => Number.isInteger(f) && f >= -1 && f <= MAX_FRET) && s.frets.some((f) => f >= 0) ? s.frets.slice() : null;
      out.slots.push({
        name: s.name.slice(0, 24),
        roman: typeof s.roman === 'string' ? s.roman.slice(0, 16) : '',
        tones: s.tones.map((t) => ({ name: t.name.slice(0, 6), pc: t.pc, label: t.label, semis: Number.isFinite(t.semis) ? t.semis : 0 })),
        frets,
        beats: Math.max(1, Math.min(8, Number.isInteger(s.beats) ? s.beats : 4)),
        style: okStyle(s.style) ? s.style : '',
      });
      if (Number.isInteger(s.bass) && s.bass >= 0 && s.bass < 12 && s.bass !== s.tones[0].pc) out.slots[out.slots.length - 1].bass = s.bass;
    });
  }
  if (Number.isFinite(raw.bpm)) out.bpm = Math.max(40, Math.min(220, Math.round(raw.bpm)));
  if (SPEEDS.indexOf(raw.speed) >= 0) out.speed = raw.speed;
  if (okStyle(raw.style)) out.style = raw.style;
  out.loop = raw.loop !== false;
  out.click = raw.click === true;
  return out;
}

/* ---------- Chord search: "Cm7", "F#dim", "Bbmaj7", or just "dim" ---------- */
const ARP_ENTRIES = ENTRIES.filter((e) => e.kind === 'arp');
const QUAL = {
  '': { short: 'Major', alias: ['', 'maj', 'major', 'M'] },
  m: { short: 'm', alias: ['m', 'min', 'minor', '-'] },
  '\u00b0': { short: 'dim', alias: ['dim', '\u00b0', 'o', 'diminished'] },
  '+': { short: 'aug', alias: ['aug', '+', 'augmented'] },
  sus2: { short: 'sus2', alias: ['sus2'] },
  sus4: { short: 'sus4', alias: ['sus4', 'sus'] },
  maj7: { short: 'maj7', alias: ['maj7', 'M7', '\u0394', '\u03947', 'ma7', 'major7'] },
  '7': { short: '7', alias: ['7', 'dom7', 'dominant7'] },
  m7: { short: 'm7', alias: ['m7', 'min7', '-7', 'minor7'] },
  'm7\u266d5': { short: 'm7\u266d5', alias: ['m7\u266d5', 'm7b5', '\u00f8', '\u00f87', 'halfdim', 'half-dim', 'halfdiminished'] },
  '\u00b07': { short: 'dim7', alias: ['dim7', '\u00b07', 'o7', 'diminished7'] },
  'm(maj7)': { short: 'm(maj7)', alias: ['m(maj7)', 'mmaj7', 'mM7', 'm/maj7', 'minmaj7'] },
  '6': { short: '6', alias: ['6', 'maj6'] },
  m6: { short: 'm6', alias: ['m6', 'min6'] },
  '7sus4': { short: '7sus4', alias: ['7sus4', '7sus'] },
  maj9: { short: 'maj9', alias: ['maj9', 'M9'] },
  '9': { short: '9', alias: ['9'] },
  m9: { short: 'm9', alias: ['m9', 'min9'] },
  '7\u266d9': { short: '7\u266d9', alias: ['7\u266d9', '7b9'] },
  '7\u266f9': { short: '7\u266f9', alias: ['7\u266f9', '7#9'] },
};
// a chord with another note in the bass (C \u2192 C/E). The bass is spelled like the chord, unless told otherwise
function withBass(ch, bass, flats) {
  if (!Number.isInteger(bass) || bass === ch.tones[0].pc) return Object.assign({}, ch, { bass: undefined });
  const inChord = ch.tones.find((t) => t.pc === bass);
  const nm = inChord ? inChord.name : (flats === undefined ? (ch.flats ? FLAT_NAMES : SHARP_NAMES) : (flats ? FLAT_NAMES : SHARP_NAMES))[bass];
  return Object.assign({}, ch, { bass, bassName: nm, name: ch.name.replace(/\/.*$/, '') + '/' + nm });
}
// A chord from the picker list: spelled with the fewest accidentals unless a spelling is forced
function pickerChord(qi, pc, flatsPref, forced) {
  const e = ARP_ENTRIES[qi] || ARP_ENTRIES[0];
  const accs = (fl) => buildPattern(e, pc, fl).notes.reduce((a, t) => a + t.name.length - 1, 0);
  const flats = forced !== undefined ? forced : accs(!flatsPref) < accs(flatsPref) ? !flatsPref : flatsPref;
  const tones = buildPattern(e, pc, flats).notes;
  return { q: qi, root: pc, flats, name: tones[0].name + e.sym, roman: '', tones };
}
function chordSearch(text, flatsPref) {
  const raw = String(text || '').trim().replace(/\s+/g, '');
  if (!raw) return [];
  // a slash chord: the chord, then "/" and the bass note
  const sl = /^(.+)\/([A-Ga-g])(#|\u266f|b|\u266d)?$/.exec(raw);
  if (sl) {
    const L = sl[2].toUpperCase();
    const bpc = ((([0, 2, 4, 5, 7, 9, 11][LETTERS.indexOf(L)] + (sl[3] === '#' || sl[3] === '\u266f' ? 1 : sl[3] ? -1 : 0)) % 12) + 12) % 12;
    return chordSearch(sl[1], flatsPref).map((c) => withBass(c, bpc, sl[3] ? (sl[3] === '#' || sl[3] === '\u266f' ? false : true) : flatsPref));
  }
  const s = raw;
  const out = [];
  const seen = new Set();
  const push = (qi, pc, forced) => {
    const k = qi + ':' + pc;
    if (seen.has(k)) return;
    seen.add(k);
    out.push(pickerChord(qi, pc, flatsPref, forced));
  };
  const qualsFor = (suf) => {
    const exact = [], loose = [], prefix = [];
    ARP_ENTRIES.forEach((e, qi) => {
      const al = QUAL[e.sym].alias;
      if (al.indexOf(suf) >= 0) exact.push(qi);
      else if (al.some((a) => a.toLowerCase() === suf.toLowerCase())) loose.push(qi);
      else if (suf && al.some((a) => a.toLowerCase().indexOf(suf.toLowerCase()) === 0)) prefix.push(qi);
    });
    if (!suf) return exact.concat(ARP_ENTRIES.map((e, i) => i).filter((i) => exact.indexOf(i) < 0));
    return exact.concat(loose, prefix);
  };
  // 1. a root letter, then the chord type
  const m = /^([A-Ga-g])(#|\u266f|b|\u266d)?(.*)$/.exec(s);
  if (m) {
    const L = m[1].toUpperCase();
    const acc = m[2] === '#' || m[2] === '\u266f' ? 1 : m[2] ? -1 : 0;
    const pc = (([0, 2, 4, 5, 7, 9, 11][LETTERS.indexOf(L)] + acc) % 12 + 12) % 12;
    const forced = acc > 0 ? false : acc < 0 ? true : undefined;
    qualsFor(m[3]).forEach((qi) => push(qi, pc, forced));
  }
  // 2. only a chord type ("dim", "maj7"): that type on every root
  if (s.length >= 2 || !m) {
    const q = qualsFor(s).filter((qi) => {
      const al = QUAL[ARP_ENTRIES[qi].sym].alias;
      return al.some((a) => a && a.toLowerCase().indexOf(s.toLowerCase()) === 0);
    });
    if (q.length) for (let pc = 0; pc < 12; pc++) push(q[0], pc);
  }
  return out.slice(0, 20);
}

/* ---------- Reading a recording of a real guitar: hits, muted / soft, up or down, which string ---------- */
function onePoleLow(x, sr, fc) {
  const y = new Float32Array(x.length);
  const a = Math.exp(-2 * Math.PI * fc / sr);
  let p = 0;
  for (let i = 0; i < x.length; i++) { p = (1 - a) * x[i] + a * p; y[i] = p; }
  return y;
}
// Finds each strum or pluck: when it starts, how loud it is, how fast it dies (muted), and whether the low or high strings sounded first
function analyzeHits(x, sr) {
  const hop = Math.max(1, Math.round(sr * 0.005)), win = hop * 2;
  const lo = onePoleLow(x, sr, 250);
  const hiBase = onePoleLow(x, sr, 700);
  const N = Math.max(0, Math.floor((x.length - win) / hop));
  const env = new Float32Array(N), envL = new Float32Array(N), envH = new Float32Array(N), envT = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    let s = 0, sl = 0, sh = 0, stt = 0;
    for (let k = i * hop; k < i * hop + win; k++) { const v = x[k]; s += v * v; sl += lo[k] * lo[k]; const h = k > 1 ? v - 2 * x[k - 1] + x[k - 2] : 0; sh += h * h; const tr = v - hiBase[k]; stt += tr * tr; }
    env[i] = Math.sqrt(s / win); envL[i] = Math.sqrt(sl / win); envH[i] = Math.sqrt(sh / win); envT[i] = Math.sqrt(stt / win);
  }
  let gmax = 0;
  for (let i = 0; i < N; i++) if (env[i] > gmax) gmax = env[i];
  const hits = [];
  if (!gmax) return { hits, env, hop, sr };
  // how much louder the next 30 ms are than the 30 ms before, in the band that jumps most (strums spread over ~60 ms,
  // so a slow window catches them even when the last chord is still ringing)
  const mean = (e, a, b) => { let s = 0, n = 0; for (let k = Math.max(0, a); k < Math.min(N, b); k++) { s += e[k]; n++; } return n ? s / n : 0; };
  const floor = gmax * 0.01;
  const ratio = new Float32Array(N);
  for (let i = 1; i < N; i++) {
    let r = 0;
    [env, envL, envH].forEach((e) => { const before = mean(e, i - 6, i), next = mean(e, i, i + 6); r = Math.max(r, (next + floor) / (before + floor)); });
    ratio[i] = r;
  }
  let last = -1e9;
  for (let i = 1; i < N - 1; i++) {
    if (ratio[i] < 1.4) continue;
    // the strongest jump nearby is the start
    let isMax = true;
    for (let k = Math.max(1, i - 6); k <= Math.min(N - 1, i + 6); k++) if (ratio[k] > ratio[i]) { isMax = false; break; }
    if (!isMax) continue;
    let pk = 0, pi = i;
    for (let k = i; k < Math.min(N, i + 16); k++) if (env[k] > pk) { pk = env[k]; pi = k; }
    if (pk < gmax * 0.03 || i - last < 12) continue;
    last = i;
    const before = mean(env, i - 6, i);
    // start time: where the level first rises a third of the way from what was ringing to this hit's peak
    let st = Math.max(0, i - 2);
    while (st < pi && env[st] < before + (pk - before) * 0.3) st++;
    // muted test: how much of this hit's own energy is left 120 ms after its peak
    const own = Math.max(1e-9, pk - before);
    // averaged over a few frames so the beating of ringing strings does not fool it
    const after = Math.max(0, mean(env, pi + 10, pi + 18) - mean(env, i - 8, i - 1));
    const band = (e) => { let m = 0; for (let k = Math.max(0, i - 2); k < Math.min(N, i + 16); k++) m = Math.max(m, e[k]); const base = mean(e, i - 6, i); for (let k = Math.max(0, i - 2); k < Math.min(N, i + 16); k++) if (e[k] - base >= (m - base) * 0.5) return k; return i; };
    const dl = band(envL), dh = band(envT);
    // how noisy the attack is: a muted chuck is mostly scrape, a soft strum still has pitch
    const bright = (mean(envH, i, i + 6) - mean(envH, i - 8, i - 1)) / Math.max(1e-9, mean(env, i, i + 6) - mean(env, i - 8, i - 1) * 0.5);
    hits.push({ t: (st * hop + win / 2) / sr, peak: own, decay: after / own, bright, dir: dl < dh - 1 ? 'down' : dh < dl - 1 ? 'up' : null });
  }
  return { hits, env, hop, sr };
}
// muted = a noisy scrape that dies away fast; soft (ghost) = clearly quieter than the player's normal hits
function classifyHits(hits) {
  const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
  const mb = med(hits.map((h) => h.bright || 0));
  const isMute = (h) => (h.bright || 0) >= Math.max(0.9, mb * 2) && h.decay < 0.45;
  const loud = med(hits.filter((h) => !isMute(h)).map((h) => h.peak));
  return hits.map((h) => Object.assign({}, h, { kind: isMute(h) ? 'mute' : loud && h.peak < loud * 0.45 ? 'ghost' : 'hit' }));
}
// the smallest repeating gap between hits = one step of the grid
function estimateStep(hits) {
  const iois = [];
  for (let i = 1; i < hits.length; i++) { const d = hits[i].t - hits[i - 1].t; if (d >= 0.07) iois.push(d); }
  if (!iois.length) return null;
  const cands = [];
  iois.forEach((d) => [1, 2, 3, 4].forEach((k) => { if (d / k >= 0.07) cands.push(d / k); }));
  let best = null;
  cands.sort((a, b) => b - a).forEach((s) => {
    const err = iois.reduce((e, d) => { const k = Math.max(1, Math.round(d / s)); return e + Math.abs(d - k * s) / s; }, 0) / iois.length;
    if (err < 0.12 && (!best || s > best)) best = s;
  });
  return best || Math.min.apply(null, iois);
}
// Turns analysed hits into pattern boxes. dirMode 'beat': down on the beat and on even steps, up between (how most players move); 'sound': from the recording.
function hitsToPattern(hits, o) {
  const grid = o.grid, step = o.step, maxBeats = o.maxBeats || 8;
  if (!hits.length || !step) return null;
  const t0 = hits[0].t;
  const placed = [];
  hits.forEach((h) => {
    const i = Math.round((h.t - t0) / step);
    if (i < 0 || i >= maxBeats * grid) return;
    const prev = placed.find((p) => p.i === i);
    if (prev) { if (h.peak > prev.h.peak) prev.h = h; return; }
    placed.push({ i, h });
  });
  const lastI = placed.reduce((m, p) => Math.max(m, p.i), 0);
  // whole bars: 2, 4 or 8 beats, unless a length was asked for
  const need = Math.ceil((lastI + 1) / grid);
  const beats = o.beats || Math.min(maxBeats, need <= 2 ? 2 : need <= 4 ? 4 : 8);
  const n = beats * grid;
  const steps = new Array(n).fill('.'), picks = new Array(n).fill(0);
  placed.forEach(({ i, h }) => {
    if (i >= n) return;
    if (o.mode === 'pick') { if (h.string !== undefined && h.string !== null && h.kind !== 'mute') picks[i] |= 1 << h.string; return; }
    const down = o.dirMode === 'sound' && h.dir ? h.dir === 'down' : i % 2 === 0;
    steps[i] = h.kind === 'mute' ? 'x' : h.kind === 'ghost' ? (down ? 'd' : 'u') : down ? 'D' : 'U';
  });
  return { beats, steps: steps.join(''), picks };
}
/* ---------- Groove: a free take (any tempo, any length, with pauses) -> tempo, grid and a looping pattern ----------
   Hits: { t (s), peak?, kind? ('hit' | 'ghost' | 'mute'), dir? ('down' | 'up'), ch? (a pattern letter), mask? / string? (picking) }
   o: { mode 'strum'|'pick', dirMode 'beat'|'sound', bpm + t0 (when played to a click), grid (2|3|4 to force), tempoX (0.5 | 2) } */
const GROOVE_MAX_BEATS = 16;
function grooveTrack(hits, unit, t0, firm) {
  // follows the player like a drummer would: each hit nudges where the next grid line is expected and how long a step is
  const a = firm ? 0.25 : 0.5, b = firm ? 0.03 : 0.12, lim = firm ? 0.05 : 0.15;
  let u = unit, at = t0, ai = 0, errSum = 0;
  const idx = [];
  hits.forEach((h, k) => {
    let i = ai + Math.round((h.t - at) / u);
    if (k && i <= idx[k - 1]) i = idx[k - 1];        // squeezed into the previous step (merged later)
    const pred = at + (i - ai) * u;
    const err = h.t - pred;
    errSum += Math.min(0.5, Math.abs(err) / u);
    const gap = Math.max(1, i - ai);
    at = pred + a * err; ai = i;
    u = Math.max(unit * (1 - lim), Math.min(unit * (1 + lim), u + (b * err) / gap));
    idx.push(i);
  });
  return { idx, err: errSum / hits.length, unit: u };
}
function grooveFromHits(raw, o) {
  o = o || {};
  const pick = o.mode === 'pick';
  const sorted = (raw || []).filter((h) => h && Number.isFinite(h.t)).slice().sort((x, y) => x.t - y.t);
  const hits = [];
  sorted.forEach((h0) => {
    const h = Object.assign({}, h0);
    if (!h.mask && Number.isInteger(h.string) && h.string >= 0) h.mask = 1 << h.string;
    const p = hits[hits.length - 1];
    if (p && h.t - p.t < 0.045) {                    // one strum crossing six strings is one hit
      const m = (p.mask || 0) | (h.mask || 0), t = p.t;
      if ((h.peak || 0) > (p.peak || 0)) Object.assign(p, h);
      p.t = t; p.mask = m;
      return;
    }
    hits.push(h);
  });
  if (hits.length < 2) return null;
  const med = (arr) => { const s = arr.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
  const mp = med(hits.map((h) => h.peak || 1)) || 1;
  const acc = hits.map((h) => Math.max(0.3, Math.min(2, (h.peak || 1) / mp)) * (h.kind === 'mute' ? 0.5 : h.kind === 'ghost' ? 0.6 : 1) * (h.dir === 'down' ? 1.2 : h.dir === 'up' ? 0.8 : 1));
  const accSum = acc.reduce((s, v) => s + v, 0);
  const clicked = Number.isFinite(o.bpm) && o.bpm > 0 && Number.isFinite(o.t0);
  // every reading of the take worth considering: step length, steps per beat (g), which step is the beat (p)
  const cands = [];
  const consider = (tr, g, p, extra) => {
    const bpm = 60 / (g * tr.unit);
    if (bpm < 40 || bpm > 230) return;
    let on = 0, dirN = 0, dirOk = 0;
    tr.idx.forEach((i, k) => {
      const r = (((i - p) % g) + g) % g;
      if (r === 0) on += acc[k];
      if (hits[k].dir) { dirN++; const shouldDown = g === 3 ? r !== 1 : r % 2 === 0; if ((hits[k].dir === 'down') === shouldDown) dirOk++; }
    });
    const prior = Math.exp(-Math.pow(Math.log2(bpm / 100), 2) / (2 * 0.55 * 0.55));
    const first = (((tr.idx[0] - p) % g) + g) % g === 0 ? 0.12 : 0;
    const score = on / accSum + (dirN ? 0.6 * (dirOk / dirN) : 0.3) + 0.5 * prior - 2 * tr.err - (g === 4 ? 0.03 : g === 3 ? 0.08 : 0) - (extra || 0) + first;
    cands.push({ tr, g, p, bpm, score });
  };
  if (clicked) {
    const beat = 60 / o.bpm;
    // a pickup before the first click is fine: the grid simply starts earlier
    [2, 3, 4].forEach((g) => { const tr = grooveTrack(hits, beat / g, o.t0, true); const lo = Math.min(0, tr.idx[0]); if (lo < 0) tr.idx = tr.idx.map((i) => i - Math.floor(lo / g) * g); consider(tr, g, 0, 0); });
    cands.forEach((c) => { c.score = -4 * c.tr.err - (c.g === 4 ? 0.03 : c.g === 3 ? 0.06 : 0); });
  } else {
    const u0 = estimateStep(hits);
    if (!u0) return null;
    // the smallest gap played might be one step, or two or four (slow chops, a pause-heavy groove)
    [1, 2, 4].forEach((d) => {
      const tr = grooveTrack(hits, u0 / d, hits[0].t, false);
      [2, 3, 4].forEach((g) => { for (let p = 0; p < g; p++) consider(tr, g, p, d === 1 ? 0 : d === 2 ? 0.08 : 0.16); });
    });
  }
  if (!cands.length) return null;
  let pool = o.grid ? cands.filter((c) => c.g === o.grid) : cands;
  if (!pool.length) pool = cands;
  pool.sort((x, y) => y.score - x.score);
  let best = pool[0];
  if (o.tempoX && o.tempoX !== 1) {
    const want = best.bpm * o.tempoX;
    const near = pool.filter((c) => Math.abs(Math.log2(c.bpm / want)) < 0.2);
    if (near.length) best = near[0];
  }
  const { tr, p } = best;
  let g = best.g;
  // which beat is "1": usually the first one you played; a strongly accented other beat can win
  const beatOf = (i) => Math.floor((i - p) / g);
  const bFirst = beatOf(tr.idx[0]);
  let q = ((bFirst % 4) + 4) % 4;
  if (!clicked) {
    const sc = [0, 0, 0, 0];
    tr.idx.forEach((i, k) => { if ((((i - p) % g) + g) % g === 0) sc[((beatOf(i) % 4) + 4) % 4] += acc[k]; });
    sc[q] += 0.35 * sc.reduce((s, v) => s + v, 0) / 4 + 0.5;
    q = sc.indexOf(Math.max.apply(null, sc));
  } else q = 0;
  let barBeat = bFirst - ((((bFirst - q) % 4) + 4) % 4);
  const start = p + barBeat * g;
  // symbols on a grid starting at bar 1
  const cells = new Map();
  tr.idx.forEach((i, k) => {
    const pos = i - start;
    const h = hits[k];
    const prev = cells.get(pos);
    if (prev && (prev.h.peak || 0) >= (h.peak || 0)) { if (pick) prev.mask |= h.mask || 0; return; }
    cells.set(pos, { h, mask: (h.mask || 0) | (prev ? prev.mask : 0) });
  });
  const symOf = (pos, c) => {
    if (pick) return c.h.kind === 'mute' ? 0 : c.mask;
    const h = c.h;
    if (h.ch) return h.ch;
    const r = pos % g;
    const down = o.dirMode === 'sound' && h.dir ? h.dir === 'down' : h.dir ? h.dir === 'down' : (g === 3 ? r !== 1 : r % 2 === 0);
    return h.kind === 'mute' ? 'x' : h.kind === 'ghost' ? (down ? 'd' : 'u') : down ? 'D' : 'U';
  };
  let maxPos = 0;
  cells.forEach((c, pos) => { if (pos > maxPos) maxPos = pos; });
  const fullBeats = Math.max(4, Math.ceil((maxPos + 1) / g / 4) * 4);
  const rest = pick ? 0 : '.';
  const seqOf = (beats) => { const a = new Array(beats * g).fill(rest); cells.forEach((c, pos) => { if (pos >= 0 && pos < a.length) a[pos] = symOf(pos, c); }); return a; };
  // the shortest stretch that keeps repeating is the pattern (majority vote per step later)
  const loopOf = (seq) => {
    const n = seq.length, found = [];
    for (const lb of [4, 8, 16]) {
      const len = lb * g;
      if (len * 2 > n) break;
      let tot = 0, ok = 0;
      for (let j = 0; j < len; j++) {
        const vals = [];
        for (let s = j; s < n; s += len) vals.push(seq[s]);
        if (vals.every((v) => v === rest)) continue;
        const cnt = new Map();
        vals.forEach((v) => cnt.set(v, (cnt.get(v) || 0) + 1));
        tot++; ok += Math.max.apply(null, Array.from(cnt.values())) / vals.length;
      }
      if (tot) found.push({ L: lb, agree: ok / tot });
    }
    const tight = found.find((f) => f.agree >= 0.9);
    if (tight) return tight;
    const ok = found.filter((f) => f.agree >= 0.72).sort((x, y) => y.agree - x.agree)[0];
    return ok || { L: 0, agree: 0 };
  };
  let totalBeats = fullBeats, seq = seqOf(fullBeats), lp = loopOf(seq);
  // a lone strum on the "1" after the last bar is usually the ending, not part of the groove: drop it when that fits better
  if (fullBeats > 4) {
    let inLast = 0, lastOnOne = false;
    cells.forEach((c, pos) => { if (pos >= (fullBeats - 4) * g) { inLast++; if (pos === (fullBeats - 4) * g && c.h.kind !== 'mute') lastOnOne = true; } });
    if (inLast === 1 && lastOnOne) {
      const s2 = seqOf(fullBeats - 4), l2 = loopOf(s2);
      if (l2.agree >= lp.agree || (!lp.L && fullBeats - 4 <= GROOVE_MAX_BEATS)) { totalBeats = fullBeats - 4; seq = s2; lp = l2; }
    }
  }
  const n = seq.length;
  let L = lp.L;
  const agree = lp.agree;
  const truncated = !L && totalBeats > GROOVE_MAX_BEATS;
  if (!L) L = Math.min(totalBeats, GROOVE_MAX_BEATS);
  const len = L * g;
  let pat = [];
  for (let j = 0; j < len; j++) {
    const vals = [];
    for (let s = j; s < n; s += len) vals.push(seq[s]);
    const cnt = new Map();
    vals.forEach((v) => cnt.set(v, (cnt.get(v) || 0) + 1));
    let top = vals[0], topN = 0;
    cnt.forEach((c, v) => { if (c > topN || (c === topN && v !== rest && top === rest)) { top = v; topN = c; } });
    pat.push(top);
  }
  let unit = tr.unit, swing = false;
  // simplest way to write it: 16ths with nothing on the in-between steps are 8ths; triplets that skip the middle are swing
  if (!o.grid && g === 4 && pat.every((v, j) => j % 2 === 0 || v === rest)) { pat = pat.filter((v, j) => j % 2 === 0); g = 2; unit *= 2; }
  if (!o.grid && g === 3 && pat.every((v, j) => j % 3 !== 1 || v === rest) && pat.some((v, j) => j % 3 === 2 && v !== rest)) {
    pat = pat.filter((v, j) => j % 3 !== 1); g = 2; swing = true; unit *= 1.5;
  }
  // the tempo you held on average across the take (the tracker's last step length only says where you ended up)
  const span = tr.idx[tr.idx.length - 1] - tr.idx[0];
  const avgUnit = span > 0 ? (hits[hits.length - 1].t - hits[0].t) / span : tr.unit;
  const bpm = Math.round(60 / (best.g * (clicked ? tr.unit : avgUnit)));
  const beatT = best.g * tr.unit;
  const restBeats = [];
  for (let b = 0; b < L; b++) if (pat.slice(b * g, (b + 1) * g).every((v) => v === rest)) restBeats.push(b + 1);
  const out = {
    bpm, grid: g, swing, beats: L, reps: Math.max(1, Math.round(totalBeats / L)), totalBeats, truncated, agree,
    steps: pick ? pat.map((m) => (m ? 'S' : '.')).join('') : pat.join(''),
    picks: pick ? pat.slice() : null,
    restBeats,
    // where the grid sits in the take, for drawing it
    startT: hits[0].t - (tr.idx[0] - start) * tr.unit, beatT, hitsN: hits.length,
  };
  return out;
}
// pitch of a single picked note (autocorrelation), in Hz, or 0
// pitch of a stretch of sound (YIN): { f: Hz or 0, q: how clear, 0 = perfectly periodic, 1 = noise }
function pitchQ(x, sr, start, len) {
  const a = Math.max(0, Math.floor(start * sr)), n = Math.min(x.length - a, Math.floor(len * sr));
  if (n < 256) return { f: 0, q: 1 };
  const minLag = Math.floor(sr / 1100), maxLag = Math.min(Math.floor(sr / 70), n - 1);
  let e0 = 0;
  for (let i = 0; i < n; i++) e0 += x[a + i] * x[a + i];
  if (!e0) return { f: 0, q: 1 };
  const d = new Float32Array(maxLag + 1), cm = new Float32Array(maxLag + 1);
  for (let lag = minLag; lag <= maxLag; lag++) {
    let s = 0;
    for (let i = 0; i + lag < n; i++) { const v = x[a + i] - x[a + i + lag]; s += v * v; }
    d[lag] = s;
  }
  // cumulative mean normalised difference (YIN)
  let run = 0, best = 0;
  for (let lag = 1; lag <= maxLag; lag++) {
    run += d[lag];
    cm[lag] = lag < minLag || !run ? 1 : (d[lag] * lag) / run;
    if (!best && lag >= minLag && cm[lag] < 0.15) best = lag;
    if (best && lag > best + 1 && cm[lag] > cm[lag - 1]) break;
  }
  if (best) { while (best + 1 <= maxLag && cm[best + 1] < cm[best]) best++; }
  else {
    // no clear period (two notes overlapping, a noisy attack): take the shortest period that is about as good as the best one,
    // not the longest (that one gives the sub-octave errors: a G4 read as a G2)
    let gm = Infinity;
    for (let lag = minLag; lag <= maxLag; lag++) if (cm[lag] < gm) gm = cm[lag];
    for (let lag = minLag + 1; lag < maxLag; lag++) if (cm[lag] <= cm[lag - 1] && cm[lag] <= cm[lag + 1] && cm[lag] <= gm * 1.15 + 0.02) { best = lag; break; }
  }
  if (!best) return { f: 0, q: 1 };
  // a parabola through the dip for a finer period
  let lag = best;
  if (best > minLag && best < maxLag) { const y0 = cm[best - 1], y1 = cm[best], y2 = cm[best + 1], dn = y0 - 2 * y1 + y2; if (dn > 0) lag = best + (0.5 * (y0 - y2)) / dn; }
  return { f: sr / lag, q: cm[best] };
}
function detectPitch(x, sr, start, len) { return pitchQ(x, sr, start, len).f; }
// Which string a picked note came from: of the strings the chord shape plays, the one whose note got
// suddenly louder at the hit (works even while earlier notes are still ringing)
function goertzel(x, sr, start, len, f) {
  const a = Math.max(0, Math.floor(start * sr)), n = Math.min(x.length - a, Math.floor(len * sr));
  if (n < 32) return 0;
  const w = 2 * Math.PI * f / sr, c = 2 * Math.cos(w);
  let s1 = 0, s2 = 0;
  for (let i = 0; i < n; i++) { const hw = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)); const s0 = x[a + i] * hw + c * s1 - s2; s2 = s1; s1 = s0; }
  return (s1 * s1 + s2 * s2 - c * s1 * s2) / (n * n);
}
function stringForHit(x, sr, t, slot) {
  if (!slot.frets) return null;
  let best = null, bg = 0;
  slot.frets.forEach((fr, s) => {
    if (fr < 0) return;
    const f = 440 * Math.pow(2, (OPEN[s] + fr - 69) / 12);
    const pw = (st) => goertzel(x, sr, st, 0.06, f) + 0.5 * goertzel(x, sr, st, 0.06, 2 * f);
    const g = pw(t + 0.015) - pw(t - 0.075);
    if (g > bg) { bg = g; best = s; }
  });
  return best;
}
// which string of the chord shape played that pitch
function stringForPitch(slot, hz) {
  if (!hz || !slot.frets) return null;
  const m = 69 + 12 * Math.log2(hz / 440);
  let best = null, bd = 99;
  slot.frets.forEach((f, s) => { if (f < 0) return; const d = Math.abs(OPEN[s] + f - m); if (d < bd) { bd = d; best = s; } });
  if (bd <= 1.5) return best;
  // octave slip in the pitch reading: match the note name instead
  const pc = ((Math.round(m) % 12) + 12) % 12;
  best = null; bd = 99;
  slot.frets.forEach((f, s) => { if (f < 0) return; const mm = OPEN[s] + f; if (mm % 12 === pc && Math.abs(mm - m) < bd) { bd = Math.abs(mm - m); best = s; } });
  return best;
}

/* ---------- Common chord progressions, built in any key ----------
   Each step: [roman as triads, roman as 7th chords, root as an interval above the tonic, triad symbol, 7th symbol] */
const CHORD_FORMULA = { '': '1 3 5', m: '1 b3 5', '\u00b0': '1 b3 b5', '+': '1 3 #5', '7': '1 3 5 b7', maj7: '1 3 5 7', m7: '1 b3 5 b7', 'm7\u266d5': '1 b3 b5 b7', '\u00b07': '1 b3 b5 bb7', sus4: '1 4 5' };
const COMMON_PROGS = [
  { id: '251', genres: ['Jazz', 'Bossa nova', 'K-pop'], mode: 'major', name: '2\u20135\u20131', alt: 'ii \u2013 V \u2013 I', tag: 'Jazz', hint: 'The most important move in jazz: the ii chord leads to V, and V pulls home to I. Learn it in every key.',
    steps: [['ii', 'ii7', '2', 'm', 'm7'], ['V', 'V7', '5', '', '7'], ['I', 'Imaj7', '1', '', 'maj7']] },
  { id: 'axis', genres: ['Pop', 'K-pop', 'C-pop', 'Rock'], mode: 'major', name: 'Pop anthem', alt: 'I \u2013 V \u2013 vi \u2013 IV', tag: 'Pop', hint: 'Heard in hundreds of hit songs. Bright, then a little sad on vi, then hopeful on IV.',
    steps: [['I', 'Imaj7', '1', '', 'maj7'], ['V', 'V7', '5', '', '7'], ['vi', 'vi7', '6', 'm', 'm7'], ['IV', 'IVmaj7', '4', '', 'maj7']] },
  { id: '50s', genres: ['Pop', 'C-pop', 'Oldies'], mode: 'major', name: "'50s doo-wop", alt: 'I \u2013 vi \u2013 IV \u2013 V', tag: 'Pop', hint: 'The classic ballad loop of the 1950s and 60s.',
    steps: [['I', 'Imaj7', '1', '', 'maj7'], ['vi', 'vi7', '6', 'm', 'm7'], ['IV', 'IVmaj7', '4', '', 'maj7'], ['V', 'V7', '5', '', '7']] },
  { id: 'sad', genres: ['Pop', 'K-pop', 'J-pop'], mode: 'major', name: 'Emotional pop', alt: 'vi \u2013 IV \u2013 I \u2013 V', tag: 'Pop', hint: 'The pop anthem started on vi, so it sounds more minor and moody.',
    steps: [['vi', 'vi7', '6', 'm', 'm7'], ['IV', 'IVmaj7', '4', '', 'maj7'], ['I', 'Imaj7', '1', '', 'maj7'], ['V', 'V7', '5', '', '7']] },
  { id: '145', genres: ['Rock', 'Folk', 'Country'], mode: 'major', name: 'Three-chord rock', alt: 'I \u2013 IV \u2013 V \u2013 I', tag: 'Rock / folk', hint: 'The three main chords of a key. Countless folk, country and rock songs use only these.',
    steps: [['I', 'I7', '1', '', '7'], ['IV', 'IV7', '4', '', '7'], ['V', 'V7', '5', '', '7'], ['I', 'I7', '1', '', '7']] },
  { id: 'blues', genres: ['Blues', 'Rock'], mode: 'major', name: '12-bar blues', alt: 'I I I I \u00b7 IV IV I I \u00b7 V IV I V', tag: 'Blues', hint: 'Twelve bars, one chord per bar. The foundation of blues and rock and roll. Sounds best with 7th chords.',
    steps: [['I', 'I7', '1', '', '7'], ['I', 'I7', '1', '', '7'], ['I', 'I7', '1', '', '7'], ['I', 'I7', '1', '', '7'], ['IV', 'IV7', '4', '', '7'], ['IV', 'IV7', '4', '', '7'],
      ['I', 'I7', '1', '', '7'], ['I', 'I7', '1', '', '7'], ['V', 'V7', '5', '', '7'], ['IV', 'IV7', '4', '', '7'], ['I', 'I7', '1', '', '7'], ['V', 'V7', '5', '', '7']] },
  { id: 'turn', genres: ['Jazz', 'City pop'], mode: 'major', name: 'Jazz turnaround', alt: 'I \u2013 vi \u2013 ii \u2013 V', tag: 'Jazz', hint: 'Loops back to the start of a tune. Ends on V so it wants to begin again.',
    steps: [['I', 'Imaj7', '1', '', 'maj7'], ['vi', 'vi7', '6', 'm', 'm7'], ['ii', 'ii7', '2', 'm', 'm7'], ['V', 'V7', '5', '', '7']] },
  { id: 'circle', genres: ['Jazz', 'Classical', 'J-pop'], mode: 'major', name: 'Circle progression', alt: 'iii \u2013 vi \u2013 ii \u2013 V \u2013 I', tag: 'Jazz / classical', hint: 'Each chord falls a fifth to the next, all the way home. Follow it on the circle of fifths.',
    steps: [['iii', 'iii7', '3', 'm', 'm7'], ['vi', 'vi7', '6', 'm', 'm7'], ['ii', 'ii7', '2', 'm', 'm7'], ['V', 'V7', '5', '', '7'], ['I', 'Imaj7', '1', '', 'maj7']] },
  { id: 'canon', genres: ['Classical', 'C-pop', 'J-pop', 'Pop'], mode: 'major', name: 'Pachelbel\u2019s Canon', alt: 'I \u2013 V \u2013 vi \u2013 iii \u2013 IV \u2013 I \u2013 IV \u2013 V', tag: 'Classical / pop', hint: 'The famous wedding piece. Its bass line steps down and many pop songs borrow it.',
    steps: [['I', 'Imaj7', '1', '', 'maj7'], ['V', 'V7', '5', '', '7'], ['vi', 'vi7', '6', 'm', 'm7'], ['iii', 'iii7', '3', 'm', 'm7'], ['IV', 'IVmaj7', '4', '', 'maj7'], ['I', 'Imaj7', '1', '', 'maj7'], ['IV', 'IVmaj7', '4', '', 'maj7'], ['V', 'V7', '5', '', '7']] },
  { id: 'm251', genres: ['Jazz', 'Bossa nova'], mode: 'minor', name: 'Minor 2\u20135\u20131', alt: 'ii\u00f8 \u2013 V \u2013 i', tag: 'Jazz', hint: 'The 2\u20135\u20131 in a minor key: a half-diminished ii, a dominant V, home to minor i.',
    steps: [['ii\u00b0', 'ii\u00f87', '2', '\u00b0', 'm7\u266d5'], ['V', 'V7', '5', '', '7'], ['i', 'i7', '1', 'm', 'm7']] },
  { id: 'andalusian', genres: ['Flamenco', 'Rock', 'Film'], mode: 'minor', name: 'Andalusian cadence', alt: 'i \u2013 \u266dVII \u2013 \u266dVI \u2013 V', tag: 'Flamenco / rock', hint: 'Steps down to a dramatic major V. Spanish and flamenco flavour.',
    steps: [['i', 'i7', '1', 'm', 'm7'], ['\u266dVII', '\u266dVII7', 'b7', '', '7'], ['\u266dVI', '\u266dVImaj7', 'b6', '', 'maj7'], ['V', 'V7', '5', '', '7']] },
  { id: 'epic', genres: ['Rock', 'Film', 'K-pop'], mode: 'minor', name: 'Epic minor', alt: 'i \u2013 \u266dVI \u2013 \u266dIII \u2013 \u266dVII', tag: 'Rock / film', hint: 'A powerful minor loop used in rock ballads and film music.',
    steps: [['i', 'i7', '1', 'm', 'm7'], ['\u266dVI', '\u266dVImaj7', 'b6', '', 'maj7'], ['\u266dIII', '\u266dIIImaj7', 'b3', '', 'maj7'], ['\u266dVII', '\u266dVII7', 'b7', '', '7']] },
  { id: 'minor145', genres: ['Blues', 'Classical'], mode: 'minor', name: 'Minor blues shape', alt: 'i \u2013 iv \u2013 V \u2013 i', tag: 'Blues / classical', hint: 'The three main chords of a minor key, with a major V for a strong pull home.',
    steps: [['i', 'i7', '1', 'm', 'm7'], ['iv', 'iv7', '4', 'm', 'm7'], ['V', 'V7', '5', '', '7'], ['i', 'i7', '1', 'm', 'm7']] },
  { id: 'minorpop', genres: ['Pop', 'Rock'], mode: 'minor', name: 'Minor pop loop', alt: 'i \u2013 \u266dVII \u2013 \u266dVI \u2013 \u266dVII', tag: 'Pop / rock', hint: 'Rocks between i, \u266dVII and \u266dVI, three chords of the natural minor, without the major V.',
    steps: [['i', 'i7', '1', 'm', 'm7'], ['\u266dVII', '\u266dVII7', 'b7', '', '7'], ['\u266dVI', '\u266dVImaj7', 'b6', '', 'maj7'], ['\u266dVII', '\u266dVII7', 'b7', '', '7']] },
  // J-pop, anime, city pop
  { id: 'royal', genres: ['J-pop', 'Anime', 'C-pop'], mode: 'major', name: 'Royal road (\u738b\u9053\u9032\u884c)', alt: 'IV \u2013 V \u2013 iii \u2013 vi', tag: 'J-pop / anime', hint: 'The signature J-pop chorus: it lifts from IV to V, then lands on the minor chords instead of going home, so it feels bittersweet and keeps moving. Very common in anime themes.',
    steps: [['IV', 'IVmaj7', '4', '', 'maj7'], ['V', 'V7', '5', '', '7'], ['iii', 'iii7', '3', 'm', 'm7'], ['vi', 'vi7', '6', 'm', 'm7']] },
  { id: 'royalhome', genres: ['J-pop', 'Anime', 'C-pop', 'Ballad'], mode: 'major', name: 'Royal road, going home (4536251)', alt: 'IV \u2013 V \u2013 iii \u2013 vi \u2013 ii \u2013 V \u2013 I', tag: 'J-pop / C-pop', hint: 'The royal road continued down the circle of fifths (vi \u2013 ii \u2013 V \u2013 I) until it resolves. A big, satisfying chorus ending. Chinese-language pop calls it 4536251, after its scale numbers.',
    steps: [['IV', 'IVmaj7', '4', '', 'maj7'], ['V', 'V7', '5', '', '7'], ['iii', 'iii7', '3', 'm', 'm7'], ['vi', 'vi7', '6', 'm', 'm7'], ['ii', 'ii7', '2', 'm', 'm7'], ['V', 'V7', '5', '', '7'], ['I', 'Imaj7', '1', '', 'maj7']] },
  { id: 'royalsec', genres: ['J-pop', 'K-pop', 'Anime'], mode: 'major', name: 'Royal road with a push', alt: 'IV \u2013 V \u2013 III \u2013 vi', tag: 'J-pop / K-pop', hint: 'The royal road with iii turned major (III, the V of vi). That secondary dominant pulls hard into vi: a dramatic pre-chorus or chorus lift.',
    steps: [['IV', 'IVmaj7', '4', '', 'maj7'], ['V', 'V7', '5', '', '7'], ['III', 'III7', '3', '', '7'], ['vi', 'vi7', '6', 'm', 'm7']] },
  { id: 'komuro', genres: ['J-pop', 'C-pop', 'Anime'], mode: 'major', name: 'Komuro progression (\u5c0f\u5ba4\u9032\u884c)', alt: 'vi \u2013 IV \u2013 V \u2013 I', tag: 'J-pop / C-pop', hint: 'Named after producer Tetsuya Komuro. Starts on the minor vi and climbs back home to I, so every repeat feels like a payoff. Written 6\u20134\u20135\u20131 in scale numbers; in Chinese-language pop it is called \u5c0f\u5ba4\u8fdb\u884c, the Komuro progression.',
    steps: [['vi', 'vi7', '6', 'm', 'm7'], ['IV', 'IVmaj7', '4', '', 'maj7'], ['V', 'V7', '5', '', '7'], ['I', 'Imaj7', '1', '', 'maj7']] },
  { id: '6453', genres: ['J-pop', 'Anime'], mode: 'major', name: '6\u20134\u20135\u20133', alt: 'vi \u2013 IV \u2013 V \u2013 iii', tag: 'J-pop', hint: 'The Komuro progression ending on iii instead of home. It stays unresolved, so it suits verses and bittersweet moments; many songs use 6\u20134\u20135\u20133 in the verse and 6\u20134\u20135\u20131 in the chorus.',
    steps: [['vi', 'vi7', '6', 'm', 'm7'], ['IV', 'IVmaj7', '4', '', 'maj7'], ['V', 'V7', '5', '', '7'], ['iii', 'iii7', '3', 'm', 'm7']] },
  { id: 'marusa', genres: ['J-pop', 'City pop', 'R&B / soul'], mode: 'major', name: 'Just the Two of Us (\u4e38\u30b5\u9032\u884c)', alt: 'IVmaj7 \u2013 III7 \u2013 vi7 \u2013 v7 I7', tag: 'City pop / J-pop', hint: 'The jazzy loop from the 1981 soul hit, now everywhere in J-pop. The major III7 pulls into vi, then a minor v and I7 lead back to IV. Floating, stylish and a little melancholy. Best with 7th chords.',
    steps: [['IV', 'IVmaj7', '4', '', 'maj7'], ['III', 'III7', '3', '', '7'], ['vi', 'vi7', '6', 'm', 'm7'], ['v', 'v7', '5', 'm', 'm7'], ['I', 'I7', '1', '', '7']] },
  // C-pop (Mandopop / Cantopop)
  { id: '4536251', genres: ['Pop'], mode: 'major', name: 'Falling fifths from III7', alt: 'IV \u2013 III7 \u2013 vi \u2013 ii \u2013 V \u2013 I', tag: 'Pop', hint: 'Like 4536251 with the V left out and iii turned into III7, the V of vi: from III7 it falls down the circle of fifths (vi \u2013 ii \u2013 V \u2013 I) all the way home. Rich, and always pulling forward.',
    steps: [['IV', 'IVmaj7', '4', '', 'maj7'], ['III', 'III7', '3', '', '7'], ['vi', 'vi7', '6', 'm', 'm7'], ['ii', 'ii7', '2', 'm', 'm7'], ['V', 'V7', '5', '', '7'], ['I', 'Imaj7', '1', '', 'maj7']] },
  { id: '4321', genres: ['C-pop', 'R&B / soul', 'Neo-soul'], mode: 'major', name: 'Stepping down 4\u20133\u20132\u20131', alt: 'IV \u2013 iii \u2013 ii \u2013 I', tag: 'C-pop / R&B', hint: 'Each chord is one step lower than the last, a smooth slide home. With 7th chords (IVmaj7 \u2013 iii7 \u2013 ii7 \u2013 Imaj7) it is a classic R&B and neo-soul sound.',
    steps: [['IV', 'IVmaj7', '4', '', 'maj7'], ['iii', 'iii7', '3', 'm', 'm7'], ['ii', 'ii7', '2', 'm', 'm7'], ['I', 'Imaj7', '1', '', 'maj7']] },
  { id: '1564', genres: ['C-pop', 'Pop'], mode: 'major', name: 'Canon, first half', alt: 'I \u2013 V \u2013 vi \u2013 iii \u2013 IV', tag: 'C-pop / pop', hint: 'The opening of the Canon progression, used on its own in many Mandopop and Cantopop ballads before it turns to IV \u2013 I \u2013 IV \u2013 V or IV \u2013 V \u2013 I.',
    steps: [['I', 'Imaj7', '1', '', 'maj7'], ['V', 'V7', '5', '', '7'], ['vi', 'vi7', '6', 'm', 'm7'], ['iii', 'iii7', '3', 'm', 'm7'], ['IV', 'IVmaj7', '4', '', 'maj7']] },
  // K-pop, R&B, gospel, rock
  { id: 'kpoplift', genres: ['Pop'], mode: 'major', name: 'Step-up climb', alt: 'ii \u2013 iii \u2013 IV \u2013 V', tag: 'Pop', hint: 'Climbs one scale step per chord up to V, building tension, for example just before a chorus.',
    steps: [['ii', 'ii7', '2', 'm', 'm7'], ['iii', 'iii7', '3', 'm', 'm7'], ['IV', 'IVmaj7', '4', '', 'maj7'], ['V', 'V7', '5', '', '7']] },
  { id: 'gospel', genres: ['Gospel', 'R&B / soul', 'Pop'], mode: 'major', name: 'Minor plagal (gospel)', alt: 'I \u2013 IV \u2013 iv \u2013 I', tag: 'Gospel / soul', hint: 'IV turns minor (iv, borrowed from the minor key) before going home. A warm, tearful "amen" sound used in gospel, soul and big ballads.',
    steps: [['I', 'Imaj7', '1', '', 'maj7'], ['IV', 'IVmaj7', '4', '', 'maj7'], ['iv', 'iv7', '4', 'm', 'm7'], ['I', 'Imaj7', '1', '', 'maj7']] },
  { id: 'mixo', genres: ['Rock', 'Folk'], mode: 'major', name: 'Mixolydian rock', alt: 'I \u2013 \u266dVII \u2013 IV \u2013 I', tag: 'Rock', hint: 'The borrowed \u266dVII chord gives a laid-back classic-rock and anthem sound, instead of the usual V.',
    steps: [['I', 'I7', '1', '', '7'], ['\u266dVII', '\u266dVIImaj7', 'b7', '', 'maj7'], ['IV', 'IVmaj7', '4', '', 'maj7'], ['I', 'I7', '1', '', '7']] },
  { id: 'neosoul', genres: ['Neo-soul', 'R&B / soul', 'Jazz'], mode: 'major', name: 'Neo-soul loop', alt: 'ii7 \u2013 iii7 \u2013 IVmaj7 \u2013 iii7', tag: 'Neo-soul', hint: 'Rocks gently around ii, iii and IV without ever landing on I, so it floats. Play it with 7th chords for the smooth neo-soul colour.',
    steps: [['ii', 'ii7', '2', 'm', 'm7'], ['iii', 'iii7', '3', 'm', 'm7'], ['IV', 'IVmaj7', '4', '', 'maj7'], ['iii', 'iii7', '3', 'm', 'm7']] },
  // minor keys
  { id: 'mroyal', genres: ['J-pop', 'Anime'], mode: 'minor', name: 'Royal road in minor', alt: '\u266dVI \u2013 \u266dVII \u2013 v \u2013 i', tag: 'J-pop / anime', hint: 'The royal road shape in a minor key: up from \u266dVI to \u266dVII, then down to the minor home. Dramatic and emotional, common in anime openings.',
    steps: [['\u266dVI', '\u266dVImaj7', 'b6', '', 'maj7'], ['\u266dVII', '\u266dVII7', 'b7', '', '7'], ['v', 'v7', '5', 'm', 'm7'], ['i', 'i7', '1', 'm', 'm7']] },
  { id: 'mroyalV', genres: ['J-pop', 'Anime', 'C-pop'], mode: 'minor', name: 'Minor climb to V', alt: '\u266dVI \u2013 \u266dVII \u2013 V \u2013 i', tag: 'J-pop / C-pop', hint: 'Like the minor royal road, but with a major V for a much stronger pull home. A favourite for powerful minor-key choruses.',
    steps: [['\u266dVI', '\u266dVImaj7', 'b6', '', 'maj7'], ['\u266dVII', '\u266dVII7', 'b7', '', '7'], ['V', 'V7', '5', '', '7'], ['i', 'i7', '1', 'm', 'm7']] },
  { id: 'mcircle', genres: ['K-pop', 'Pop', 'Jazz'], mode: 'minor', name: 'Minor circle', alt: 'i \u2013 iv \u2013 \u266dVII \u2013 \u266dIII', tag: 'K-pop / pop', hint: 'Falls by fifths through the minor key (i, iv, \u266dVII, \u266dIII), ending on the bright relative major. Moody but hopeful.',
    steps: [['i', 'i7', '1', 'm', 'm7'], ['iv', 'iv7', '4', 'm', 'm7'], ['\u266dVII', '\u266dVII7', 'b7', '', '7'], ['\u266dIII', '\u266dIIImaj7', 'b3', '', 'maj7']] },
  { id: 'aeolian', genres: ['K-pop', 'Rock', 'Film'], mode: 'minor', name: 'Aeolian cadence', alt: 'i \u2013 \u266dVI \u2013 \u266dVII \u2013 i', tag: 'Rock / K-pop', hint: 'Climbs \u266dVI \u2013 \u266dVII back to the minor home: a powerful, heroic minor ending used in rock, film and dark pop.',
    steps: [['i', 'i7', '1', 'm', 'm7'], ['\u266dVI', '\u266dVImaj7', 'b6', '', 'maj7'], ['\u266dVII', '\u266dVII7', 'b7', '', '7'], ['i', 'i7', '1', 'm', 'm7']] },
];
function progChords(def, tonicName, seventh) {
  return def.steps.map((s) => {
    const sym = seventh ? s[4] : s[3];
    const root = spell(tonicName, s[2]);
    return { roman: seventh ? s[1] : s[0], name: root.name + sym, tones: CHORD_FORMULA[sym].split(' ').map((l) => spell(root.name, l)) };
  });
}

/* ---------- Modelled guitar strings (Karplus\u2013Strong with a tuned loop) ----------
   A burst of noise shaped like a pick or a finger goes round a delay line as long as one cycle of the note;
   a gentle low-pass on each trip makes the high harmonics die first, the way a real string does. */
const GUITARS = {
  steel:   { name: 'Acoustic (steel)', bright: 0.85, pick: 0.13, damp: 0.16, t60: 8, tilt: 0.45, len: 2.8, gain: 1.0 },
  nylon:   { name: 'Classical (nylon)', bright: 0.32, pick: 0.22, damp: 0.4, t60: 5.5, tilt: 0.45, len: 2.6, gain: 1.25 },
  clean:   { name: 'Electric clean', bright: 0.6, pick: 0.17, damp: 0.24, t60: 10, tilt: 0.35, len: 3.0, gain: 1.0 },
  jazz:    { name: 'Electric jazz', bright: 0.35, pick: 0.25, damp: 0.42, t60: 8, tilt: 0.5, len: 3.0, gain: 1.15 },
  crunch:  { name: 'Electric crunch', bright: 0.7, pick: 0.15, damp: 0.22, t60: 9, tilt: 0.35, len: 3.0, gain: 0.8 },
};
function ksRender(sr, freq, g, seed) {
  const len = Math.floor(sr * g.len);
  const out = new Float32Array(len);
  const N = sr / freq;
  const damp = g.damp;
  const L = Math.max(2, Math.floor(N - damp - 0.1));
  const frac = N - damp - L;                       // the rest of the cycle, made up by an all-pass filter
  const C = (1 - frac) / (1 + frac);
  // how much is lost per trip so the note fades in t60 seconds (high notes a little faster)
  const t60 = g.t60 * Math.pow(110 / freq, g.tilt);
  const rho = Math.pow(10, -3 / (t60 * freq));
  // excitation: one cycle of shaped noise, with a notch from the pluck position
  let s = seed || 12345;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const ex = new Float32Array(L + 1);
  let lp = 0;
  for (let i = 0; i <= L; i++) { lp += g.bright * (rnd() - lp); ex[i] = lp; }
  const P = Math.max(1, Math.round(L * g.pick));
  const ex2 = new Float32Array(L + 1);
  let mean = 0;
  for (let i = 0; i <= L; i++) { ex2[i] = ex[i] - (i >= P ? ex[i - P] : 0); mean += ex2[i]; }
  mean /= L + 1;
  const M = L + 4;
  const hist = new Float32Array(M);
  let w = 0, apX = 0, apY = 0, peak = 0;
  for (let n = 0; n < len; n++) {
    const d1 = hist[(w - L + M) % M], d2 = hist[(w - L - 1 + M) % M];
    const lo = rho * ((1 - damp) * d1 + damp * d2);
    const ap = C * lo + apX - C * apY;
    apX = lo; apY = ap;
    const y = (n <= L ? ex2[n] - mean : 0) + ap;
    hist[w] = y;
    w = (w + 1) % M;
    out[n] = y;
    const a = Math.abs(y);
    if (a > peak) peak = a;
  }
  if (peak > 0) for (let n = 0; n < len; n++) out[n] /= peak;
  // a soft start so there is no click
  for (let n = 0; n < Math.min(len, 32); n++) out[n] *= n / 32;
  return out;
}

/* ---------- What usually comes next: common chord moves, by job in the key ----------
   strong = the move the ear expects; common = used all the time; colour = a surprise or a borrowed flavour */
function romanBase(r) {
  return String(r).replace('maj7', '').replace('\u00f87', '\u00b0').replace('\u00b07', '\u00b0').replace(/7/g, '');
}
const NEXT = {
  major: {
    'I': [['IV', 'strong', 'Steps away from home. Bright and open.'], ['V', 'strong', 'Builds tension that wants to come back.'], ['vi', 'common', 'The sad cousin of I.'], ['ii', 'common', 'Starts a 2\u20135\u20131.'], ['iii', 'colour', 'A soft, dreamy step.'], ['V/vi', 'colour', 'Pulls hard toward vi.'], ['\u266dVII', 'colour', 'Borrowed rock flavour.']],
    'ii': [['V', 'strong', 'The 2\u20135: the most common move in jazz.'], ['vii\u00b0', 'common', 'Another way to lead home.'], ['IV', 'colour', 'Steps down gently.'], ['V/V', 'colour', 'Extra push toward V.']],
    'iii': [['vi', 'strong', 'Falls a fifth, round the circle.'], ['IV', 'common', 'Steps up to IV.'], ['ii', 'colour', 'Slides toward a 2\u20135.']],
    'IV': [['V', 'strong', 'Lifts to V, ready to go home.'], ['I', 'common', 'The "amen" ending.'], ['ii', 'common', 'A gentle step down.'], ['iv', 'colour', 'Borrowed minor iv: bittersweet.'], ['vi', 'colour', 'Turns the mood darker.']],
    'V': [['I', 'strong', 'Home! The strongest ending there is.'], ['vi', 'common', 'A surprise ending (deceptive cadence).'], ['IV', 'colour', 'A rock and blues move.']],
    'vi': [['ii', 'strong', 'Falls a fifth toward V.'], ['IV', 'common', 'Pop\u2019s favourite move.'], ['V', 'common', 'Climbs back toward home.'], ['iii', 'colour', 'A wistful step down.']],
    'vii\u00b0': [['I', 'strong', 'Resolves up to home.'], ['iii', 'colour', 'A softer landing.']],
    'V/ii': [['ii', 'strong', 'Resolves to the chord it points at.']], 'V/iii': [['iii', 'strong', 'Resolves to the chord it points at.']],
    'V/IV': [['IV', 'strong', 'Resolves to the chord it points at.']], 'V/V': [['V', 'strong', 'Resolves to the chord it points at.']],
    'V/vi': [['vi', 'strong', 'Resolves to the chord it points at.']],
    'iv': [['I', 'strong', 'A bittersweet return home.'], ['V', 'common', 'Heads for V.']],
    '\u266dIII': [['\u266dVI', 'common', 'Falls a fifth.'], ['IV', 'common', 'Steps back into the key.']],
    '\u266dVI': [['\u266dVII', 'strong', 'An epic climb...'], ['V', 'common', 'Drops a half step to V.']],
    '\u266dVII': [['I', 'strong', 'Rock-style return home.'], ['IV', 'common', 'Steps down to IV.']],
    '\u266dII': [['I', 'strong', 'As \u266dII7 it is the tritone substitute for V7 and slides down a half step to home.'], ['V', 'common', 'As a plain major chord it is the Neapolitan, which leads to V.']],
  },
  minor: {
    'i': [['iv', 'strong', 'Steps away from home.'], ['V', 'strong', 'Tension that wants to come back.'], ['\u266dVI', 'common', 'Warm and dramatic.'], ['\u266dVII', 'common', 'Rock and folk favourite.'], ['ii\u00b0', 'common', 'Starts a minor 2\u20135\u20131.'], ['\u266dIII', 'colour', 'Opens up to the relative major.']],
    'ii\u00b0': [['V', 'strong', 'The minor 2\u20135.']],
    '\u266dIII': [['\u266dVI', 'strong', 'Falls a fifth.'], ['iv', 'common', 'Heads back to minor.'], ['\u266dVII', 'common', 'Climbs a step.']],
    'iv': [['V', 'strong', 'Lifts to V, ready to go home.'], ['i', 'common', 'A soft return home.'], ['\u266dVII', 'common', 'Rock-style move.']],
    'v': [['i', 'common', 'A gentle return home.'], ['\u266dVI', 'common', 'Keeps it moving.']],
    'V': [['i', 'strong', 'Home! The strongest ending.'], ['\u266dVI', 'common', 'A surprise ending (deceptive cadence).']],
    '\u266dVI': [['\u266dVII', 'strong', 'An epic climb...'], ['V', 'common', 'Steps down to V (the Andalusian move).'], ['iv', 'colour', 'Gentle and sad.'], ['\u266dIII', 'colour', 'Brighter and lifting.']],
    '\u266dVII': [['\u266dIII', 'strong', 'Falls a fifth.'], ['i', 'common', 'Back home, rock style.'], ['\u266dVI', 'common', 'Steps back down.']],
    'vii\u00b0': [['i', 'strong', 'Resolves up to home.']],
    'IV': [['i', 'common', 'Dorian flavour, back home.'], ['\u266dVII', 'common', 'Keeps the Dorian sound.']],
    '\u266dII': [['V', 'strong', 'The Neapolitan leading to V.']],
    'V/III': [['\u266dIII', 'strong', 'Resolves to the chord it points at.']], 'V/iv': [['iv', 'strong', 'Resolves to the chord it points at.']],
    'V/VI': [['\u266dVI', 'strong', 'Resolves to the chord it points at.']],
  },
};
function nextMoves(roman, mode) {
  return (NEXT[mode === 'minor' ? 'minor' : 'major'][romanBase(roman)] || []).map(([to, kind, why]) => ({ to, kind, why }));
}

/* ---------- Hearing chords: which notes are sounding (a chroma), then which chord fits best ---------- */
function fftInPlace(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < half; k++) {
        const a = i + k, b = a + half;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
      }
    }
  }
}
const CHROMA_N = 4096;
const HANN = (() => { const w = new Float32Array(CHROMA_N); for (let i = 0; i < CHROMA_N; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (CHROMA_N - 1)); return w; })();
// Makes a ~11 kHz copy of the sound: plenty for guitar notes, and four times less work
function downTo11k(x, sr) {
  const f = Math.max(1, Math.round(sr / 11025));
  const n = Math.floor(x.length / f);
  const y = new Float32Array(n);
  // a simple low-pass first (two one-pole passes), then keep every f-th sample
  const a = Math.exp(-2 * Math.PI * 2200 / sr);
  let p1 = 0, p2 = 0, k = 0;
  for (let i = 0; i < n * f; i++) {
    p1 = (1 - a) * x[i] + a * p1; p2 = (1 - a) * p1 + a * p2;
    if (i % f === f - 1) y[k++] = p2;
  }
  return { x: y, sr: sr / f };
}
// One frame (CHROMA_N samples from `start`): how strongly each of the 12 notes sounds, plus the same for the bass alone
// tune: how far (in semitones, -0.5 to 0.5) the guitar is from standard A = 440 tuning; the notes are read relative to it
function chromaFrame(x, sr, start, tune, deepBass) {
  const tn = tune || 0;
  // low: for whole songs, listen further down for the bass (a bass guitar goes to E1, 41 Hz)
  const lowHz = deepBass ? 45 : 75, lowM = deepBass ? 31 : 38;
  const re = new Float64Array(CHROMA_N), im = new Float64Array(CHROMA_N);
  let e = 0;
  for (let i = 0; i < CHROMA_N; i++) { const v = x[start + i] || 0; e += v * v; re[i] = v * HANN[i]; }
  fftInPlace(re, im);
  const half = CHROMA_N / 2;
  const mag = new Float64Array(half);
  let mx = 0;
  for (let i = 1; i < half; i++) { mag[i] = Math.hypot(re[i], im[i]); if (mag[i] > mx) mx = mag[i]; }
  const chroma = new Float64Array(12), bass = new Float64Array(12);
  const binHz = sr / CHROMA_N;
  const lo = Math.floor(lowHz / binHz), hi = Math.min(half - 2, Math.ceil(1700 / binHz));
  let lowest = -1;
  const peaks = [];
  for (let i = Math.max(2, lo); i <= hi; i++) {
    const m = mag[i];
    if (m < mx * 0.04 || m < mag[i - 1] || m < mag[i + 1]) continue;
    // where exactly the peak sits between bins
    const a = mag[i - 1], c = mag[i + 1];
    const d = (a - c) / (2 * (a - 2 * m + c) || 1);
    peaks.push({ f: (i + d) * binHz, m });
  }
  // a peak that is the 3rd, 5th or 6th harmonic of a lower peak is mostly overtone, not a played note
  const near = (f) => peaks.find((p) => Math.abs(p.f - f) < Math.max(binHz * 1.2, f * 0.025));
  let ts = 0, tc = 0;   // which way the notes lean from the semitone grid (for working out the tuning)
  peaks.forEach((p) => {
    let w = Math.sqrt(p.m);
    for (const h of [3, 5, 6]) { const q = near(p.f / h); if (q && q.m > p.m * 0.25) { w *= 0.3; break; } }
    const raw = 69 + 12 * Math.log2(p.f / 440);
    ts += w * Math.sin(2 * Math.PI * raw); tc += w * Math.cos(2 * Math.PI * raw);
    const midi = raw - tn;
    const pc = ((Math.round(midi) % 12) + 12) % 12;
    const off = Math.abs(midi - Math.round(midi));
    w *= (1 - off) * (p.f < 900 ? 1 : 900 / p.f);
    chroma[pc] += w;
    if (p.f < 260) { bass[pc] += w; if (lowest < 0 && p.m > mx * 0.12) lowest = pc; }
  });
  // the bass note: the lowest note whose fundamental is really there and whose overtones back it up
  // (more reliable than "the lowest peak": a low string's fundamental is often weaker than its overtones)
  const at = (f) => { const i = Math.round(f / binHz); let m = 0; for (let j = i - 1; j <= i + 1; j++) if (j > 0 && j < half) m = Math.max(m, mag[j]); return m; };
  const cands = [];
  let sMax = 0;
  for (let m = lowM; m <= 66; m++) {
    const f0 = 440 * Math.pow(2, (m - tn - 69) / 12);
    const a1 = at(f0), sc = a1 + 0.8 * at(2 * f0) + 0.6 * at(3 * f0) + 0.4 * at(4 * f0);
    cands.push({ m, a1, sc });
    if (sc > sMax) sMax = sc;
  }
  let low = -1;
  for (let k = 0; k < cands.length; k++) {
    const c = cands[k];
    if (c.a1 < mx * 0.04 || c.sc < sMax * 0.45) continue;
    if ((k && cands[k - 1].a1 > c.a1) || (k + 1 < cands.length && cands[k + 1].a1 > c.a1)) continue;
    low = c.m % 12;
    break;
  }
  return { chroma, bass, lowest: low >= 0 ? low : lowest, rms: Math.sqrt(e / CHROMA_N), ts, tc };
}
// the tuning from the leaning of many notes: their average offset from the nearest semitone (a circular average)
function tuneFrom(ts, tc) {
  if (!ts && !tc) return 0;
  const v = Math.atan2(ts, tc) / (2 * Math.PI);
  // nearly half a semitone out could be either way: then assume standard tuning rather than guess wrong
  return Math.abs(v) > 0.4 ? 0 : v;
}
// The chord types the listener knows (each with its notes and how much each note counts)
const HEAR_TYPES = [
  { sym: '', iv: [0, 4, 7], w: [1, 0.9, 0.8], bias: 1 },
  { sym: 'm', iv: [0, 3, 7], w: [1, 0.9, 0.8], bias: 1 },
  { sym: '7', iv: [0, 4, 7, 10], w: [1, 0.85, 0.75, 0.8], bias: 0.95 },
  { sym: 'maj7', iv: [0, 4, 7, 11], w: [1, 0.85, 0.75, 0.8], bias: 0.95 },
  { sym: 'm7', iv: [0, 3, 7, 10], w: [1, 0.85, 0.75, 0.8], bias: 0.95 },
  { sym: 'sus4', iv: [0, 5, 7], w: [1, 0.9, 0.8], bias: 0.95 },
  { sym: 'sus2', iv: [0, 2, 7], w: [1, 0.9, 0.8], bias: 0.95 },
  { sym: '\u00b0', iv: [0, 3, 6], w: [1, 0.9, 0.9], bias: 0.93 },
  // the darker and stranger ones: dim7 and aug repeat every few frets, so their root comes from the bass note
  { sym: '\u00b07', iv: [0, 3, 6, 9], w: [1, 0.9, 0.9, 0.9], bias: 0.94 , refine: true },
  { sym: 'm7\u266d5', iv: [0, 3, 6, 10], w: [1, 0.85, 0.85, 0.8], bias: 0.94 , refine: true },
  { sym: '+', iv: [0, 4, 8], w: [1, 0.9, 0.9], bias: 0.92 , refine: true },
  { sym: '6', iv: [0, 4, 7, 9], w: [1, 0.85, 0.75, 0.8], bias: 0.91 , refine: true },
  { sym: 'm6', iv: [0, 3, 7, 9], w: [1, 0.85, 0.75, 0.8], bias: 0.91 , refine: true },
  { sym: '7sus4', iv: [0, 5, 7, 10], w: [1, 0.85, 0.75, 0.8], bias: 0.93 , refine: true },
  // ninth chords: five notes, often played without the 5th; mostly found by extendOf below
  { sym: '9', iv: [0, 4, 7, 10, 2], w: [1, 0.85, 0.6, 0.8, 0.75], bias: 0.88 },
  { sym: 'maj9', iv: [0, 4, 7, 11, 2], w: [1, 0.85, 0.6, 0.8, 0.75], bias: 0.88 },
  { sym: 'm9', iv: [0, 3, 7, 10, 2], w: [1, 0.85, 0.6, 0.8, 0.75], bias: 0.88 },
];
const HEAR_TEMPLATES = (() => {
  const out = [];
  for (let r = 0; r < 12; r++) HEAR_TYPES.forEach((t, ti) => {
    const v = new Float64Array(12);
    t.iv.forEach((s, k) => { v[(r + s) % 12] = t.w[k]; });
    let n = 0;
    for (let i = 0; i < 12; i++) n += v[i] * v[i];
    n = Math.sqrt(n);
    for (let i = 0; i < 12; i++) v[i] /= n;
    out.push({ root: r, type: ti, sym: t.sym, v, bias: t.bias, refine: !!t.refine });
  });
  return out;
})();
// Scores every chord against one chroma; the best come first
const HEAR_LOW = { w: 0.06 };
const HEAR_7 = { b7: 0.45, maj7: 0.45, m7: 0.5 };
function scoreChroma(chroma, bass, low) {
  let n = 0, bm = 0;
  for (let i = 0; i < 12; i++) { n += chroma[i] * chroma[i]; if (bass && bass[i] > bm) bm = bass[i]; }
  n = Math.sqrt(n);
  if (!n) return [];
  // types marked refine are never guessed from the template alone: the note check (extendOf) finds them
  return HEAR_TEMPLATES.filter((t) => !t.refine).map((t) => {
    let s = 0;
    for (let i = 0; i < 12; i++) s += t.v[i] * chroma[i];
    s = (s / n) * t.bias;
    if (bass && bm > 0) s += 0.07 * (bass[t.root] / bm);   // guitar chords usually have their root lowest
    if (low >= 0 && t.root === low) s += HEAR_LOW.w;       // and the lowest note heard is the strongest hint at the root
    return { root: t.root, type: t.type, sym: t.sym, score: s };
  }).sort((a, b) => b.score - a.score);
}
// What chord is this one moment of sound? (used for live listening)
// prior(root, sym) may add a small bonus (for example to chords that belong to the key in use)
// sevenths: templates alone mix up C and Cmaj7 (the 3rd's overtone lands on the 7th), so the 7th is decided by how strong it is
// next to the three notes of the triad (measured on recorded guitars)
function seventhOf(chroma, r, sym, allow) {
  const fam = { '': 'M', '7': 'M', maj7: 'M', m: 'm', m7: 'm' }[sym];
  if (!fam) return sym;
  const tri = (chroma[r] + chroma[(r + (fam === 'M' ? 4 : 3)) % 12] + chroma[(r + 7) % 12]) / 3;
  if (!(tri > 0)) return sym;
  const b7 = chroma[(r + 10) % 12] / tri, M7 = chroma[(r + 11) % 12] / tri;
  const ok = (s) => !allow || allow.has(s);
  if (fam === 'M') return b7 >= HEAR_7.b7 && b7 > M7 && ok('7') ? '7' : M7 >= HEAR_7.maj7 && ok('maj7') ? 'maj7' : '';
  return b7 >= HEAR_7.m7 && ok('m7') ? 'm7' : 'm';
}
// After the templates pick the root: which notes are really there, measured against the root, 3rd and 5th
// (thresholds measured on recorded guitars). This is what tells C from C6, Cmaj7, C9, Cdim from Cm, Csus4 from C7sus4.
const HEAR_9 = { n9: 0.45 };
const HEAR_X = { third: 0.25, sus4: 0.67, sus2: 0.5, dim5: 0.27, aug5: 0.4, six: 0.3, dim7: 0.3, s7: 0.45, susRatio: 2 };
const HEAR_FALLBACK = { '\u00b07': '\u00b0', 'm7\u266d5': 'm7', '+': '', '6': '', 'm6': 'm', '7sus4': 'sus4', '9': '7', maj9: 'maj7', m9: 'm7' };
function extendOf(chroma, r, sym, allow) {
  const X = HEAR_X;
  const ok = (s) => !allow || allow.has(s);
  const c = chroma, M3 = c[(r + 4) % 12], m3 = c[(r + 3) % 12], p5 = c[(r + 7) % 12];
  const base = (c[r] + p5 + Math.max(M3, m3)) / 3;
  if (!(base > 0)) return sym;
  const g = (i) => c[(r + i) % 12] / base;
  // a sus chord's 2nd or 4th rings far louder than any 3rd (a faint 3rd is usually the last chord still ringing)
  const th = Math.max(g(3), g(4));
  const sus = g(5) >= X.sus4 && g(5) > X.susRatio * th && g(5) > g(2) ? 4 : g(2) >= X.sus2 && g(2) > X.susRatio * 1.25 * th && g(10) < X.s7 && g(11) < X.s7 ? 2 : 0;
  const hasM = !sus && g(4) >= X.third && g(4) >= g(3), hasm = !sus && g(3) >= X.third && g(3) > g(4);
  let out;
  if (sus === 4) out = g(10) >= X.s7 ? '7sus4' : 'sus4';
  else if (sus === 2) out = 'sus2';
  else if (hasm && g(6) >= X.dim5 && g(6) > g(7)) out = g(9) >= X.dim7 && g(9) > g(10) ? '\u00b07' : g(10) >= X.s7 ? 'm7\u266d5' : '\u00b0';
  else if (hasM && g(8) >= X.aug5 && g(8) > g(7)) out = '+';
  else if (hasM || hasm) {
    out = seventhOf(chroma, r, hasM ? '' : 'm');
    if ((out === '' || out === 'm') && g(9) >= X.six && g(10) < X.s7) out = hasM ? '6' : 'm6';
    const up = { 7: '9', maj7: 'maj9', m7: 'm9' }[out];
    // the 5th's own overtone lands on the 9th (G \u00d7 3 = D), so part of what sounds there is not a played 9th
    if (up && g(2) - 0.5 * g(7) >= HEAR_9.n9) out = up;
  } else if (g(5) >= X.sus4 && g(5) > g(2)) out = g(10) >= X.s7 ? '7sus4' : 'sus4';
  else if (g(2) >= X.sus2) out = 'sus2';
  else out = sym;
  // only some chord types allowed (Simple mode): fall back to the plainer chord of the same family
  let f = out;
  while (f !== undefined && !ok(f)) f = HEAR_FALLBACK[f];
  return f === undefined ? sym : f;
}
// allow: only these chord types (for example just major, minor and 7 for beginners)
const HEAR_SLASH = { bassShare: 0.45, swap: 0.08 };
// how well one chord's notes match the sound (0..1)
function chordFit(chroma, root, sym) {
  const t = HEAR_TEMPLATES.find((x) => x.root === root && x.sym === sym);
  if (!t) return 0;
  let n = 0, s = 0;
  for (let i = 0; i < 12; i++) { n += chroma[i] * chroma[i]; s += t.v[i] * chroma[i]; }
  return n ? (s / Math.sqrt(n)) * t.bias : 0;
}
// lowSure: the bass note has held steady for a while (only then is it trusted to make a slash chord or move the root)
function hearChord(chroma, bass, rms, prior, low, allow, lowSure) {
  if (!(rms > 0.004)) return null;
  const hasLow = Number.isInteger(low) && low >= 0;
  const pick = (lw) => {
    let list = scoreChroma(chroma, bass, lw);
    if (allow) list = list.filter((c) => allow.has(c.sym));
    if (prior) { list.forEach((c) => { c.score += prior(c.root, c.sym) || 0; }); list.sort((a, b) => b.score - a.score); }
    return list;
  };
  let list = pick(hasLow ? low : -1);
  if (!list.length) return null;
  const typeOf = (sym) => HEAR_TYPES.findIndex((h) => h.sym === sym);
  const settle = (c) => { const sym = extendOf(chroma, c.root, c.sym, allow); return sym === c.sym ? c : { root: c.root, type: typeOf(sym), sym, score: c.score }; };
  let best = settle(list[0]);
  let slash;
  if (hasLow && lowSure !== false && best.root !== low) {
    // most guitar chords are played with the root lowest: if the bass note makes a chord that fits nearly as well, that is the one
    // (C6 rather than Am7, C7sus4 rather than Fsus4, and the root of a dim7 or aug, which repeat every few frets)
    const s2 = extendOf(chroma, low, '', allow);
    let bm = 0;
    for (let i = 0; i < 12; i++) if (bass[i] > bm) bm = bass[i];
    if (s2 && typeOf(s2) >= 0 && (!allow || allow.has(s2)) && chordFit(chroma, low, s2) >= chordFit(chroma, best.root, best.sym) - HEAR_SLASH.swap) {
      best = { root: low, type: typeOf(s2), sym: s2, score: best.score };
    } else if (bm > 0 && bass[low] >= HEAR_SLASH.bassShare * bm) {
      // otherwise a clear bass note that is not in the root's place: a slash chord (C/E, A/B, Am/G), named by what fits the upper notes best
      const free = pick(-1)[0];
      if (free && free.root !== low) best = settle(free);
      if (best.root !== low) slash = low;
    }
  }
  if (best !== list[0]) list = [best].concat(list.filter((c) => !(c.root === best.root && c.sym === best.sym)));
  // when it is not sure, offer the slash reading as the first other guess (tap it to correct)
  if (hasLow && slash === undefined && best.root === low) {
    const free = settle(pick(-1).find((c) => c.root !== low) || list[0]);
    // (not when it is the same notes under another name: Am7 and C6/A sound the same)
    const notes = (c) => { const h = HEAR_TYPES.find((x) => x.sym === c.sym); return h ? h.iv.map((i) => (c.root + i) % 12).sort((a, b) => a - b).join() : ''; };
    if (free.root !== low && notes(free) !== notes(best)) list.splice(1, 0, Object.assign({}, free, { bass: low }));
  }
  const next = list.find((c) => c.root !== best.root || c.type !== best.type);
  const margin = best.score - (next ? next.score : 0);
  // how sure: a strong match that clearly beats the runner-up
  const conf = Math.max(0, Math.min(1, (best.score - 0.62) / 0.3)) * Math.max(0.25, Math.min(1, margin / 0.05));
  return { root: best.root, sym: best.sym, type: best.type, score: best.score, margin, conf, bass: slash, others: list.slice(1, 4) };
}
// A whole recording: chords over time, like a chord track in a DAW
function chordTrack(x, sr, opts) {
  const o = opts || {};
  const d = downTo11k(x, sr);
  const hop = 1024;
  // first listen for the guitar's tuning (a guitar a little sharp or flat should still read right), then read the chords
  let TS = 0, TC = 0;
  for (let s = 0; s + CHROMA_N <= d.x.length; s += hop * 3) { const f = chromaFrame(d.x, d.sr, s, 0); TS += f.ts; TC += f.tc; }
  const tune = o.tune !== undefined ? o.tune : tuneFrom(TS, TC);
  const frames = [];
  let peakRms = 0;
  for (let s = 0; s + CHROMA_N <= d.x.length; s += hop) {
    const f = chromaFrame(d.x, d.sr, s, tune);
    f.t = (s + CHROMA_N / 2) / d.sr;
    frames.push(f);
    if (f.rms > peakRms) peakRms = f.rms;
  }
  if (!frames.length) return { segments: [], frames: 0, key: null, dur: x.length / sr };
  // smooth each frame with its neighbours (about a third of a second)
  const K = 2;
  const sm = frames.map((f, i) => {
    const c = new Float64Array(12), b = new Float64Array(12);
    const lv = new Float64Array(12);
    for (let k = -K; k <= K; k++) { const g = frames[i + k]; if (!g) continue; const w = 1 - Math.abs(k) / (K + 1); for (let p = 0; p < 12; p++) { c[p] += w * g.chroma[p]; b[p] += w * g.bass[p]; } if (g.lowest >= 0) lv[g.lowest] += w; }
    let low = -1, lb = 0;
    for (let p = 0; p < 12; p++) if (lv[p] > lb) { lb = lv[p]; low = p; }
    return { c, b, low: lb >= 1.2 ? low : -1 };
  });
  const S = HEAR_TEMPLATES.length;           // the last state (S) means "no chord"
  const quiet = (f) => f.rms < Math.max(0.004, peakRms * 0.06);
  const emit = frames.map((f, i) => {
    const e = new Float64Array(S + 1);
    if (quiet(f)) { for (let k = 0; k < S; k++) e[k] = 0; e[S] = 10; return e; }
    const sc = scoreChroma(sm[i].c, sm[i].b, sm[i].low);
    sc.forEach((c) => { e[c.root * HEAR_TYPES.length + c.type] = o.allow && !o.allow.has(c.sym) ? 0 : 12 * c.score; });
    const top = o.allow ? sc.find((c) => o.allow.has(c.sym)) : sc[0];
    if (top) {
      const s7 = extendOf(sm[i].c, top.root, top.sym, o.allow);
      const ti = HEAR_TYPES.findIndex((h) => h.sym === s7);
      if (s7 !== top.sym && ti >= 0) e[top.root * HEAR_TYPES.length + ti] = 12 * top.score + 0.05;
    }
    e[S] = 12 * 0.45;
    return e;
  });
  // the best path through the chords, paying a price for every change (so one odd frame does not split a chord)
  const SWITCH = o.switchCost || 2.2;
  let prev = emit[0].slice();
  const back = [];
  for (let i = 1; i < frames.length; i++) {
    let bi = 0;
    for (let k = 1; k <= S; k++) if (prev[k] > prev[bi]) bi = k;
    const cur = new Float64Array(S + 1), bk = new Int16Array(S + 1);
    for (let k = 0; k <= S; k++) {
      const stay = prev[k], jump = prev[bi] - SWITCH;
      if (stay >= jump) { cur[k] = stay + emit[i][k]; bk[k] = k; } else { cur[k] = jump + emit[i][k]; bk[k] = bi; }
    }
    back.push(bk);
    prev = cur;
  }
  let st = 0;
  for (let k = 1; k <= S; k++) if (prev[k] > prev[st]) st = k;
  const path = new Int16Array(frames.length);
  path[frames.length - 1] = st;
  for (let i = frames.length - 2; i >= 0; i--) { st = back[i][st]; path[i] = st; }
  // join equal neighbours into segments
  const hopSec = hop / d.sr;
  const segs = [];
  for (let i = 0; i < frames.length; i++) {
    const s = path[i];
    const last = segs[segs.length - 1];
    if (last && last.state === s) { last.end = frames[i].t + hopSec / 2; last.n++; last.sum += emit[i][s] / 12; }
    else segs.push({ state: s, start: i ? frames[i].t - hopSec / 2 : 0, end: frames[i].t + hopSec / 2, n: 1, sum: emit[i][s] / 12 });
  }
  const minLen = o.minSec || 0.35;
  const out = [];
  segs.forEach((g) => {
    const tooShort = g.end - g.start < minLen;
    const prevOut = out[out.length - 1];
    if (tooShort && prevOut) { prevOut.end = g.end; return; }
    if (g.state === S) { out.push({ none: true, start: g.start, end: g.end }); return; }
    const t = HEAR_TEMPLATES[g.state];
    out.push({ root: t.root, sym: t.sym, type: t.type, start: g.start, end: g.end, confidence: g.sum / g.n });
  });
  // join again after the merges, and drop silent ends
  const joined = [];
  out.forEach((g) => {
    const l = joined[joined.length - 1];
    if (l && !!l.none === !!g.none && (g.none || (l.root === g.root && l.sym === g.sym))) l.end = g.end;
    else joined.push(g);
  });
  // name each chord once more from all of its frames together: the note check, the bass note and slash chords
  joined.forEach((g) => {
    if (g.none) return;
    const c = new Float64Array(12), b = new Float64Array(12), lv = new Float64Array(12);
    let n = 0;
    frames.forEach((f, i) => { if (f.t < g.start || f.t > g.end || quiet(f)) return; n++; for (let p = 0; p < 12; p++) { c[p] += sm[i].c[p]; b[p] += sm[i].b[p]; } if (f.lowest >= 0) lv[f.lowest]++; });
    if (!n) return;
    let low = -1, lb = 0;
    for (let p = 0; p < 12; p++) if (lv[p] > lb) { lb = lv[p]; low = p; }
    const h = hearChord(c, b, 1, null, lb >= n * 0.5 ? low : -1, o.allow);
    if (h) { g.root = h.root; g.sym = h.sym; g.type = h.type; if (h.bass !== undefined) g.bass = h.bass; else delete g.bass; }
  });
  const chords = joined.filter((g) => !g.none);
  // overall key from everything that sounded
  const tot = new Float64Array(12);
  frames.forEach((f, i) => { if (!quiet(f)) for (let p = 0; p < 12; p++) tot[p] += sm[i].c[p]; });
  return { segments: chords, frames: frames.length, key: guessKey(tot, chords), dur: x.length / sr, tune };
}

/* ---------- Analysing a whole song: tuning, beats and bars, key, chords, melody and scales ----------
   Everything runs on the listener's own device. The methods are the standard ones from music information retrieval:
   spectral-flux onsets and tempo by autocorrelation; beat tracking by dynamic programming (Ellis, "Beat tracking by
   dynamic programming", 2007); chords from beat-synchronous chroma with a hidden-Markov-style smoothing that prefers
   changes on bar lines and chords that belong to the key (as in Mauch's and Bello's chord recognisers); the key from
   Krumhansl's profiles and the chords themselves; the melody from harmonic summation (the salience idea behind Klapuri's
   and Salamon's melody extractors); drums separated by median filtering (Fitzgerald, 2010) in the deeper "recheck" pass.
   songJob() returns a job that does a little work at a time (job.step(ms)), so the page never freezes. */
const SONG_TYPES = ['', 'm', '7', 'maj7', 'm7', 'sus4', 'sus2', '\u00b0'];
function songChord(root, sym, bass, flats) {
  let qi = ARP_ENTRIES.findIndex((e) => e.sym === sym);
  if (qi < 0) qi = 0;
  let ch = pickerChord(qi, root, flats);
  if (Number.isInteger(bass) && bass !== root) ch = withBass(ch, bass, flats);
  return ch;
}
// The key of a song from its chords: the progression analysis, plus what dominant 7th chords say
// (a 12-bar blues is I7, IV7 and V7 of one key; any other X7 is the V7 of the key a 5th below)
function songKey(list) {
  const ch = (list || []).filter((c) => c && Number.isInteger(c.root)).map((c) => ({ root: c.root, sym: c.sym === undefined ? '' : c.sym, n: c.beats || 1 }));
  if (!ch.length) return null;
  const pcsOf = (c) => { const h = HEAR_TYPES.find((t) => t.sym === c.sym); const iv = h ? h.iv : (ARP_ENTRIES.find((e) => e.sym === c.sym) ? buildPattern(ARP_ENTRIES.find((e) => e.sym === c.sym), c.root, true).notes.map((x) => (x.pc - c.root + 12) % 12) : [0, 4, 7]); return iv.map((i) => (c.root + i) % 12); };
  const a = analyzeProg(ch.map((c) => ({ name: '', tones: pcsOf(c).map((pc) => ({ pc })), beats: c.n })));
  const total = ch.reduce((q, c) => q + c.n, 0) || 1;
  const dom = ch.filter((c) => c.sym === '7' || c.sym === '9');
  const domBeats = dom.reduce((q, c) => q + c.n, 0);
  if (domBeats >= total * 0.6) {
    const roots = new Set(dom.map((c) => c.root));
    for (const r of roots) if (roots.has((r + 5) % 12) && [...roots].every((x) => [r, (r + 5) % 12, (r + 7) % 12].includes(x))) return { tonic: r, mode: 'major', blues: true };
  }
  if (!a) return null;
  if (!dom.length) return { tonic: a.key.tonic, mode: a.key.mode };
  const cands = [{ tonic: a.key.tonic, mode: a.key.mode, s: 1 }].concat((a.key.alt || []).map((k, i) => ({ tonic: k.tonic, mode: k.mode, s: i ? 0.4 : 0.6 })));
  cands.forEach((k) => {
    dom.forEach((c) => { if ((c.root + 5) % 12 === k.tonic) k.s += (k.mode === 'major' ? 0.8 : 0.5) * c.n / Math.max(1, domBeats); });
    for (let i = 0; i + 1 < ch.length; i++) if ((ch[i].sym === '7' || ch[i].sym === '9') && (ch[i].root + 5) % 12 === ch[i + 1].root && ch[i + 1].root === k.tonic && (k.mode === 'major' ? !MINORISH.has(ch[i + 1].sym) : MINORISH.has(ch[i + 1].sym))) k.s += 0.5;
  });
  cands.sort((p, q) => q.s - p.s);
  return { tonic: cands[0].tonic, mode: cands[0].mode };
}
function songJob(x, sr, opts) {
  const gen = songWork(x, sr, opts || {});
  const job = { done: false, progress: 0, stage: 'Starting', result: null, error: null };
  job.step = (ms) => {
    const t0 = Date.now();
    try {
      while (!job.done) {
        const r = gen.next();
        if (r.done) { job.done = true; job.result = r.value; job.progress = 1; break; }
        if (r.value) { job.progress = r.value.p; job.stage = r.value.s; }
        if (Date.now() - t0 >= ms) break;
      }
    } catch (e) { job.done = true; job.error = e; }
  };
  return job;
}
function* songWork(x, sr, o) {
  const deep = !!o.deep;
  yield { p: 0.01, s: 'Reading the sound' };
  const d = downTo11k(x, sr);
  const X = d.x, fs = d.sr;
  const dur = x.length / sr;
  if (X.length < CHROMA_N * 2) throw new Error('too short');
  // 1. tuning: how far the whole recording sits from A = 440
  let TS = 0, TC = 0, k = 0;
  for (let s = 0; s + CHROMA_N <= X.length; s += 3072) {
    const f = chromaFrame(X, fs, s, 0); TS += f.ts; TC += f.tc;
    if (++k % 40 === 0) yield { p: 0.02 + 0.06 * s / X.length, s: 'Finding the tuning' };
  }
  const tune = o.tune !== undefined ? o.tune : tuneFrom(TS, TC);
  // 2. notes over time (chroma, every 46 ms), for the chords
  const hop = deep ? 256 : 512;
  const frames = [];
  let peakRms = 0;
  k = 0;
  for (let s = 0; s + CHROMA_N <= X.length; s += hop) {
    const f = chromaFrame(X, fs, s, tune, true);
    frames.push({ t: (s + CHROMA_N / 2) / fs, c: f.chroma, b: f.bass, low: f.lowest, rms: f.rms });
    if (f.rms > peakRms) peakRms = f.rms;
    if (++k % 60 === 0) yield { p: 0.08 + 0.27 * s / X.length, s: 'Listening for the notes' };
  }
  // 3. a finer look (every 23 ms): note onsets for the beat, and the strongest pitch for the melody
  const N = 2048, H = 256, half = N / 2, binHz = fs / N;
  const win = new Float64Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
  const re = new Float64Array(N), im = new Float64Array(N);
  const kMax = Math.min(half - 1, Math.floor(4000 / binHz)), kLow = Math.floor(160 / binHz);
  const nF = Math.max(0, Math.floor((X.length - N) / H) + 1);
  const flux = new Float32Array(nF), lowFlux = new Float32Array(nF);
  const mags = deep ? [] : null;
  let prevL = new Float32Array(kMax + 1);
  // the melody: a grid of thirds of a semitone from MIDI 40 to 120, filled from the spectrum's peaks
  const GRID0 = 40, GRES = 3, GN = (120 - GRID0) * GRES;
  const MEL_LO = o.melLo || 50, MEL_HI = o.melHi || 88;
  const HARM = [0, 12, 19.02, 24, 27.86, 31.02], HW = [1, 0.8, 0.64, 0.51, 0.41, 0.33];
  const melCand = [];   // per frame: [midi, salience] best few
  const grid = new Float32Array(GN);
  const salienceOf = (mag) => {
    grid.fill(0);
    let mx = 0;
    for (let i = 2; i < kMax; i++) if (mag[i] > mx) mx = mag[i];
    if (!(mx > 0)) return [];
    const lo = Math.floor(90 / binHz), hi = Math.min(kMax - 1, Math.floor(3200 / binHz));
    for (let i = Math.max(2, lo); i <= hi; i++) {
      const m = mag[i];
      if (m < mx * 0.03 || m < mag[i - 1] || m < mag[i + 1]) continue;
      const a = mag[i - 1], c = mag[i + 1], dd = (a - c) / (2 * (a - 2 * m + c) || 1);
      const midi = 69 + 12 * Math.log2((i + dd) * binHz / 440) - tune;
      const g = Math.round((midi - GRID0) * GRES);
      if (g >= 0 && g < GN && m > grid[g]) grid[g] = m;
    }
    const at = (mm) => { const g = Math.round((mm - GRID0) * GRES); let v = 0; for (let j = g - 1; j <= g + 1; j++) if (j >= 0 && j < GN && grid[j] > v) v = grid[j]; return v; };
    const out = [];
    for (let m = MEL_LO; m <= MEL_HI; m++) {
      let s = 0;
      for (let h = 0; h < HARM.length; h++) s += HW[h] * Math.sqrt(at(m + HARM[h]));
      // a pitch whose own fundamental is missing is usually a lower note's overtone
      if (at(m) < mx * 0.06) s *= 0.45;
      // melodies sit above the bass and most of the strumming: low pitches need more proof
      if (m < 57) s *= 0.6 + 0.4 * (m - MEL_LO) / (57 - MEL_LO);
      out.push([m, s]);
    }
    out.sort((a, b) => b[1] - a[1]);
    return out.slice(0, 6);
  };
  for (let f = 0; f < nF; f++) {
    const s0 = f * H;
    for (let i = 0; i < N; i++) { re[i] = X[s0 + i] * win[i]; im[i] = 0; }
    fftInPlace(re, im);
    const mag = new Float32Array(kMax + 1);
    const L = new Float32Array(kMax + 1);
    let fl = 0, lf = 0;
    for (let i = 1; i <= kMax; i++) {
      const m = Math.hypot(re[i], im[i]);
      mag[i] = m; L[i] = Math.log(1 + 100 * m);
      const dlt = L[i] - prevL[i];
      if (dlt > 0) { fl += dlt; if (i <= kLow) lf += dlt; }
    }
    prevL = L;
    flux[f] = fl; lowFlux[f] = lf;
    if (deep) mags.push(mag); else melCand.push(salienceOf(mag));
    if (f % 200 === 0) yield { p: 0.35 + 0.3 * f / Math.max(1, nF), s: deep ? 'Separating the drums' : 'Following the beat and the melody' };
  }
  const fr = fs / H;   // onset frames per second
  if (deep) {
    // drums vs. the rest (median filtering): a sound that lasts in time is harmonic, one spread across frequency is a hit
    const W = 8;
    const harm = [];
    for (let f = 0; f < nF; f++) {
      const hm = new Float32Array(kMax + 1);
      const col = [];
      for (let i = 1; i <= kMax; i++) {
        col.length = 0;
        for (let j = Math.max(0, f - W); j <= Math.min(nF - 1, f + W); j++) col.push(mags[j][i]);
        col.sort((a, b) => a - b);
        const hv = col[col.length >> 1];
        const fv = [];
        for (let j = Math.max(1, i - 8); j <= Math.min(kMax, i + 8); j++) fv.push(mags[f][j]);
        fv.sort((a, b) => a - b);
        const pv = fv[fv.length >> 1];
        hm[i] = mags[f][i] * (hv * hv / (hv * hv + pv * pv + 1e-12));
      }
      harm.push(hm);
      if (f % 100 === 0) yield { p: 0.5 + 0.15 * f / nF, s: 'Separating the drums' };
    }
    for (let f = 0; f < nF; f++) { melCand.push(salienceOf(harm[f])); if (f % 300 === 0) yield { p: 0.65 + 0.05 * f / nF, s: 'Following the melody' }; }
    // onsets from what the drums left out (percussive part)
    let pL = new Float32Array(kMax + 1);
    for (let f = 0; f < nF; f++) {
      const L = new Float32Array(kMax + 1);
      let fl = 0;
      for (let i = 1; i <= kMax; i++) { const p = Math.max(0, mags[f][i] - harm[f][i]); L[i] = Math.log(1 + 100 * p); const dlt = L[i] - pL[i]; if (dlt > 0) fl += dlt; }
      pL = L; flux[f] = 0.6 * flux[f] + 0.4 * fl;
    }
  }
  // 4. the tempo: how the onsets repeat (autocorrelation), leaning toward moderate tempos
  yield { p: 0.7, s: 'Finding the tempo' };
  const on = new Float32Array(nF);
  {
    const w = Math.round(fr);   // subtract the local average (one second), keep what sticks out
    let acc = 0;
    const pre = new Float64Array(nF + 1);
    for (let f = 0; f < nF; f++) { acc += flux[f]; pre[f + 1] = acc; }
    let sd = 0;
    for (let f = 0; f < nF; f++) { const a = Math.max(0, f - w), b = Math.min(nF, f + w + 1); on[f] = Math.max(0, flux[f] - (pre[b] - pre[a]) / (b - a)); sd += on[f] * on[f]; }
    sd = Math.sqrt(sd / Math.max(1, nF)) || 1;
    for (let f = 0; f < nF; f++) on[f] /= sd;
  }
  let bpm = o.bpm || 0;
  let period;
  if (!bpm) {
    const lagLo = Math.round(fr * 60 / 200), lagHi = Math.round(fr * 60 / 50);
    let best = -1, bestL = Math.round(fr * 0.5);
    const acf = new Float64Array(lagHi + 2);
    for (let L = lagLo; L <= lagHi; L++) { let s = 0; for (let f = 0; f + L < nF; f++) s += on[f] * on[f + L]; acf[L] = s / (nF - L); }
    for (let L = lagLo; L <= lagHi; L++) {
      // a beat's lag also shows at twice the lag: count both, and prefer tempos near 110 BPM (a log-Gaussian weight)
      const b = 60 * fr / L, w = Math.exp(-0.5 * Math.pow(Math.log2(b / 110) / 0.9, 2));
      const sc = w * (acf[L] + 0.5 * (2 * L <= lagHi ? acf[2 * L] : 0) + 0.25 * (Math.round(L / 2) >= lagLo ? acf[Math.round(L / 2)] : 0));
      if (sc > best) { best = sc; bestL = L; }
    }
    // the exact lag between frames (a parabola through the peak)
    const a = acf[bestL - 1] || 0, b0 = acf[bestL], c = acf[bestL + 1] || 0, den = a - 2 * b0 + c;
    period = bestL + (den ? Math.max(-0.5, Math.min(0.5, (a - c) / (2 * den))) : 0);
    bpm = 60 * fr / period;
  } else period = 60 * fr / bpm;
  // 5. the beats: the best chain of strong onsets about one period apart (Ellis's dynamic programming)
  yield { p: 0.74, s: 'Finding the beats' };
  const tight = 120;
  const C = new Float64Array(nF), back = new Int32Array(nF).fill(-1);
  for (let f = 0; f < nF; f++) {
    let bv = 0, bi = -1;
    const lo = Math.max(0, Math.round(f - 2 * period)), hi = f - Math.round(period / 2);
    for (let j = lo; j <= hi; j++) { const v = C[j] - tight * Math.pow(Math.log((f - j) / period), 2); if (v > bv || bi < 0) { bv = v; bi = j; } }
    C[f] = on[f] + (bi >= 0 ? Math.max(0, bv) : 0);
    back[f] = bi >= 0 && bv > 0 ? bi : -1;
  }
  let end = nF - 1, bestEnd = -Infinity;
  for (let f = Math.max(0, nF - Math.round(period * 1.5)); f < nF; f++) if (C[f] > bestEnd) { bestEnd = C[f]; end = f; }
  const beatF = [];
  for (let f = end; f >= 0; f = back[f]) { beatF.push(f); if (back[f] < 0) break; }
  beatF.reverse();
  const frameT = (f) => (f * H + N / 2) / fs;
  let beats = beatF.map(frameT);
  // the music's start and end: trim beats in silence
  const loud = (t) => { const i = frames.findIndex((g) => g.t >= t); const g = frames[Math.max(0, i)]; return g && g.rms > peakRms * 0.05; };
  while (beats.length > 2 && !loud(beats[0] + 0.05) && !loud(beats[1])) beats.shift();
  while (beats.length > 2 && !loud(beats[beats.length - 1]) && !loud(beats[beats.length - 2])) beats.pop();
  // extend the grid to cover the sound at both ends
  const bp = 60 / bpm;
  // (only where something is really playing: the last chord fading away is not more music)
  const busy = (t) => { const f = Math.round((t * fs - N / 2) / H); let m = 0; for (let j = Math.max(0, f - 4); j <= Math.min(nF - 1, f + 4); j++) m = Math.max(m, on[j] || 0); return m > 0.8; };
  while (beats.length && beats[0] - bp > 0 && loud(beats[0] - bp * 0.5) && busy(beats[0] - bp)) beats.unshift(beats[0] - bp);
  while (beats.length && beats[beats.length - 1] + bp < dur && loud(beats[beats.length - 1] + bp * 0.5) && busy(beats[beats.length - 1] + bp)) beats.push(beats[beats.length - 1] + bp);
  while (beats.length > 4 && !busy(beats[beats.length - 1]) && !busy(beats[beats.length - 2])) beats.pop();
  if (o.beatShift) beats = beats.map((b) => b + o.beatShift);
  if (beats.length < 4) throw new Error('no beat');
  // the melody line, frame by frame (written out as notes further down)
  const best = melCand.map((c) => (c.length ? c[0][1] : 0));
  const sorted = Array.from(best).sort((a, b) => a - b);
  const p90 = sorted[Math.floor(sorted.length * 0.9)] || 1;
  const vthr = (o.melThr || 0.32) * p90;
  const pitch = new Int16Array(melCand.length).fill(-1), psal = new Float32Array(melCand.length);
  // the line through the strongest pitches, worked out for each stretch of sound at once (Viterbi): a pitch's strength,
  // a lean toward higher pitches (the tune usually rides above the accompaniment), and a cost for every jump
  // (melodies move mostly by steps, while the accompaniment's notes come and go). The contour idea of Salamon and Gomez (2012).
  if (o.melGreedy) {
    let prevP = -1, prevF = -99;
    for (let f = 0; f < melCand.length; f++) {
      const cands = melCand[f];
      if (!cands.length || cands[0][1] < vthr || !frames.length) continue;
      const sky = (c) => c[1] * (1 + 0.02 * (c[0] - 60));
      let pick = cands.reduce((a2, c) => (c[1] >= cands[0][1] * 0.6 && sky(c) > sky(a2) ? c : a2), cands[0]);
      if (prevP >= 0 && f - prevF < 8) {
        let bs = -Infinity;
        cands.forEach((c) => { if (c[1] < cands[0][1] * 0.6) return; const v = sky(c) / cands[0][1] - 0.035 * Math.min(12, Math.abs(c[0] - prevP)); if (v > bs) { bs = v; pick = c; } });
      }
      pitch[f] = pick[0]; psal[f] = pick[1]; prevP = pick[0]; prevF = f;
    }
  } else if (frames.length) {
    const SKY = o.sky === undefined ? 0.02 : o.sky, JUMP = o.melJump === undefined ? 0.12 : o.melJump, MIN_IN = o.melIn || 0.35;
    let f = 0;
    while (f < melCand.length) {
      if (!melCand[f].length || melCand[f][0][1] < vthr) { f++; continue; }
      let g = f;
      while (g < melCand.length && melCand[g].length && melCand[g][0][1] >= vthr) g++;
      // frames f .. g-1: one stretch of sound
      const st = [], cost = [], back = [];
      for (let k = f; k < g; k++) {
        const c = melCand[k], top = c[0][1];
        st.push(c.filter((q) => q[1] >= top * MIN_IN));
      }
      st.forEach((list, k) => {
        const em = list.map((q) => Math.log(q[1] / list[0][1]) + SKY * (q[0] - 60));
        if (!k) { cost.push(em.map((e) => -e)); back.push(list.map(() => -1)); return; }
        const pl = st[k - 1], pc = cost[k - 1];
        const cc = [], bb = [];
        list.forEach((q, j) => {
          let bv = Infinity, bi = 0;
          pl.forEach((pq, i) => { const v = pc[i] + JUMP * Math.min(12, Math.abs(q[0] - pq[0])); if (v < bv) { bv = v; bi = i; } });
          cc.push(bv - em[j]); bb.push(bi);
        });
        cost.push(cc); back.push(bb);
      });
      let j = 0;
      cost[cost.length - 1].forEach((v, i) => { if (v < cost[cost.length - 1][j]) j = i; });
      for (let k = st.length - 1; k >= 0; k--) { const q = st[k][j]; pitch[f + k] = q[0]; psal[f + k] = q[1]; j = back[k][j]; }
      f = g;
    }
  }
  // smooth: a median over five frames
  const pm = new Int16Array(pitch.length).fill(-1);
  for (let f = 0; f < pitch.length; f++) {
    const w = [];
    for (let j = f - 2; j <= f + 2; j++) if (j >= 0 && j < pitch.length) w.push(pitch[j]);
    w.sort((a, b) => a - b);
    pm[f] = pitch[f] < 0 && w.filter((v) => v >= 0).length < 3 ? -1 : w[w.length >> 1];
  }
  // 6. chroma per beat (the median-like average of the frames inside each beat)
  yield { p: 0.78, s: 'Reading the chords' };
  const nb = beats.length;
  const bEnd = (i) => (i + 1 < nb ? beats[i + 1] : beats[i] + bp);
  const B = [];
  let fi = 0;
  for (let i = 0; i < nb; i++) {
    const c = new Float64Array(12), b = new Float64Array(12), lv = new Float64Array(12);
    let n = 0, rms = 0;
    while (fi < frames.length && frames[fi].t < beats[i]) fi++;
    for (let j = fi; j < frames.length && frames[j].t < bEnd(i); j++) {
      const g = frames[j];
      // the first frames right on the beat still ring with the chord before: count them less
      const w = g.t - beats[i] < 0.06 ? 0.4 : 1;
      // the melody's own note counts less: a passing note in the tune is not part of the chord
      const fm = Math.round((g.t * fs - N / 2) / H), mp = fm >= 0 && fm < pm.length ? pm[fm] : -1, mpc = mp >= 0 ? mp % 12 : -1;
      for (let p = 0; p < 12; p++) { c[p] += w * g.c[p] * (p === mpc ? 0.6 : 1); b[p] += w * g.b[p]; }
      if (g.low >= 0) lv[g.low] += w;
      rms += g.rms; n++;
    }
    let low = -1, lb = 0;
    for (let p = 0; p < 12; p++) if (lv[p] > lb) { lb = lv[p]; low = p; }
    B.push({ c, b, low: n && lb >= n * 0.4 ? low : -1, rms: n ? rms / n : 0, t: beats[i], e: bEnd(i) });
  }
  // 7. the meter (3 or 4 beats a bar) and where bar 1 starts: chords change most on the first beat of a bar
  const cosd = (a, b) => { let s = 0, na = 0, nb2 = 0; for (let p = 0; p < 12; p++) { s += a[p] * b[p]; na += a[p] * a[p]; nb2 += b[p] * b[p]; } return na && nb2 ? 1 - s / Math.sqrt(na * nb2) : 0; };
  const nov = B.map((g, i) => (i ? cosd(g.c, B[i - 1].c) + 0.5 * cosd(g.b, B[i - 1].b) : 0));
  const lowAt = B.map((g) => { const f = Math.round((g.t * fs - N / 2) / H); let m = 0; for (let j = Math.max(0, f - 2); j <= Math.min(nF - 1, f + 2); j++) m = Math.max(m, lowFlux[j]); return m; });
  const lmx = Math.max(1e-9, ...lowAt);
  const meterScore = (m, p) => {
    let a = 0, na = 0, r = 0, nr = 0;
    for (let i = 1; i < nb; i++) { const v = nov[i] + 0.25 * lowAt[i] / lmx; if ((i - p) % m === 0) { a += v; na++; } else { r += v; nr++; } }
    return na && nr ? a / na - r / nr : 0;
  };
  let meter = o.meter || 4, down = 0;
  {
    let b4 = -Infinity, p4 = 0, b3 = -Infinity, p3 = 0;
    for (let p = 0; p < 4; p++) { const s = meterScore(4, p); if (s > b4) { b4 = s; p4 = p; } }
    for (let p = 0; p < 3; p++) { const s = meterScore(3, p); if (s > b3) { b3 = s; p3 = p; } }
    if (!o.meter) meter = b3 > b4 * 1.3 && b3 > 0.04 ? 3 : 4;
    down = meter === 3 ? p3 : p4;
    if (o.downbeat !== undefined) down = ((o.downbeat % meter) + meter) % meter;
  }
  const posIn = (i) => (((i - down) % meter) + meter) % meter;
  // 8. the chords: score every chord on every beat, then find the best path, where changing chord costs something
  //    (less on the first beat of a bar, a little more mid-bar, most on the other beats)
  const types = SONG_TYPES.map((s) => HEAR_TYPES.findIndex((h) => h.sym === s)).filter((i) => i >= 0);
  const states = [];
  for (let r = 0; r < 12; r++) types.forEach((ti) => states.push({ root: r, ti, sym: HEAR_TYPES[ti].sym }));
  const S = states.length;   // state S = no chord
  const quiet = (g) => g.rms < Math.max(0.003, peakRms * 0.05);
  const emitBase = B.map((g) => {
    const e = new Float64Array(S + 1);
    if (quiet(g)) { e[S] = 10; return e; }
    const sc = scoreChroma(g.c, g.b, g.low);
    const byKey = new Map(sc.map((c) => [c.root * 100 + c.type, c.score]));
    // in a full band the bass line is the best clue to the root
    let bm = 0; for (let p = 0; p < 12; p++) bm = Math.max(bm, g.b[p]);
    // (an inversion's bass is its 3rd or 5th: it counts too, a little less, so G/B is not taken for Bm)
    states.forEach((st, k) => {
      const v = byKey.get(st.root * 100 + st.ti);
      if (v === undefined) { e[k] = 0; return; }
      const iv = HEAR_TYPES[st.ti].iv;
      const bv = bm > 0 ? Math.max(g.b[st.root], 0.75 * g.b[(st.root + iv[1]) % 12], 0.6 * g.b[(st.root + iv[2]) % 12]) / bm : 0;
      e[k] = 12 * (v + (o.bassW || 0.1) * bv + (g.low === st.root ? 0.04 : 0));
    });
    e[S] = 12 * 0.42;
    return e;
  });
  const locked = (o.locked || []).filter((l) => l && Number.isInteger(l.root));
  const viterbi = (prior) => {
    const emit = emitBase.map((e, i) => {
      const out = Float64Array.from(e);
      if (prior) states.forEach((st, k) => { out[k] += prior(st.root, st.sym); });
      // chords you corrected stay as you set them
      const mid = (B[i].t + B[i].e) / 2;
      const lk = locked.find((l) => mid >= l.start && mid < l.end);
      if (lk) states.forEach((st, k) => { out[k] = st.root === lk.root && st.sym === (SONG_TYPES.includes(lk.sym) ? lk.sym : (MINORISH.has(lk.sym) ? 'm' : '')) ? 40 : 0; });
      return out;
    });
    const cost = (i) => { const p = posIn(i); return p === 0 ? 1.1 : (meter === 4 && p === 2) ? 1.9 : 3.2; };
    let prev = emit[0].slice();
    const bk = [];
    for (let i = 1; i < nb; i++) {
      let bi = 0;
      for (let q = 1; q <= S; q++) if (prev[q] > prev[bi]) bi = q;
      const cur = new Float64Array(S + 1), bb = new Int16Array(S + 1), sw = cost(i);
      for (let q = 0; q <= S; q++) { const stay = prev[q], jump = prev[bi] - sw; if (stay >= jump) { cur[q] = stay + emit[i][q]; bb[q] = q; } else { cur[q] = jump + emit[i][q]; bb[q] = bi; } }
      bk.push(bb); prev = cur;
    }
    let st = 0;
    for (let q = 1; q <= S; q++) if (prev[q] > prev[st]) st = q;
    const path = new Int16Array(nb);
    path[nb - 1] = st;
    for (let i = nb - 2; i >= 0; i--) { st = bk[i][st]; path[i] = st; }
    return path;
  };
  const segsOf = (path) => {
    const out = [];
    for (let i = 0; i < nb; i++) { const l = out[out.length - 1]; if (l && l.st === path[i]) { l.b1 = i; } else out.push({ st: path[i], b0: i, b1: i }); }
    return out;
  };
  // first pass without a key, then the key, then again preferring the key's own chords
  const pass1 = segsOf(viterbi(null));
  const toSlots = (segs) => segs.filter((g) => g.st < S).map((g) => { const st = states[g.st]; const pcs = HEAR_TYPES[st.ti].iv.map((i) => (st.root + i) % 12); return { name: '', tones: pcs.map((pc) => ({ pc })), beats: g.b1 - g.b0 + 1 }; });
  const tot = new Float64Array(12);
  B.forEach((g) => { if (!quiet(g)) for (let p = 0; p < 12; p++) tot[p] += g.c[p]; });
  const keyOf = (segs) => songKey(segs.filter((g) => g.st < S).map((g) => ({ root: states[g.st].root, sym: states[g.st].sym, beats: g.b1 - g.b0 + 1 })));
  let key = o.key || keyOf(pass1);
  yield { p: 0.84, s: 'Checking the chords against the key' };
  let path = viterbi(key ? ((r, sym) => {
    const sc = keyScale(key.tonic, key.mode);
    if (key.mode === 'minor') sc.push((key.tonic + 11) % 12);
    const h = HEAR_TYPES.find((t) => t.sym === sym);
    const inn = h.iv.every((i) => sc.includes((r + i) % 12));
    return inn ? 0.55 : 0;
  }) : null);
  let segs = segsOf(path);
  // very short chords (one beat) between two of the same are usually passing notes: join them
  for (let i = 1; i + 1 < segs.length; i++) {
    const g = segs[i];
    if (g.b1 === g.b0 && segs[i - 1].st === segs[i + 1].st && !locked.length) { segs[i - 1].b1 = segs[i + 1].b1; segs.splice(i, 2); i--; }
  }
  if (!o.key) key = keyOf(segs) || key;
  // 9. name each chord from all of its beats together: 7ths, 6ths, sus, slash chords and the bass note
  yield { p: 0.88, s: 'Naming the chords' };
  const flats = key ? ([5, 10, 3, 8, 1, 6].includes(key.tonic) && key.mode === 'major') || ([2, 7, 0, 5, 10, 3].includes(key.tonic) && key.mode === 'minor') : false;
  const keyPcs = key ? keyScale(key.tonic, key.mode).concat(key.mode === 'minor' ? [(key.tonic + 11) % 12] : []) : null;
  const prior = keyPcs ? (r, sym) => { const h = HEAR_TYPES.find((t) => t.sym === sym); return h && h.iv.every((i) => keyPcs.includes((r + i) % 12)) ? 0.03 : 0; } : null;
  const chords = [];
  segs.forEach((g) => {
    const start = B[g.b0].t, endT = B[g.b1].e;
    if (g.st === S) { chords.push({ none: true, start, end: endT, b0: g.b0, b1: g.b1 }); return; }
    const st = states[g.st];
    const c = new Float64Array(12), b = new Float64Array(12), lv = new Float64Array(12);
    let n = 0;
    for (let i = g.b0; i <= g.b1; i++) { if (quiet(B[i])) continue; n++; for (let p = 0; p < 12; p++) { c[p] += B[i].c[p]; b[p] += B[i].b[p]; } if (B[i].low >= 0) lv[B[i].low]++; }
    let low = -1, lb = 0;
    for (let p = 0; p < 12; p++) if (lv[p] > lb) { lb = lv[p]; low = p; }
    const lk = locked.find((l) => (start + endT) / 2 >= l.start && (start + endT) / 2 < l.end);
    let root = st.root, sym = st.sym, bass, conf = 0.5, others = [];
    if (lk) { root = lk.root; sym = lk.sym; bass = lk.bass; conf = 1; }
    else if (n) {
      const h = hearChord(c, b, 1, prior, lb >= n * 0.5 ? low : -1, null, lb >= n * 0.75);
      // keep the path's root unless the full look is clearly sure of another one
      if (h && (h.root === root || h.conf > 0.6)) { root = h.root; sym = h.sym; bass = h.bass; }
      else if (h) { sym = extendOf(c, root, sym, null) || sym; }
      conf = h ? h.conf : 0.4;
      // a richer name (7th, 6th, 9th, sus, dim) only when it fits the sound clearly better than the plain chord
      const plainOf = (q) => ({ '\u00b0': 'm', '\u00b07': 'm', 'm7\u266d5': 'm', 'm6': 'm', m7: 'm', m9: 'm', '6': '', '+': '', maj7: '', '7': '', '9': '', maj9: '', '7sus4': 'sus4', sus2: '', sus4: '' })[q];
      const pl = plainOf(sym);
      if (pl !== undefined && pl !== sym) {
        const gain = chordFit(c, root, sym) - chordFit(c, root, pl);
        const need = ['\u00b0', '\u00b07', 'm7\u266d5', '+'].includes(sym) ? 0.05 : ['sus2', 'sus4', '6', 'm6'].includes(sym) ? 0.03 : (o.need7 === undefined ? 0.016 : o.need7);
        // a 7th can hide in the overtones of the chord's 3rd (E's overtone is B, so C sounds a little like Cmaj7); but a 7th that is
        // clearly louder than the 3rd itself cannot be an overtone of it, so it is real (Bbmaj7 voiced with a quiet D)
        const sev = { maj7: [11, 4], m7: [10, 3], '7': [10, 4] }[sym];
        const triAvg = (c[root] + c[(root + (pl === 'm' ? 3 : 4)) % 12] + c[(root + 7) % 12]) / 3;
        const realSev = sev && c[(root + sev[0]) % 12] > (o.sevOver || 1.1) * c[(root + sev[1]) % 12] && c[(root + sev[0]) % 12] >= 0.45 * triAvg;
        if (gain < need && !realSev) sym = pl === 'sus4' && chordFit(c, root, 'sus4') - chordFit(c, root, '') < 0.03 ? '' : pl;
      }
      others = h ? h.others.filter((x) => !(x.root === root && x.sym === sym)).slice(0, 3).map((x) => ({ root: x.root, sym: x.sym, bass: x.bass })) : [];
      // a strong bass note under a triad that is one of its own notes: a slash chord (C/E)
      if (bass === undefined && lb >= n * 0.6 && low !== root) {
        let bm = 0; for (let p = 0; p < 12; p++) bm = Math.max(bm, b[p]);
        const tones = (HEAR_TYPES.find((t) => t.sym === sym) || HEAR_TYPES[0]).iv.map((i) => (root + i) % 12);
        if (tones.includes(low) && b[low] >= 0.85 * bm && b[root] < 0.35 * b[low]) bass = low;
      }
    }
    const ch = songChord(root, sym, bass, flats);
    chords.push({ root, sym, bass, name: ch.name, pcs: ch.tones.map((t) => t.pc), start, end: endT, b0: g.b0, b1: g.b1, beats: g.b1 - g.b0 + 1, conf, locked: !!lk, others: others.map((x) => songChord(x.root, x.sym, x.bass, flats).name) });
  });
  // the same chord twice in a row after naming: join
  const merged = [];
  chords.forEach((c) => { const l = merged[merged.length - 1]; if (l && !l.none && !c.none && l.name === c.name) { l.end = c.end; l.b1 = c.b1; l.beats += c.beats; l.conf = Math.max(l.conf, c.conf); } else merged.push(c); });
  // 10. the melody: the strongest pitch frame by frame, kept smooth, cut into notes at onsets and pitch changes
  yield { p: 0.92, s: 'Writing out the melody' };
  // onsets inside a held pitch split it (repeated notes)
  const onPeak = (f) => on[f] > 1.3 && on[f] >= (on[f - 1] || 0) && on[f] >= (on[f + 1] || 0);
  const melody = [];
  let cur = null;
  const tOf = frameT;
  // the melody's own level, smoothed a little: a dip and a rise again inside one pitch is a new note
  const lv = new Float32Array(pm.length);
  for (let f = 0; f < pm.length; f++) { let q = 0, n = 0; for (let j = f - 1; j <= f + 1; j++) if (j >= 0 && j < pm.length && pm[j] === pm[f]) { q += psal[j]; n++; } lv[f] = n ? q / n : 0; }
  const dipAt = (f, f0) => { if (f - f0 < 4 || f + 3 >= pm.length) return false; const before = Math.max(...Array.from(lv.slice(Math.max(f0, f - 8), f))); const after = Math.max(lv[f + 1], lv[f + 2], lv[f + 3]); return lv[f] < 0.72 * before && lv[f] < 0.72 * after && lv[f] <= lv[f - 1] && lv[f] <= lv[f + 1]; };
  for (let f = 0; f < pm.length; f++) {
    const p = pm[f];
    if (cur && (p !== cur.midi || (onPeak(f) && f - cur.f0 > 4 && dipAt(f, cur.f0)) || dipAt(f, cur.f0))) { cur.f1 = f; melody.push(cur); cur = null; }
    if (p >= 0 && !cur) cur = { midi: p, f0: f };
  }
  if (cur) { cur.f1 = pm.length; melody.push(cur); }
  const minF = Math.round(0.075 * fr);
  let notes = melody.filter((m) => m.f1 - m.f0 >= minF).map((m) => ({ midi: m.midi, start: tOf(m.f0), dur: (m.f1 - m.f0) * H / fs }));
  // the same note sung or played again: the long analysis window blurs the short gap between them, so follow the note's own
  // loudness with a short window (23 ms, every 6 ms) at its pitch and two overtones, and cut where it dips and comes back
  {
    const SW = 256, SH = 64, sw = new Float64Array(SW);
    for (let i = 0; i < SW; i++) sw[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (SW - 1));
    const envAt = (s0, f0) => {
      let e = 0;
      for (let h = 1; h <= 3; h++) {
        const w = 2 * Math.PI * f0 * h / fs, c = 2 * Math.cos(w);
        if (f0 * h > fs / 2 - 100) break;
        let s1 = 0, s2 = 0;
        for (let i = 0; i < SW; i++) { const s = (X[s0 + i] || 0) * sw[i] + c * s1 - s2; s2 = s1; s1 = s; }
        e += Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2)) / h;
      }
      return e;
    };
    const out = [];
    notes.forEach((m) => {
      const f0 = 440 * Math.pow(2, (m.midi + tune - 69) / 12);
      const a = Math.max(0, Math.round((m.start - 0.03) * fs) - SW / 2), b = Math.round((m.start + m.dur + 0.03) * fs) - SW / 2;
      const env = [];
      for (let s0 = a; s0 <= b; s0 += SH) env.push(envAt(s0, f0));
      const tAt = (i) => (a + i * SH + SW / 2) / fs;
      const cuts = [];
      const K = Math.round(0.06 * fs / SH), MIN = 0.09, envTop = Math.max.apply(null, env.concat([1e-9]));
      for (let i = K; i < env.length - K; i++) {
        if (!(env[i] <= env[i - 1] && env[i] <= env[i + 1])) continue;
        let lb = 0, la = 0;
        for (let j = i - K; j < i; j++) lb = Math.max(lb, env[j]);
        for (let j = i + 1; j <= i + K; j++) la = Math.max(la, env[j]);
        const t = tAt(i), last = cuts.length ? cuts[cuts.length - 1] : m.start;
        if (env[i] < 0.45 * Math.min(lb, la) && env[i] < (o.melDip || 0.35) * envTop && t - last >= MIN && m.start + m.dur - t >= MIN) cuts.push(t);
      }
      // each piece keeps only where the note really sounds (the long window lets a pitch run on into the next note), and a piece
      // that never gets loud is that overhang, not a note of its own
      const top = Math.max.apply(null, env.concat([1e-9]));
      let t0 = m.start, k = 0;
      cuts.concat([m.start + m.dur]).forEach((t1) => {
        const i0 = Math.max(0, Math.round(((t0 * fs) - SW / 2 - a) / SH)), i1 = Math.min(env.length - 1, Math.round(((t1 * fs) - SW / 2 - a) / SH));
        let pk = 0, j0 = -1, j1 = -1;
        for (let i = i0; i <= i1; i++) { pk = Math.max(pk, env[i]); if (env[i] >= 0.3 * top) { if (j0 < 0) j0 = i; j1 = i; } }
        if (pk >= 0.35 * top && j0 >= 0) {
          const s0 = Math.max(t0, tAt(j0) - 0.02), s1 = Math.min(t1, tAt(j1) + 0.02);
          if (s1 - s0 >= 0.06) {
            // how the note holds: a voice or a bowed or blown note keeps its level, a plucked chord tone dies away
            let mx = 0, late = 0, nl = 0;
            for (let i = j0; i <= j1; i++) mx = Math.max(mx, env[i]);
            for (let i = j0 + Math.floor((j1 - j0) * 0.5); i <= j1; i++) { late += env[i]; nl++; }
            out.push({ midi: m.midi, start: s0, dur: s1 - s0, sep: k++ > 0, pk: mx, sus: nl ? late / nl / (mx || 1) : 0 });
          }
        }
        t0 = t1;
      });
    });
    // the tune is the loudest line at its own pitch: a "note" far quieter than the melody's usual level is the accompaniment
    // showing through while the tune rests (and a very short one needs to be a clear one)
    const pks = out.map((m) => m.pk).filter((v) => v > 0).sort((p1, p2) => p1 - p2), med = pks[pks.length >> 1] || 0;
    notes = med ? out.filter((m) => m.pk >= (o.melRel || 0.5) * med && (m.dur >= 0.1 || m.pk >= 0.8 * med)) : out;
  }
  // the grid: every note's place in 16ths of the beat
  const stepOf = (t) => {
    let i = 0;
    while (i + 1 < nb && beats[i + 1] <= t) i++;
    const len = bEnd(i) - beats[i];
    return i * 4 + Math.max(0, Math.min(3, Math.round(((t - beats[i]) / len) * 4)));
  };
  notes.forEach((m) => { m.step = stepOf(m.start); m.len = Math.max(1, stepOf(m.start + m.dur) - m.step); });
  // join a note to the previous one at the same pitch when no gap or onset separates them
  const mel2 = [];
  notes.forEach((m) => { const l = mel2[mel2.length - 1]; if (l && !m.sep && l.midi === m.midi && m.start - (l.start + l.dur) < 0.03 && m.step === l.step + l.len) { l.dur = m.start + m.dur - l.start; l.len += m.len; } else mel2.push(m); });
  notes = mel2;
  // 11. which notes were played (melody and chords), and the scales that fit
  const w = new Float64Array(12);
  notes.forEach((m) => { w[m.midi % 12] += m.dur; });
  merged.forEach((c) => { if (!c.none) c.pcs.forEach((p) => { w[p] += 0.25 * (c.end - c.start); }); });
  const plain = merged.filter((c) => !c.none);
  const ana = plain.length ? analyzeProg(plain.map((c) => ({ name: c.name, tones: c.pcs.map((pc) => ({ pc })), bass: c.bass, beats: c.beats })), key ? { hk: key.tonic, hm: key.mode } : null) : null;
  if (ana && key && !key.blues && !plain.some((c) => c.sym === '7') && (ana.key.tonic !== key.tonic || ana.key.mode !== key.mode) && !o.key) {
    // the naming step can tip the balance: take the chord analysis' key when it is clearly better
    key = { tonic: ana.key.tonic, mode: ana.key.mode };
  }
  yield { p: 0.98, s: 'Explaining it' };
  const scales = scaleMatches(Array.from(w), { first: notes.length ? notes[0].midi % 12 : -1, last: notes.length ? notes[notes.length - 1].midi % 12 : -1, lowest: plain.length ? plain[plain.length - 1].root : -1 });
  return {
    dur, tune, bpm, beats, meter, down, chords: merged, key, ana, melody: notes, scales, weights: Array.from(w), flats, deep,
    bars: (() => {
      const out = [];
      for (let i = down - meter; i < nb; i += meter) { const a = Math.max(0, i), b = Math.min(nb - 1, i + meter - 1); if (b >= a) out.push({ b0: a, b1: b, start: beats[a], end: bEnd(b), pickup: i < 0 }); }
      // no empty bars after the music, or before it
      const has = (bar) => merged.some((c) => !c.none && c.end > bar.start + 0.05 && c.start < bar.end - 0.05);
      while (out.length > 1 && !has(out[out.length - 1])) out.pop();
      while (out.length > 1 && !has(out[0])) out.shift();
      return out;
    })(),
  };
}

/* ---------- Tuner ---------- */
// Exact pitch of one ringing string (YIN with a smooth peak between samples): good to about a cent, from about 60 Hz up
function tunerPitch(x, sr) {
  // half rate is plenty for guitar strings, and four times less work
  const half = sr > 30000;
  const n0 = half ? Math.floor(x.length / 2) : x.length;
  const y = new Float32Array(n0);
  if (half) for (let i = 0; i < n0; i++) y[i] = (x[2 * i] + x[2 * i + 1]) * 0.5; else y.set(x.subarray ? x.subarray(0, n0) : x.slice(0, n0));
  const fs = half ? sr / 2 : sr;
  let e = 0;
  for (let i = 0; i < n0; i++) e += y[i] * y[i];
  const rms = Math.sqrt(e / n0);
  const minLag = Math.floor(fs / 1200), maxLag = Math.min(Math.floor(fs / 60), Math.floor(n0 / 2));
  const W = n0 - maxLag;
  if (W < 256) return { f: 0, rms, clarity: 0 };
  const d = new Float32Array(maxLag + 2);
  for (let lag = 1; lag <= maxLag + 1 && lag < n0 - W; lag++) {
    let s = 0;
    for (let i = 0; i < W; i++) { const v = y[i] - y[i + lag]; s += v * v; }
    d[lag] = s;
  }
  // cumulative mean normalised difference
  const cm = new Float32Array(maxLag + 2);
  cm[0] = 1;
  let run = 0;
  for (let lag = 1; lag <= maxLag + 1; lag++) { run += d[lag]; cm[lag] = run ? (d[lag] * lag) / run : 1; }
  let best = -1;
  for (let lag = minLag; lag <= maxLag; lag++) {
    if (cm[lag] < 0.15) { while (lag + 1 <= maxLag && cm[lag + 1] < cm[lag]) lag++; best = lag; break; }
  }
  if (best < 0) { let m = Infinity; for (let lag = minLag; lag <= maxLag; lag++) if (cm[lag] < m) { m = cm[lag]; best = lag; } if (m > 0.35) return { f: 0, rms, clarity: 1 - m }; }
  // between samples: fit a parabola through the dip
  const a = cm[best - 1], b = cm[best], c = cm[best + 1];
  const den = a - 2 * b + c;
  const shift = den ? Math.max(-1, Math.min(1, (a - c) / (2 * den))) : 0;
  return { f: fs / (best + shift), rms, clarity: 1 - b };
}
const TUNINGS = [
  { id: 'std', name: 'Standard (E A D G B E)', notes: [40, 45, 50, 55, 59, 64] },
  { id: 'dropd', name: 'Drop D (D A D G B E)', notes: [38, 45, 50, 55, 59, 64] },
  { id: 'half', name: 'Half step down (E\u266d A\u266d D\u266d G\u266d B\u266d E\u266d)', notes: [39, 44, 49, 54, 58, 63] },
  { id: 'whole', name: 'Whole step down (D G C F A D)', notes: [38, 43, 48, 53, 57, 62] },
  { id: 'dropc', name: 'Drop C (C G C F A D)', notes: [36, 43, 48, 53, 57, 62] },
  { id: 'dadgad', name: 'DADGAD', notes: [38, 45, 50, 55, 57, 62] },
  { id: 'openg', name: 'Open G (D G D G B D)', notes: [38, 43, 50, 55, 59, 62] },
  { id: 'opend', name: 'Open D (D A D F\u266f A D)', notes: [38, 45, 50, 54, 57, 62] },
  { id: 'opene', name: 'Open E (E B E G\u266f B E)', notes: [40, 47, 52, 56, 59, 64] },
];
// which string you are tuning, and how far off: cents (100 = one fret), for a reference A
function tunerRead(f, tuning, a4, lockString) {
  if (!(f > 0)) return null;
  const midi = 69 + 12 * Math.log2(f / (a4 || 440));
  let s = Number.isInteger(lockString) && lockString >= 0 ? lockString : -1;
  if (s < 0) { let bd = Infinity; tuning.notes.forEach((m, i) => { const dd = Math.abs(midi - m); if (dd < bd) { bd = dd; s = i; } }); }
  const target = tuning.notes[s];
  const near = Math.round(midi);
  return { midi, near, cents: (midi - near) * 100, string: s, target, toTarget: (midi - target) * 100 };
}
// Which key fits a set of notes and chords best (Krumhansl's key profiles, plus a nudge toward the chords' own roots)
const KEY_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const KEY_MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
function guessKey(chroma, chords) {
  const c = new Float64Array(12);
  for (let i = 0; i < 12; i++) c[i] = chroma ? chroma[i] : 0;
  (chords || []).forEach((g) => {
    const t = HEAR_TYPES[g.type] || HEAR_TYPES[0];
    const w = Math.max(0.1, g.end - g.start);
    t.iv.forEach((s) => { c[(g.root + s) % 12] += w * 0.5; });
  });
  const corr = (a, b) => {
    const ma = a.reduce((s, v) => s + v, 0) / 12, mb = b.reduce((s, v) => s + v, 0) / 12;
    let n = 0, da = 0, db = 0;
    for (let i = 0; i < 12; i++) { n += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; }
    return da && db ? n / Math.sqrt(da * db) : 0;
  };
  let best = null;
  for (let r = 0; r < 12; r++) {
    for (const mode of ['major', 'minor']) {
      const prof = mode === 'major' ? KEY_MAJOR : KEY_MINOR;
      const rot = new Array(12);
      for (let i = 0; i < 12; i++) rot[(r + i) % 12] = prof[i];
      let s = corr(c, rot);
      // a key whose home chord is actually played (first or last especially) is more likely
      if (chords && chords.length) {
        const home = (g) => g.root === r && (mode === 'major' ? (g.sym === '' || g.sym === 'maj7') : (g.sym === 'm' || g.sym === 'm7'));
        if (chords.some(home)) s += 0.05;
        if (home(chords[0]) || home(chords[chords.length - 1])) s += 0.06;
      }
      if (!best || s > best.score) best = { root: r, mode, score: s };
    }
  }
  return best && best.score > 0.2 ? best : null;
}

/* ---------- Analysing a progression: its key, each chord's number and job, cadences, and familiar patterns ---------- */
const DEG_NUM = ['I', '\u266dII', 'II', '\u266dIII', 'III', 'IV', '\u266fIV', 'V', '\u266dVI', 'VI', '\u266dVII', 'VII'];
const SYM_SUFFIX = { '': '', m: '', '\u00b0': '\u00b0', '+': '+', sus2: 'sus2', sus4: 'sus4', maj7: 'maj7', '7': '7', m7: '7', 'm7\u266d5': '\u00f87', '\u00b07': '\u00b07', 'm(maj7)': '(maj7)', '6': '6', m6: '6', '7sus4': '7sus4', maj9: 'maj9', '9': '9', m9: '9', '7\u266d9': '7\u266d9', '7\u266f9': '7\u266f9' };
const MINORISH = new Set(['m', '\u00b0', 'm7', 'm7\u266d5', '\u00b07', 'm(maj7)', 'm6', 'm9']);
const KEY_STEPS = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
// what kind of chord a set of notes is, counted from its root (null when it has no standard name)
function chordSym(root, pcs) {
  const want = Array.from(new Set(pcs.map((p) => ((p % 12) + 12) % 12))).sort((a, b) => a - b).join();
  for (const e of ARP_ENTRIES) {
    const got = Array.from(new Set(buildPattern(e, root, true).notes.map((n) => n.pc))).sort((a, b) => a - b).join();
    if (got === want) return e.sym;
  }
  return null;
}
function romanOf(root, sym, pcs, tonic) {
  const rel = ((root - tonic) % 12 + 12) % 12;
  let num = DEG_NUM[rel];
  const minor = sym !== null ? MINORISH.has(sym) : (pcs.indexOf((root + 3) % 12) >= 0 && pcs.indexOf((root + 4) % 12) < 0);
  if (minor) num = num.replace(/[IV]+/, (x) => x.toLowerCase());
  return num + (sym !== null ? SYM_SUFFIX[sym] || '' : '');
}
function keyScale(tonic, mode) { return KEY_STEPS[mode].map((s) => (tonic + s) % 12); }
// slots: [{ tones: [{pc}], beats }] with the root first. hint: { hk, hm } (the key in use, a tie-breaker)
function analyzeProg(slots, hint) {
  const chords = (slots || []).filter((s) => s && s.tones && s.tones.length).map((s) => {
    const pcs = s.tones.map((t) => t.pc);
    const root = pcs[0];
    const bass = Number.isInteger(s.bass) && s.bass !== root ? s.bass : null;
    return { name: s.name, root, pcs, keyPcs: bass === null || pcs.indexOf(bass) >= 0 ? pcs : pcs.concat([bass]), bass, sym: chordSym(root, pcs), beats: s.beats || 4 };
  });
  if (!chords.length) return null;
  const total = chords.reduce((a, c) => a + c.beats, 0);
  const DOM7 = new Set(['7', '9', '7\u266d9', '7\u266f9']);
  const domRoots = new Set(chords.filter((c) => DOM7.has(c.sym)).map((c) => c.root));
  // a blues: dominant sevenths on I and IV (and usually V). In the blues every chord can be a dominant 7th and I7 is home (Open Music Theory, "Blues harmony")
  const bluesKey = (t) => domRoots.has(t) && domRoots.has((t + 5) % 12) && chords.every((c) => [0, 5, 7].indexOf(((c.root - t) % 12 + 12) % 12) >= 0 || !DOM7.has(c.sym));
  const isTonicChord = (c, t, m) => c.root === t && (m === 'major' ? !MINORISH.has(c.sym) && (c.sym !== '7' || bluesKey(t)) : MINORISH.has(c.sym) || c.sym === null && c.pcs.indexOf((t + 3) % 12) >= 0);
  const scored = [];
  for (let t = 0; t < 12; t++) {
    for (const m of ['major', 'minor']) {
      const sc = keyScale(t, m);
      if (m === 'minor') sc.push((t + 11) % 12);   // the raised 7th of harmonic minor (for V and vii\u00b0)
      let s = 0;
      chords.forEach((c) => {
        const inn = c.keyPcs.filter((p) => sc.indexOf(p) >= 0).length / c.keyPcs.length;
        s += c.beats * (inn + (inn === 1 ? 0.3 : 0));
      });
      s /= total;
      if (isTonicChord(chords[0], t, m)) s += 0.25;
      if (isTonicChord(chords[chords.length - 1], t, m)) s += 0.3;
      if (chords.some((c) => isTonicChord(c, t, m))) s += 0.15;
      if (hint && hint.hk === t && hint.hm === m) s += 0.04;
      // a dominant seventh on the 5th degree points strongly at its tonic (G7 says C)
      if (domRoots.has((t + 7) % 12) && chords.some((c) => c.root === t)) s += 0.3;
      if (m === 'major' && bluesKey(t)) s += 0.8;
      scored.push({ tonic: t, mode: m, score: s });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  const key = scored[0];
  const T = key.tonic, M = key.mode;
  const blues = M === 'major' && bluesKey(T);
  const scale = keyScale(T, M);
  const minorExtra = M === 'minor' ? [(T + 11) % 12] : [];
  const parallel = keyScale(T, M === 'major' ? 'minor' : 'major');
  const nC = chords.length;
  const out = chords.map((c, i) => {
    const rel = ((c.root - T) % 12 + 12) % 12;
    const roman = romanOf(c.root, c.sym, c.pcs, T);
    const diatonic = c.pcs.every((p) => scale.indexOf(p) >= 0 || (minorExtra.indexOf(p) >= 0 && (rel === 7 || rel === 11)));
    let kind = diatonic ? 'diatonic' : 'chromatic', label = roman, target = null, fn = '';
    const dominantish = c.sym === '' || DOM7.has(c.sym);
    const next = nC >= 2 && (i + 1 < nC || nC >= 3) ? chords[(i + 1) % nC] : null;
    const relOf = (r) => ((r - T) % 12 + 12) % 12;
    if (blues && DOM7.has(c.sym) && [0, 5, 7].indexOf(rel) >= 0) {
      // the blues: I7, IV7 and V7 are the key's own chords, and they don't have to resolve
      kind = 'blues'; fn = rel === 0 ? 'T' : rel === 5 ? 'PD' : 'D';
    } else if (!diatonic && DOM7.has(c.sym) && next && ((c.root - next.root) % 12 + 12) % 12 === 1) {
      // a tritone substitute: the dominant 7th a half step above its target, sharing its 3rd and 7th with the target's V7 (D\u266d7 for G7 \u2192 C)
      const tr = relOf(next.root);
      const tq = tr === 0 ? '' : (M === 'major' ? { 2: 'ii', 4: 'iii', 5: 'IV', 7: 'V', 9: 'vi' } : { 3: '\u266dIII', 5: 'iv', 7: 'v', 8: '\u266dVI', 10: '\u266dVII' })[tr];
      if (tq !== undefined) { kind = 'tritone'; target = tq || (M === 'major' ? 'I' : 'i'); label = 'subV' + SYM_SUFFIX[c.sym] + (tq ? '/' + tq : ''); fn = 'D'; }
    }
    if (kind === 'chromatic' && dominantish) {
      // a secondary dominant: the V of another chord in the key (its root is a fifth above that chord's root)
      const tr = (c.root + 5) % 12, trel = relOf(tr);
      const tq = scale.indexOf(tr) >= 0 && trel !== 0 ? (M === 'major' ? { 2: 'ii', 4: 'iii', 5: 'IV', 7: 'V', 9: 'vi' }[trel] : { 3: '\u266dIII', 5: 'iv', 7: 'v', 8: '\u266dVI', 10: '\u266dVII' }[trel]) : null;
      const targetHere = chords.some((d) => d.root === tr);
      if (M === 'minor' && rel === 5 && !targetHere) {
        // a major IV in a minor key, going nowhere in particular: the raised 6th of the Dorian mode (Dm \u2013 G7, "Get Lucky")
        kind = 'modal'; label = 'IV' + (c.sym === '' ? '' : SYM_SUFFIX[c.sym]); fn = 'PD';
      } else if (tq) { kind = 'secondary'; target = tq; label = 'V' + (c.sym === '' ? '' : SYM_SUFFIX[c.sym]) + '/' + tq; fn = 'D'; }
    }
    if (kind === 'chromatic' && rel === 1 && (c.sym === '' || c.sym === 'maj7')) {
      // the Neapolitan: a major chord on the lowered 2nd degree, a predominant that usually moves to V
      kind = 'neapolitan'; label = 'N (\u266dII' + (c.sym === 'maj7' ? 'maj7' : '') + ')'; fn = 'PD';
    }
    if (kind === 'chromatic' && c.pcs.every((p) => parallel.indexOf(p) >= 0)) kind = 'borrowed';
    const base = roman.replace(/(maj7|7|9|6|sus2|sus4|\u00f87|\u00b07|\(maj7\)|7sus4|maj9|7\u266d9|7\u266f9)$/, '').replace(/[\u00b0+\u00f8]$/, '');
    if (!fn) {
      if (M === 'major') fn = { 0: 'T', 4: 'T', 9: 'T', 2: 'PD', 5: 'PD', 7: 'D', 11: 'D', 8: 'PD', 10: 'PD', 3: 'T', 1: 'PD' }[rel] || '';
      else fn = { 0: 'T', 3: 'T', 8: 'PD', 2: 'PD', 5: 'PD', 7: 'D', 11: 'D', 10: 'D', 1: 'PD' }[rel] || '';
    }
    return { name: c.name, root: c.root, sym: c.sym, roman, label, base, kind, target, fn, rel, bass: c.bass };
  });
  // what happens from one chord to the next (and from the last back to the first, since progressions loop)
  const notes = [];
  const isI = (x) => x && x.rel === 0 && x.kind !== 'secondary';
  const isV = (x) => x && x.rel === 7 && x.kind !== 'secondary' && !MINORISH.has(x.sym) && x.kind !== 'blues';
  const isVii = (x) => x && x.rel === 11 && (x.sym === '\u00b0' || x.sym === 'm7\u266d5' || x.sym === '\u00b07');
  const isIV = (x) => x && x.rel === 5 && x.kind !== 'secondary';
  const isvi = (x) => x && ((M === 'major' && x.rel === 9) || (M === 'minor' && x.rel === 8));
  // a real ii: a minor or half-diminished chord (D7 \u2013 G7 \u2013 C is V7/V \u2013 V7 \u2013 I, a chain of dominants, not a 2\u20135\u20131)
  const isii = (x) => x && x.rel === 2 && MINORISH.has(x.sym) && x.sym !== '\u00b07';
  const isbVI = (x) => x && M === 'major' && x.rel === 8 && !MINORISH.has(x.sym);
  const isbVII = (x) => x && M === 'major' && x.rel === 10 && !MINORISH.has(x.sym);
  const seen = new Set();
  const add = (k, txt, at) => { if (seen.has(k)) return; seen.add(k); notes.push({ kind: k.split(':')[0], text: txt, at }); };
  const n = out.length;
  for (let i = 0; i < n; i++) {
    const a = out[i], b = out[(i + 1) % n], c = out[(i + 2) % n];
    const wrap = i === n - 1;
    if (n < 2 || (wrap && n < 3)) break;
    const where = wrap ? ' (when it loops back to the start)' : '';
    if (isii(a) && isV(b) && isI(c) && n >= 3) add('251:' + i, `${a.name} \u2192 ${b.name} \u2192 ${c.name} is a 2\u20135\u20131 (${a.roman} \u2013 ${b.roman} \u2013 ${c.roman}): the strongest way home, and the heart of jazz.`, i);
    if (isV(a) && isI(b)) add('auth:' + a.name + b.name, `${a.name} \u2192 ${b.name} is an authentic cadence (${a.roman} \u2192 ${b.roman})${where}: tension resolving home. It sounds finished.`, i);
    if (isVii(a) && isI(b)) add('auth:' + a.name + b.name, `${a.name} \u2192 ${b.name} (${a.roman} \u2192 ${b.roman})${where}: the leading-tone chord stands in for V, so this is an imperfect authentic cadence. It resolves home, a little more softly than V \u2192 I.`, i);
    if (a.kind === 'tritone' && !wrap) add('sub:' + i, `${a.name} is a tritone substitute (${a.label}): it replaces the usual V7 of ${b.name}, sharing that chord's 3rd and 7th, and slides down a half step into ${b.name}.`, i);
    if (a.kind === 'neapolitan' && isV(b)) add('nea:' + i, `${a.name} \u2192 ${b.name} is the Neapolitan (\u266dII) going to V: a dark, dramatic predominant.`, i);
    if (isbVI(a) && isbVII(b) && isI(c) && n >= 3) add('aeol:' + i, `${a.name} \u2192 ${b.name} \u2192 ${c.name} is the \u266dVI \u2013 \u266dVII \u2013 I cadence: two chords borrowed from the minor key rising by whole step into a major home (often called the "Mario cadence").`, i);
    else if (isbVII(a) && isIV(b) && isI(c) && n >= 3) add('dplag:' + i, `${a.name} \u2192 ${b.name} \u2192 ${c.name} is a double plagal cadence (\u266dVII \u2013 IV \u2013 I): \u266dVII acts as the IV of IV, a classic rock way home.`, i);
    else if (isbVII(a) && isI(b) && !seen.has('aeol:' + ((i - 1 + n) % n))) add('mixo:' + a.name + b.name, `${a.name} \u2192 ${b.name} (\u266dVII \u2192 I)${where} is a Mixolydian-flavoured way home, common in rock, instead of the usual V \u2192 I.`, i);
    if (isIV(a) && isI(b)) add('plagal:' + a.name + b.name, `${a.name} \u2192 ${b.name} is a plagal cadence (${a.roman} \u2192 ${b.roman})${where}, the soft "amen" ending.`, i);
    if (isV(a) && isvi(b)) add('decep:' + a.name + b.name, `${a.name} \u2192 ${b.name} is a deceptive cadence (${a.roman} \u2192 ${b.roman})${where}: the ear expects home, and gets a surprise.`, i);
    if (a.kind === 'secondary' && b.base && a.target && b.base.toLowerCase() === a.target.toLowerCase() && !wrap) add('sec:' + i, `${a.name} is a secondary dominant (${a.label}): it acts as the V of ${b.name} and pulls hard into it.`, i);
  }
  out.forEach((x, i) => {
    if (x.kind === 'secondary' && !seen.has('sec:' + i)) add('sec2:' + x.name, `${x.name} works as ${x.label}: the V of ${x.target}. It sounds strongest when ${x.target} comes right after it.`, i);
    if (x.kind === 'borrowed') add('bor:' + x.name, `${x.name} (${x.roman}) is borrowed from the parallel ${M === 'major' ? 'minor' : 'major'} key: it adds a ${M === 'major' ? 'darker, bittersweet' : 'brighter'} colour.`, i);
    if (x.kind === 'modal') add('dor:' + x.name, `${x.name} (${x.label}) is a major IV in a minor key: it comes from the Dorian mode (natural minor with a raised 6th), the sound of many funk, soul and rock vamps.`, i);
    if (x.kind === 'neapolitan' && !seen.has('nea:' + i)) add('nea2:' + x.name, `${x.name} is the Neapolitan chord (\u266dII): a predominant that usually moves to V.`, i);
    if (x.kind === 'chromatic') add('chr:' + x.name, `${x.name} (${x.roman}) is outside the key: a bold, surprising colour. Make sure the melody avoids clashing notes over it.`, i);
  });
  if (blues) add('blues', `This is a blues in ${FLAT_NAMES[T]}: every chord is a dominant 7th, and they don't need to resolve the way V7 does in other music. The structure leans on IV \u2192 I (plagal) moves instead.`, 0);
  const last = out[n - 1];
  if (n >= 2 && (isV(last) || (blues && last.rel === 7))) add('half', `It ends on ${last.name} (V), a half cadence: it sounds unfinished and pulls you back to the start.`, n - 1);
  else if (n >= 2 && isI(last)) add('home', `It ends on ${last.name}, the home chord, so it sounds resolved.`, n - 1);
  if (n >= 3) {
    let run = 1, best = 1;
    for (let i = 1; i < n; i++) { if (((out[i - 1].root - out[i].root) % 12 + 12) % 12 === 7) { run++; best = Math.max(best, run); } else run = 1; }
    if (best >= 3) add('fifths', `${best} chords in a row fall by fifths (one step anticlockwise on the circle each time): the strongest kind of chord movement.`, 0);
  }
  // familiar progressions inside this one (anywhere, also across the loop). A song can borrow a progression
  // in a nearby key (the J-pop royal road F \u2013 G \u2013 Em \u2013 Am is in C even when the song sits in A minor), so every key is tried, the song's own first
  const norm = (s) => s.replace(/[\u00b0\u00f8+]/g, '');
  const baseIn = (c, t) => romanOf(c.root, c.sym, c.pcs, t).replace(/(maj7|7|9|6|sus2|sus4|\u00f87|\u00b07|\(maj7\)|7sus4|maj9|7\u266d9|7\u266f9)$/, '').replace(/[\u00b0+\u00f8]$/, '');
  const matches = [];
  const tryKey = (t, m) => {
    const bases = chords.map((c) => norm(baseIn(c, t)));
    COMMON_PROGS.forEach((p) => {
      if (p.mode !== m || matches.some((x) => x.id === p.id)) return;
      const seq = p.steps.map((st) => norm(st[0]));
      if (seq.length > n || seq.length < 3) return;
      for (let s0 = 0; s0 < n; s0++) {
        let ok = true;
        for (let k = 0; k < seq.length && ok; k++) ok = bases[(s0 + k) % n] === seq[k];
        if (ok) { matches.push({ id: p.id, name: p.name, alt: p.alt, hint: p.hint, at: s0, tonic: t, mode: m, sameKey: t === T && m === M }); break; }
      }
    });
  };
  tryKey(T, M);
  tryKey(M === 'major' ? (T + 9) % 12 : (T + 3) % 12, M === 'major' ? 'minor' : 'major');   // the relative key
  for (let t = 0; t < 12; t++) for (const m of ['major', 'minor']) tryKey(t, m);
  // prefer what was found in the song's own key or its relative, then longer patterns
  matches.sort((a, b) => (b.sameKey - a.sameKey) || (COMMON_PROGS.find((p) => p.id === b.id).steps.length - COMMON_PROGS.find((p) => p.id === a.id).steps.length));
  const fit = Math.round(100 * out.filter((x) => x.kind === 'diatonic' || x.kind === 'blues').length / n);
  return { key: { tonic: T, mode: M, fit, blues, alt: scored.slice(1, 3).map((k) => ({ tonic: k.tonic, mode: k.mode })) }, chords: out, notes, matches };
}
// a chord from a Roman numeral in a key: its root and chord type
function chordFromRoman(roman, tonic) {
  const m = /^(\u266d|\u266f)?(iii|ii|iv|i|vii|vi|v|III|II|IV|I|VII|VI|V)(.*)$/.exec(String(roman));
  if (!m) return null;
  const nums = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'], steps = [0, 2, 4, 5, 7, 9, 11];
  const d = nums.indexOf(m[2].toUpperCase());
  if (d < 0) return null;
  const root = (tonic + steps[d] + (m[1] === '\u266d' ? -1 : m[1] === '\u266f' ? 1 : 0) + 12) % 12;
  const lower = m[2] === m[2].toLowerCase();
  const rest = m[3] || '';
  let sym = lower ? 'm' : '';
  if (rest.indexOf('\u00b0') >= 0) sym = '\u00b0';
  else if (rest.indexOf('\u00f8') >= 0) sym = 'm7\u266d5';
  else if (rest === '7') sym = lower ? 'm7' : '7';
  else if (rest === 'maj7') sym = 'maj7';
  return { root, sym };
}

/* ---------- Hearing a scale: which notes were played, then which scales fit them ---------- */
// weights: how long each of the 12 notes sounded. opts: { first, last, lowest } (note numbers 0\u201311) help pick the home note
function scaleMatches(weights, opts) {
  const o = opts || {};
  const mx = Math.max.apply(null, weights);
  if (!(mx > 0)) return [];
  const played = [];
  for (let p = 0; p < 12; p++) if (weights[p] > mx * 0.08) played.push(p);
  const tot = played.reduce((a, p) => a + weights[p], 0);
  const out = [];
  const seen = new Set();
  ENTRIES.filter((e) => e.kind === 'scale' && (e.group === 'Scales' || e.group === 'Modes')).forEach((e) => {
    for (let r = 0; r < 12; r++) {
      const set = Array.from(new Set(buildPattern(e, r, true).notes.map((n) => n.pc)));
      const sig = r + ':' + set.slice().sort((a, b) => a - b).join();
      if (seen.has(sig)) continue;   // Ionian = Major, Aeolian = Natural minor: list each once
      seen.add(sig);
      const inn = played.filter((p) => set.indexOf(p) >= 0);
      const cov = inn.reduce((a, p) => a + weights[p], 0) / tot;
      const missing = set.filter((p) => played.indexOf(p) < 0);
      const extra = played.filter((p) => set.indexOf(p) < 0);
      const tonic = (weights[r] / mx) * 0.6 + (r === o.first ? 0.35 : 0) + (r === o.last ? 0.5 : 0) + (r === o.lowest ? 0.3 : 0);
      const score = cov * 10 - missing.length * 0.7 + (played.indexOf(r) >= 0 ? tonic : -2) - (set.length > 8 ? 0.6 : 0);
      out.push({ id: e.id, name: e.name, group: e.group, root: r, size: set.length, cov, missing, extra, score });
    }
  });
  out.sort((a, b) => b.score - a.score);
  return out.slice(0, 8);
}

/* ---------- Scale map: which scales fit each chord of a progression, and how to move from one chord to the next ----------
   Pairings follow Open Music Theory, "Chord-scale theory" (Ionian or Lydian over major 7ths; Dorian, Phrygian or Aeolian over minor
   7ths depending on where the chord sits in the key; Mixolydian over dominant 7ths; Locrian over half-diminished chords) and Gary
   Burton's essential jazz scales (Berklee Online: Lydian \u266d7, altered and symmetrical diminished over dominant 7ths, diminished over
   diminished chords). Pentatonic advice follows Yamaha's guide to major and minor pentatonics (relative pairs share their notes;
   over a dominant 7th the major pentatonic sounds settled, the minor one bluesier) and Premier Guitar on mixing them in a blues.
   Borrowed chords take the parallel minor's notes (Open Music Theory, "Modal mixture"), and a minor key's V7 takes the harmonic
   minor, whose raised 7th makes V major (harmonic minor scale; its 5th mode is Phrygian dominant). */
const MAJOR_MODE_AT = { 0: 'Ionian', 2: 'Dorian', 4: 'Phrygian', 5: 'Lydian', 7: 'Mixolydian', 9: 'Aeolian', 11: 'Locrian' };
const MODE_ENTRY = { Ionian: 'Major (Ionian)', Aeolian: 'Natural minor (Aeolian)' };
const MAP_GROUPS = ['Scales', 'Modes', 'Dominant scales'];
function mapEntry(name) {
  for (const g of MAP_GROUPS) { const e = ENTRIES.find((x) => x.group === g && x.name === name); if (e) return e; }
  return null;
}
function scalePcsOf(name, root) {
  const e = mapEntry(name);
  return e ? buildPattern(e, ((root % 12) + 12) % 12, false).notes.map((n) => n.pc) : [];
}
// what kind of chord: maj, dom, min, m6, mmaj7, hdim, dim, dim7, aug, sus, sus7, five
function chordQuality(root, pcs) {
  const iv = new Set(pcs.map((p) => ((p - root) % 12 + 12) % 12));
  const has = (x) => iv.has(x);
  let q;
  if (has(3) && has(6) && has(9) && !has(10) && !has(7)) q = 'dim7';
  else if (has(3) && has(6) && has(10) && !has(7)) q = 'hdim';
  else if (has(3) && has(6) && !has(7)) q = 'dim';
  else if (has(4) && has(8) && !has(7)) q = has(10) ? 'dom' : 'aug';
  else if (has(4) && has(10)) q = 'dom';
  else if (has(3) && has(11)) q = 'mmaj7';
  else if (has(3)) q = has(9) && !has(10) ? 'm6' : 'min';
  else if (has(4)) q = 'maj';
  else if (has(5)) q = has(10) ? 'sus7' : 'sus';
  else if (has(2)) q = 'sus';
  else q = 'five';
  return q;
}
const IV_NAME = { 0: 'root', 1: '\u266d9', 2: '9th', 3: '\u266d3rd', 4: '3rd', 5: '4th', 6: '\u266d5th', 7: '5th', 8: '\u266f5th', 9: '6th', 10: '\u266d7th', 11: '7th' };
function toneRole(root, pc, q) {
  const iv = ((pc - root) % 12 + 12) % 12;
  if (iv === 3 && (q === 'min' || q === 'm6' || q === 'mmaj7' || q === 'hdim' || q === 'dim' || q === 'dim7')) return '3rd';
  if (iv === 9 && q === 'dim7') return '7th';
  if (iv === 10) return '7th';
  return IV_NAME[iv];
}
// chord: { root, pcs }   key: { tonic, mode: 'major' | 'minor' }   o: { names, blues, next: { root, pcs } }
// returns scales that fit, best first: { name, root, pcs, tag: 'key' | 'easy' | 'borrowed' | 'blues' | 'color' | 'tension', why, src }
function chordScales(chord, key, o) {
  o = o || {};
  const names = o.names || SHARP_NAMES;
  const root = ((chord.root % 12) + 12) % 12, pcs = chord.pcs.map((p) => ((p % 12) + 12) % 12);
  const q = chordQuality(root, pcs);
  const tonic = ((key.tonic % 12) + 12) % 12, minorKey = key.mode === 'minor';
  const keyPcs = keyScale(tonic, minorKey ? 'minor' : 'major');
  const relMaj = minorKey ? (tonic + 3) % 12 : tonic;
  const keyName = names[tonic] + (minorKey ? ' minor' : ' major');
  const R = names[root];
  const deg = (root - relMaj + 12) % 12;
  const inSet = (set, list) => list.every((p) => set.includes(p));
  const diatonic = inSet(keyPcs, pcs);
  const out = [];
  const third = pcs.find((p) => [3, 4].includes((p - root + 12) % 12));
  const fifth = pcs.find((p) => [6, 7, 8].includes((p - root + 12) % 12));
  const triad = [root].concat(third !== undefined ? [third] : []).concat(fifth !== undefined ? [fifth] : []);
  const add = (name, r, tag, why, src, loose) => {
    r = ((r % 12) + 12) % 12;
    const sp = scalePcsOf(name, r);
    if (!sp.length || out.some((c) => c.name === name && c.root === r)) return;
    // a scale must hold the chord's notes (5-note scales: the chord's root, 3rd and 5th), unless it clashes on purpose (blues, tension)
    if (!loose && !inSet(sp, sp.length <= 5 ? triad : pcs)) return;
    out.push({ name, root: r, pcs: sp, tag, why, src });
  };
  const modeName = (m) => MODE_ENTRY[m] || m;
  const ROMAN_MAJ = { Ionian: 'I', Dorian: 'ii', Phrygian: 'iii', Lydian: 'IV', Mixolydian: 'V', Aeolian: 'vi', Locrian: 'vii\u00b0' };
  const ROMAN_MIN = { Aeolian: 'i', Locrian: 'ii\u00b0', Ionian: '\u266dIII', Dorian: 'iv', Phrygian: 'v', Lydian: '\u266dVI', Mixolydian: '\u266dVII' };
  // 1. the key's own notes, centred on the chord's root
  if (diatonic && MAJOR_MODE_AT[deg]) {
    const m = MAJOR_MODE_AT[deg];
    const rn = (minorKey ? ROMAN_MIN : ROMAN_MAJ)[m];
    add(modeName(m), root, 'key', `The notes of ${keyName}, played from ${R}. Here ${R} is the ${rn} chord, and chord-scale theory pairs a chord with the key's scale started on its root: ${R} ${m === 'Ionian' ? 'Ionian (major)' : m === 'Aeolian' ? 'Aeolian (natural minor)' : m}. You stay in the key, so it always fits.`, 'omt');
  }
  // 2. a minor key's V7 and vii\u00b07 come from the harmonic minor (its raised 7th)
  if (minorKey && root === (tonic + 7) % 12 && (q === 'dom' || q === 'maj')) {
    add('Harmonic minor', tonic, 'key', `${names[tonic]} harmonic minor: ${keyName} with the 7th raised to ${names[(tonic + 11) % 12]}, which makes this V chord major. It is the scale for V in a minor key, not for the i chord. (The same notes from ${R} are ${R} Phrygian dominant.)`, 'hmin');
  }
  if (minorKey && root === (tonic + 11) % 12 && (q === 'dim7' || q === 'dim')) {
    add('Harmonic minor', tonic, 'key', `${names[tonic]} harmonic minor: this diminished chord is built on its raised 7th note, ${R}, and leads up to ${names[tonic]}.`, 'hmin');
  }
  // 3. borrowed from the parallel key
  const fromHmin = minorKey && (root === (tonic + 7) % 12 || root === (tonic + 11) % 12);
  if (!diatonic && !fromHmin) {
    const par = minorKey ? keyScale(tonic, 'major') : keyScale(tonic, 'minor');
    const parRel = minorKey ? tonic : (tonic + 3) % 12;
    const pd = (root - parRel + 12) % 12;
    if (inSet(par, pcs) && MAJOR_MODE_AT[pd]) {
      const m = MAJOR_MODE_AT[pd];
      add(modeName(m), root, 'borrowed', `${R} is borrowed from ${names[tonic]} ${minorKey ? 'major' : 'minor'} (modal mixture): use that key's notes, played from ${R} (${R} ${m}). The notes that change are ${par.filter((p) => !keyPcs.includes(p)).map((p) => names[p]).join(', ')}.`, 'mix');
    }
  }
  // 4. a dominant 7th that leads down a 5th to a minor chord: that chord's harmonic minor
  const nx = o.next;
  if (q === 'dom' && nx && !diatonic && ((nx.root - root + 12) % 12) === 5 && chordQuality(nx.root, nx.pcs) !== 'maj' && chordQuality(nx.root, nx.pcs) !== 'dom') {
    add('Harmonic minor', nx.root, 'leads', `${R}7 leads to ${names[nx.root]} minor, so it works as that key's V7: ${names[nx.root]} harmonic minor fits it (the same notes from ${R} are ${R} Phrygian dominant).`, 'hmin');
  }
  // 5. by the kind of chord
  if (q === 'dom') {
    add('Mixolydian', root, 'easy', `The standard scale for a dominant 7th: a major scale with a \u266d7 (${names[(root + 10) % 12]}), matching the chord.`, 'omt');
    add('Major pentatonic', root, 'easy', `Five notes with no half steps. Over a dominant 7th it sounds settled and sweet.`, 'yamaha');
    add('Minor pentatonic', root, 'blues', `The bluesy choice: its \u266d3rd (${names[(root + 3) % 12]}) rubs against the chord's 3rd (${names[(root + 4) % 12]}) on purpose. Bend the \u266d3rd up a little toward the 3rd.`, 'yamaha', true);
    add('Blues', root, 'blues', `Minor pentatonic plus the \u266d5 (${names[(root + 6) % 12]}), a passing "blue" note.`, 'yamaha', true);
    add('Lydian dominant', root, 'tension', `Mixolydian with a raised 4th (${names[(root + 6) % 12]}): a brighter, jazzier dominant sound.`, 'burton');
    add('Altered', root, 'tension', `Every tension a dominant can carry (\u266d9, \u266f9, \u266d5, \u266f5): strong pull into the next chord. Best just before the chord resolves.`, 'burton', true);
    add('Diminished (half-whole)', root, 'tension', `Symmetrical half-step, whole-step scale: \u266d9 and \u266f9 tension over the dominant.`, 'burton');
  } else if (q === 'maj') {
    add('Major (Ionian)', root, 'color', `${R} major scale: fits the chord, but adds notes from outside ${keyName}.`, 'omt');
    add('Major pentatonic', root, 'easy', `Five notes with no half steps: the safest melody notes over a major chord.`, 'yamaha');
    add('Lydian', root, 'color', `A major scale with a raised 4th (${names[(root + 6) % 12]}): a dreamy, floating major sound.`, 'burton');
    if (pcs.includes((root + 10) % 12)) add('Mixolydian', root, 'easy', `The chord has a \u266d7, so Mixolydian matches it.`, 'omt');
  } else if (q === 'min' || q === 'm6') {
    add('Minor pentatonic', root, 'easy', `Five notes with no half steps: root, \u266d3rd, 4th, 5th and \u266d7th. It fits any minor chord.`, 'yamaha');
    add('Dorian', root, 'color', `Natural minor with a major 6th (${names[(root + 9) % 12]}): a brighter minor, the usual choice over a minor 7th in rock and jazz.`, 'yamahaDorian');
    add('Natural minor (Aeolian)', root, 'color', `${R} natural minor: the darker minor sound, with a \u266d6th (${names[(root + 8) % 12]}).`, 'omt');
    if (q === 'm6') add('Melodic minor', root, 'color', `Minor with a major 6th and 7th: it matches a minor 6 chord.`, 'omt');
  } else if (q === 'mmaj7') {
    add('Melodic minor', root, 'easy', `Its 1, \u266d3, 5 and 7 are this minor-major 7th chord.`, 'omt');
    add('Harmonic minor', root, 'color', `Also holds 1, \u266d3, 5 and 7, with a darker \u266d6th.`, 'hmin');
  } else if (q === 'hdim') {
    add('Locrian', root, 'easy', `The scale chord-scale theory pairs with a half-diminished (m7\u266d5) chord.`, 'omt');
    add('Minor pentatonic', (root + 3) % 12, 'easy', `${names[(root + 3) % 12]} minor pentatonic: five notes of ${R} Locrian that hold the chord's \u266d3rd, \u266d5th and \u266d7th. An easy shortcut; its ${names[(root + 1) % 12]} sits a half step above the root, so pass through it rather than stopping on it.`, 'calc', true);
  } else if (q === 'dim' || q === 'dim7') {
    add('Diminished (whole-half)', root, 'easy', `Symmetrical whole-step, half-step scale: the scale for a diminished chord.`, 'burton');
  } else if (q === 'aug') {
    add('Whole tone', root, 'easy', `Six notes a whole step apart. It holds the augmented chord's 1, 3 and \u266f5.`, 'calc');
  } else if (q === 'sus' || q === 'sus7') {
    add('Mixolydian', root, 'easy', `Holds the sus chord's 1, 4, 5 (and \u266d7).`, 'omt');
    add('Major pentatonic', (root + 10) % 12, 'easy', `${names[(root + 10) % 12]} major pentatonic: 1, 2, 4, 5 and \u266d7 of ${R}, no 3rd, so it keeps the open sus sound.`, 'calc', true);
  } else if (q === 'five') {
    add('Minor pentatonic', root, 'easy', `A power chord has no 3rd, so both minor and major pentatonics fit. Minor sounds like rock.`, 'yamaha');
    add('Major pentatonic', root, 'easy', `Major pentatonic over a power chord: a brighter, country-rock sound.`, 'yamaha');
    add('Blues', root, 'blues', `Minor pentatonic plus the \u266d5 blue note.`, 'yamaha');
  }
  // 6. the whole-key pentatonics: easy home bases over any chord of the key
  if (o.blues) {
    add('Minor pentatonic', tonic, 'blues', `The blues home base: ${names[tonic]} minor pentatonic over every chord of the blues. Players use it most away from the I chord, and switch to major pentatonic when the I chord comes back.`, 'pg', true);
    add('Blues', tonic, 'blues', `${names[tonic]} blues: minor pentatonic plus ${names[(tonic + 6) % 12]}.`, 'pg', true);
    if (root === tonic) add('Major pentatonic', tonic, 'easy', `${names[tonic]} major pentatonic: sweet over the I chord, because it hits the chord's major 3rd (${names[(tonic + 4) % 12]}). Coming back to it when the I chord returns sounds like coming home.`, 'pg', true);
  }
  const keyPent = minorKey ? 'Minor pentatonic' : 'Major pentatonic';
  const kp = scalePcsOf(keyPent, tonic);
  const rubs = (sp) => sp.some((p) => !pcs.includes(p) && pcs.includes((p + 11) % 12));
  if (diatonic && !rubs(kp)) add(keyPent, tonic, 'easy', `${names[tonic]} ${minorKey ? 'minor' : 'major'} pentatonic: the key's five-note scale. None of its notes sits a half step above a note of this chord, so it is a safe home base, though it outlines the key more than this chord.`, 'yamaha', true);
  const order = { key: 0, leads: 0.8, borrowed: 1, easy: 2, blues: 3, color: 4, tension: 5 };
  if (o.blues) { order.blues = 0; order.key = 1; order.leads = 1.1; order.borrowed = 1.2; }
  return out.map((c, i) => Object.assign(c, { i })).sort((a, b) => order[a.tag] - order[b.tag] || (o.blues ? (b.root === tonic) - (a.root === tonic) : 0) || a.i - b.i).map((c) => { delete c.i; return c; });
}
// scales that hold up over the whole progression: how many chords each one fully contains, and how many it never rubs against
// (a scale note a half step above a chord note that is not itself in the chord)
function progressionScales(chords, key, o) {
  o = o || {};
  const tonic = key.tonic, minorKey = key.mode === 'minor';
  const rel = minorKey ? (tonic + 3) % 12 : (tonic + 9) % 12;
  const cands = minorKey
    ? [['Natural minor (Aeolian)', tonic], ['Minor pentatonic', tonic], ['Blues', tonic], ['Harmonic minor', tonic], ['Dorian', tonic], ['Major pentatonic', rel]]
    : [['Major (Ionian)', tonic], ['Major pentatonic', tonic], ['Minor pentatonic', rel], ['Mixolydian', tonic], ['Minor pentatonic', tonic], ['Blues', tonic]];
  const list = chords.filter((c) => c && c.pcs && c.pcs.length);
  if (!list.length) return [];
  return cands.map(([name, r]) => {
    const sp = scalePcsOf(name, r);
    let full = 0, calm = 0;
    list.forEach((c) => {
      if (c.pcs.every((p) => sp.includes(p))) full++;
      if (!sp.some((p) => !c.pcs.includes(p) && c.pcs.includes((p + 11) % 12))) calm++;
    });
    return { name, root: r, pcs: sp, full, calm, n: list.length, score: full * 2 + calm };
  }).sort((a, b) => b.score - a.score);
}
// moving from chord a to chord b: shared notes, the 3rd and 7th (guide tones) and where they go, and which scale notes change
function chordTransition(a, b, scaleA, scaleB) {
  const qa = chordQuality(a.root, a.pcs), qb = chordQuality(b.root, b.pcs);
  const common = a.pcs.filter((p, i) => b.pcs.includes(p) && a.pcs.indexOf(p) === i);
  const guidesOf = (c, q) => c.pcs.filter((p) => ['3rd', '7th', '\u266d3rd'].includes(toneRole(c.root, p, q)) || (q === 'sus' || q === 'sus7' || q === 'five') && toneRole(c.root, p, q) === '4th');
  const ga = guidesOf(a, qa), gb = guidesOf(b, qb);
  const moves = ga.map((p) => {
    let best = null;
    b.pcs.forEach((t) => {
      let d = ((t - p) % 12 + 12) % 12; if (d > 6) d -= 12;
      const pref = gb.includes(t) ? 0 : 0.6;
      const cost = Math.abs(d) + pref + (d > 0 ? 0.1 : 0);
      if (!best || cost < best.cost) best = { to: t, d, cost };
    });
    return { from: p, fromRole: toneRole(a.root, p, qa), to: best.to, toRole: toneRole(b.root, best.to, qb), d: best.d };
  });
  const change = [];
  if (scaleA && scaleB) {
    const gone = scaleA.filter((p) => !scaleB.includes(p)), comes = scaleB.filter((p) => !scaleA.includes(p));
    gone.forEach((p) => {
      const near = comes.find((x) => Math.abs(((x - p + 18) % 12) - 6) === 1);
      change.push({ from: p, to: near === undefined ? null : near });
    });
    comes.forEach((p) => { if (!change.some((c) => c.to === p)) change.push({ from: null, to: p }); });
  }
  return { common, moves, change, qa, qb };
}
// turn a pitch track ({ t, f, rms, clarity } every few ms) into notes ({ t0, t1, midi, v }): a new note starts after a silence,
// when the pitch settles on another note for a few frames, or when the level jumps (the same note picked again)
function notesFromPitch(frames, o) {
  o = o || {};
  const a4 = o.a4 || 440, minDur = o.minDur || 0.06, need = o.settle || 3;
  const lv = frames.map((f) => f.rms).sort((x, y) => x - y);
  const floor = lv.length ? lv[Math.floor(lv.length * 0.1)] : 0;
  // (a take with hardly any silence has a loud "floor": the gate never rises above a fifth of the playing's own level)
  const p95 = lv.length ? lv[Math.floor(lv.length * 0.95)] : 0;
  const gate = Math.max(o.gate || 0.003, Math.min(floor * 4, p95 * 0.2));
  const notes = [];
  let cur = null, quiet = 0, pend = null;
  const close = (t) => {
    if (cur && t - cur.t0 >= minDur && cur.ms.length) {
      const body = cur.ms.length > 4 ? cur.ms.slice(2) : cur.ms;
      const s = body.slice().sort((x, y) => x - y);
      const midi = s[Math.floor(s.length / 2)];
      if (midi >= 28 && midi <= 96) notes.push({ t0: cur.t0, t1: t, midi, peak: cur.peak });
    }
    cur = null;
  };
  for (let i = 0; i < frames.length; i++) {
    const fr = frames[i];
    const voiced = fr.f > 0 && fr.clarity > 0.75 && fr.rms > gate;
    if (!voiced) {
      quiet++;
      pend = null;
      if (cur && (quiet >= 3 || fr.rms < gate * 0.5)) close(cur.last + 0.001);
      continue;
    }
    quiet = 0;
    const m = 69 + 12 * Math.log2(fr.f / a4), r = Math.round(m);
    const prev = frames.slice(Math.max(0, i - 4), i).map((x) => x.rms);
    const lowPrev = prev.length ? Math.min.apply(null, prev) : 0;
    const jump = cur && fr.t - cur.t0 > 0.09 && fr.rms > 1.9 * lowPrev && fr.rms > 0.35 * cur.peak;
    if (!cur) { cur = { t0: fr.t, ms: [r], peak: fr.rms, last: fr.t }; continue; }
    if (jump) { close(fr.t); cur = { t0: fr.t, ms: [r], peak: fr.rms, last: fr.t }; pend = null; continue; }
    const s = cur.ms.slice(-6).sort((x, y) => x - y), med = s[Math.floor(s.length / 2)];
    if (r !== med && Math.abs(m - med) > 0.6) {
      if (!pend || pend.r !== r) pend = { r, t: fr.t, n: 1 }; else pend.n++;
      if (pend.n >= need) { const t = pend.t; close(t); cur = { t0: t, ms: [r, r, r], peak: fr.rms, last: fr.t }; pend = null; }
      continue;
    }
    pend = null;
    cur.ms.push(r); cur.last = fr.t; cur.peak = Math.max(cur.peak, fr.rms);
  }
  if (cur) close(cur.last + 0.001);
  const top = notes.reduce((x, n) => Math.max(x, n.peak), 0) || 1;
  return notes.map((n) => ({ t0: n.t0, t1: n.t1, midi: n.midi, v: Math.round((0.35 + 0.65 * Math.sqrt(n.peak / top)) * 100) / 100 }));
}

/* ---------- Turning a chord into its triad, 7th or 9th, the way the key would ----------
   A chord that belongs to the key (or to its harmonic minor, or to the parallel key) gets the 7th and 9th from that scale,
   stacking 3rds: I \u2192 Imaj7 \u2192 Imaj9, ii \u2192 ii7 \u2192 ii9, V \u2192 V7 \u2192 V9, and in a minor key V7 \u2192 V7\u266d9 and IV \u2192 IV7 (Dorian). Notes outside every
   scale fall back to the usual choice: major \u2192 7 (a secondary dominant), minor \u2192 m7, diminished \u2192 dim7. */
const SYM_OF_7 = { '4,7,11': 'maj7', '4,7,10': '7', '3,7,10': 'm7', '3,6,10': 'm7\u266d5', '3,6,9': '\u00b07', '3,7,11': 'm(maj7)', '4,8,11': null, '4,8,10': null };
function chordFamily(root, pcs) {
  const iv = new Set(pcs.map((p) => ((p - root) % 12 + 12) % 12));
  if (iv.has(3) && iv.has(6) && !iv.has(7)) return 'dim';
  if (iv.has(4) && iv.has(8) && !iv.has(7)) return 'aug';
  if (iv.has(4)) return iv.has(10) ? 'dom' : 'maj';
  if (iv.has(3)) return 'min';
  return iv.has(5) ? 'sus4' : iv.has(2) ? 'sus2' : 'maj';
}
function chordAtLevel(root, pcs, level, key) {
  root = ((root % 12) + 12) % 12;
  const fam = chordFamily(root, pcs);
  if (level === 'triad') return { maj: '', dom: '', min: 'm', dim: '\u00b0', aug: '+', sus4: 'sus4', sus2: 'sus2' }[fam];
  if (fam === 'sus4' || fam === 'sus2') return '7sus4';
  if (fam === 'aug') return '+';
  const triad = [root, (root + (fam === 'min' || fam === 'dim' ? 3 : 4)) % 12, (root + (fam === 'dim' ? 6 : 7)) % 12];
  const scales = [];
  if (key && Number.isInteger(key.tonic)) {
    const T = key.tonic, minor = key.mode === 'minor';
    scales.push(keyScale(T, minor ? 'minor' : 'major'));
    if (minor) scales.push([0, 2, 3, 5, 7, 8, 11].map((s) => (T + s) % 12));   // harmonic minor: V7, vii\u00b07
    if (minor) scales.push([0, 2, 3, 5, 7, 9, 10].map((s) => (T + s) % 12));  // Dorian: the major IV of a minor key (Am \u2013 D7)
    scales.push(keyScale(T, minor ? 'major' : 'minor'));                         // the parallel key: borrowed chords
  }
  for (const sc of scales) {
    if (!triad.every((p) => sc.includes(p))) continue;
    const i = sc.indexOf(root);
    const at = (k) => (sc[(i + k) % 7] - root + 12) % 12;
    const s7 = SYM_OF_7[[at(2), at(4), at(6)].join()];
    if (!s7) continue;
    if (level === '7th') return s7;
    const n9 = at(1);
    if (n9 === 2) return { maj7: 'maj9', '7': '9', m7: 'm9' }[s7] || s7;
    if (n9 === 1 && s7 === '7') return '7\u266d9';
    return s7;   // a \u266d9 on a minor or diminished chord is not a usual 9th chord: keep the 7th
  }
  if (level === '7th') return { maj: '7', dom: '7', min: 'm7', dim: '\u00b07' }[fam];
  return { maj: '9', dom: '9', min: 'm9', dim: '\u00b07' }[fam];
}

/* ---------- MIDI files for a DAW ----------
   A standard MIDI file (type 1, 480 ticks per quarter note): a first track with the name, tempo, time signature, key
   signature and the chord names as markers, then one track per part (chords, bass, melody), each with its own channel and
   General MIDI instrument. Any DAW opens it: Ableton, Logic, FL Studio, Cubase, Reaper, GarageBand\u2026 */
const MIDI_PPQ = 480;
const KEY_SHARPS = { 0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 1: -5, 8: -4, 3: -3, 10: -2, 5: -1 };   // major keys on the circle
function midiFile(song) {
  const vlq = (n) => { n = Math.max(0, Math.round(n)); const out = [n & 0x7f]; n >>= 7; while (n > 0) { out.unshift((n & 0x7f) | 0x80); n >>= 7; } return out; };
  const text = (s) => { const b = []; const e = unescape(encodeURIComponent(String(s || ''))); for (let i = 0; i < e.length; i++) b.push(e.charCodeAt(i)); return b.slice(0, 120); };
  const meta = (type, data) => [0xff, type].concat(vlq(data.length), data);
  const chunk = (events) => {   // events: [{tick, bytes, order}]
    events.sort((a, b) => a.tick - b.tick || a.order - b.order);
    let last = 0; const body = [];
    events.forEach((e) => { body.push.apply(body, vlq(e.tick - last).concat(e.bytes)); last = e.tick; });
    body.push.apply(body, [0, 0xff, 0x2f, 0]);
    const n = body.length;
    return [0x4d, 0x54, 0x72, 0x6b, (n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].concat(body);
  };
  const bpm = Math.max(20, Math.min(300, song.bpm || 120));
  const us = Math.round(60000000 / bpm);
  const beats = song.beatsPerBar || 4;
  const conductor = [
    { tick: 0, order: 0, bytes: meta(0x03, text(song.name || 'Fretboard Library')) },
    { tick: 0, order: 1, bytes: meta(0x51, [(us >> 16) & 255, (us >> 8) & 255, us & 255]) },
    { tick: 0, order: 2, bytes: meta(0x58, [beats, 2, 24, 8]) },
  ];
  if (song.key && Number.isInteger(song.key.tonic)) {
    const major = song.key.mode === 'minor' ? (song.key.tonic + 3) % 12 : song.key.tonic;
    const sf = KEY_SHARPS[((major % 12) + 12) % 12];
    conductor.push({ tick: 0, order: 3, bytes: meta(0x59, [sf & 255, song.key.mode === 'minor' ? 1 : 0]) });
  }
  (song.markers || []).forEach((m) => conductor.push({ tick: Math.round(m.tick), order: 4, bytes: meta(0x06, text(m.text)) }));
  const tracks = [chunk(conductor)];
  (song.tracks || []).forEach((tr) => {
    const ch = (tr.channel || 0) & 15;
    const ev = [{ tick: 0, order: 0, bytes: meta(0x03, text(tr.name)) }, { tick: 0, order: 1, bytes: [0xc0 | ch, (tr.program || 0) & 127] }];
    // the same pitch never overlaps itself: a note ends where the next one on that pitch starts (DAWs handle that cleanly)
    const list = (tr.notes || []).map((n) => Object.assign({}, n)).sort((a, b) => a.tick - b.tick);
    const next = {};
    for (let i = list.length - 1; i >= 0; i--) { const n = list[i], k = Math.round(n.midi); if (next[k] !== undefined && n.tick + n.dur > next[k]) n.dur = Math.max(1, next[k] - n.tick); next[k] = n.tick; }
    // guitar bends, releases and vibrato as pitch bends (range set to 2 semitones, the usual default, so every synth agrees)
    if (list.some((n) => n.bends && n.bends.length)) [[101, 0], [100, 0], [6, 2], [38, 0]].forEach(([cc, val], i) => ev.push({ tick: 0, order: 1.5 + i * 0.01, bytes: [0xb0 | ch, cc, val] }));
    const pb = (tick, semis, order) => { const v = Math.max(0, Math.min(16383, Math.round(8192 + (semis / 2) * 8191))); ev.push({ tick: Math.max(0, Math.round(tick)), order, bytes: [0xe0 | ch, v & 127, v >> 7] }); };
    list.forEach((n) => {
      if (n.bends && n.bends.length) { n.bends.forEach((b) => pb(b.tick, b.semis, 2.6)); pb(n.tick + n.dur, 0, 2.1); }
      const m = Math.max(0, Math.min(127, Math.round(n.midi)));
      const on = Math.max(0, Math.round(n.tick)), off = Math.max(on + 1, Math.round(n.tick + n.dur));
      const v = Math.max(1, Math.min(127, Math.round(n.vel || 90)));
      ev.push({ tick: on, order: 3, bytes: [0x90 | ch, m, v] });
      ev.push({ tick: off, order: 2, bytes: [0x80 | ch, m, 64] });   // at the same tick, a note ends before the next begins
    });
    tracks.push(chunk(ev));
  });
  const head = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, (tracks.length >> 8) & 255, tracks.length & 255, (MIDI_PPQ >> 8) & 255, MIDI_PPQ & 255];
  const all = head.concat.apply(head, tracks);
  return Uint8Array.from(all);
}
// chords as they are played (the strumming pattern) or held, a bass line on the roots (or the slash bass), and chord markers
// chords: [{ name, tones, beats, frets, bass, style, at (beat it starts on) }]
function chordParts(chords, bpm, o) {
  o = o || {};
  const bs = 60 / bpm, tk = (sec) => Math.round(sec / bs * MIDI_PPQ);
  const play = [], bass = [], markers = [];
  chords.forEach((c) => {
    const t0 = c.at * MIDI_PPQ;
    markers.push({ tick: t0, text: c.name });
    const slot = { name: c.name, tones: c.tones, beats: c.beats, frets: c.frets, bass: c.bass };
    const plan = slotPlan(slot, o.held ? 'hold' : (c.style || o.style || 'hold'), bs, c.at);
    plan.notes.forEach((n) => {
      const dur = Math.min(n.dur, c.beats * bs - n.t);   // nothing rings past the chord's own beats
      play.push({ tick: t0 + tk(n.t), dur: Math.max(30, tk(dur)), midi: n.midi, vel: Math.round(Math.min(1, (n.vol || 0.18) / 0.22) * 100) });
    });
    if (o.held) {   // held chords end where the next chord begins, so a DAW shows tidy blocks
      play.forEach((n) => { if (n.tick >= t0 && n.tick < t0 + c.beats * MIDI_PPQ) n.dur = Math.max(30, t0 + c.beats * MIDI_PPQ - n.tick - 10); });
    }
    let b = Number.isInteger(c.bass) ? c.bass : c.tones[0].pc;
    let m = 36 + ((b - 0 + 12) % 12); if (m > 43) m -= 12;   // E1\u2013B1 / C2\u2013G2: the low register of a bass guitar
    bass.push({ tick: t0, dur: Math.max(60, c.beats * MIDI_PPQ - 20), midi: m, vel: 96 });
  });
  return { chords: play, bass, markers };
}
// a .zip with files stored as they are (no compression): enough to carry a .mid where only some file types may be saved
function zipStore(files) {
  const crcT = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
  const crc = (d) => { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = crcT[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const u16 = (v) => [v & 255, (v >>> 8) & 255], u32 = (v) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  const enc = (s) => { const e = unescape(encodeURIComponent(s)); const b = []; for (let i = 0; i < e.length; i++) b.push(e.charCodeAt(i)); return b; };
  const parts = [], central = []; let off = 0;
  files.forEach((f) => {
    const name = enc(f.name), data = f.data instanceof Uint8Array ? f.data : Uint8Array.from(f.data), c = crc(data);
    const local = [0x50, 0x4b, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c), u32(data.length), u32(data.length), u16(name.length), u16(0), name);
    parts.push(Uint8Array.from(local), data);
    central.push([0x50, 0x4b, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c), u32(data.length), u32(data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off), name));
    off += local.length + data.length;
  });
  const cd = [].concat.apply([], central);
  const end = [0x50, 0x4b, 5, 6].concat(u16(0), u16(0), u16(files.length), u16(files.length), u32(cd.length), u32(off), u16(0));
  const total = off + cd.length + end.length, out = new Uint8Array(total); let p = 0;
  parts.forEach((x) => { out.set(x, p); p += x.length; });
  out.set(Uint8Array.from(cd), p); p += cd.length; out.set(Uint8Array.from(end), p);
  return out;
}

if (typeof module !== 'undefined') {
  module.exports = { pitchQ, songJob, songChord, songKey, SONG_TYPES, spell, buildPattern, dotsFor, findVoicings, patternsFor, harmonize, relatedChords, chordShapes, ENTRIES, INV, SETS, SHARP_NAMES, FLAT_NAMES, OPEN, fmtLabel, slotMidis, slotPlan, tempoFromTaps, moveItem, cleanProg, PROG_MAX, SPEEDS, chordSearch, pickerChord, QUAL, ARP_ENTRIES, RHYTHMS, rhythmOf, CUSTOM_RHYTHMS, cleanRhythm, regridSteps, regridPicks, stringNote, analyzeHits, classifyHits, estimateStep, hitsToPattern, detectPitch, stringForPitch, stringForHit, COMMON_PROGS, progChords, GUITARS, ksRender, romanBase, nextMoves, fftInPlace, chromaFrame, downTo11k, scoreChroma, hearChord, chordTrack, guessKey, HEAR_TYPES, CHROMA_N, tuneFrom, withBass, analyzeProg, chordFromRoman, chordSym, romanOf, keyScale, scaleMatches, grooveFromHits, GROOVE_MAX_BEATS, HEAR_LOW, HEAR_7, HEAR_9, HEAR_X, HEAR_SLASH, tunerPitch, tunerRead, TUNINGS, chordQuality, chordScales, progressionScales, chordTransition, notesFromPitch, scalePcsOf, toneRole, mapEntry, chordAtLevel, chordFamily, midiFile, chordParts, zipStore, MIDI_PPQ };
}
