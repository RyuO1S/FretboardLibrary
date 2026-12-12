(function () {
  const $ = (id) => document.getElementById(id);
  const qsa = (el, sel) => (el && el.querySelectorAll ? Array.prototype.slice.call(el.querySelectorAll(sel)) : []);

  /* ---------- shared-password gate (browser-only convenience, not real security) ---------- */
  const gate = $('siteGate');
  const gateForm = $('gateForm');
  const gatePassword = $('gatePassword');
  const gateError = $('gateError');
  if (gate && gateForm && gatePassword) {
    let unlocked = false;
    try { unlocked = sessionStorage.getItem('fretboard-site-gate') === 'unlocked'; } catch (e) {}
    if (unlocked) gate.hidden = true;
    else { gate.hidden = false; setTimeout(() => gatePassword.focus(), 50); }
    gateForm.onsubmit = (e) => {
      e.preventDefault();
      if (gatePassword.value === 'SR567432') {
        try { sessionStorage.setItem('fretboard-site-gate', 'unlocked'); } catch (e) {}
        gate.hidden = true;
        gateError.textContent = '';
      } else {
        gateError.textContent = 'Incorrect password.';
        gatePassword.select();
      }
    };
  }

  // the address the page was opened with (before the tabs rewrite it)
  let HASH0 = '';
  try { HASH0 = (location.hash || '').slice(1); } catch (e) {}
  // a link from an account email: ?token_hash=…&type=… (works in any browser), ?code=… (only in the browser that asked), or an error
  const AUTHLINK = { th: '', type: '', code: false, err: '', errCode: '', tokens: false, done: false };
  const mayWriteHash = () => !AUTHLINK.tokens || AUTHLINK.done;
  try {
    const qs = new URLSearchParams(location.search || ''), hs = new URLSearchParams(HASH0.indexOf('=') > 0 ? HASH0 : '');
    AUTHLINK.th = qs.get('token_hash') || ''; AUTHLINK.type = qs.get('type') || '';
    AUTHLINK.code = !!qs.get('code');
    AUTHLINK.err = qs.get('error_description') || hs.get('error_description') || '';
    AUTHLINK.errCode = qs.get('error_code') || hs.get('error_code') || '';
    AUTHLINK.tokens = !!hs.get('access_token');
    if (AUTHLINK.err || hs.get('error') || AUTHLINK.tokens) HASH0 = '';   // a sign-in or an error in the address is not a page of the site
  } catch (e) {}

  /* ---------- theme: dark by default; the button switches to light (and back) and remembers the choice ---------- */
  const root = document.documentElement;
  try {
    const savedTheme = localStorage.getItem('fretboard-theme');
    if ((savedTheme === 'dark' || savedTheme === 'light') && root) root.setAttribute('data-theme', savedTheme);
  } catch (e) {}
  function isDark() {
    const t = root && root.getAttribute ? root.getAttribute('data-theme') : null;
    if (t === 'dark') return true;
    if (t === 'light') return false;
    return true;   // dark unless light was chosen
  }
  // Drawn pictograms in the current text colour (black in light theme, white in dark theme), no emoji
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="currentColor"/></svg>';
  const PLAY_HTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg> Play';
  const STOP_HTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg> Stop';
  // small line icons in the current text colour
  const ln = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON = {
    plus: ln('M12 5v14M5 12h14'),
    minus: ln('M5 12h14'),
    edit: ln('M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4'),
    mic: ln('M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3'),
    upload: ln('M12 16V4M7 9l5-5 5 5M5 20h14'),
    playf: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    stopf: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
    x: ln('M6 6l12 12M18 6L6 18'),
    prev: ln('M15 5l-7 7 7 7'),
    next: ln('M9 5l7 7-7 7'),
    earlier: ln('M19 12H5M11 6l-6 6 6 6'),
    later: ln('M5 12h14M13 6l6 6-6 6'),
    copy: ln('M9 9h10v10H9zM5 15V5h10'),
    speaker: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 9c1.4 1.6 1.4 4.4 0 6M18.6 6.4c3 3.3 3 7.9 0 11.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  };
  function paintThemeBtn() {
    const b = $('themeBtn');
    if (!b) return;
    const d = isDark();
    b.innerHTML = d ? SUN : MOON;
    b.setAttribute('aria-label', d ? 'Switch to light theme' : 'Switch to dark theme');
    b.setAttribute('title', d ? 'Switch to light theme' : 'Switch to dark theme');
  }
  function setTheme(t) {
    if (root && root.setAttribute) root.setAttribute('data-theme', t);
    try { localStorage.setItem('fretboard-theme', t); } catch (e) {}
    paintThemeBtn();
  }

  /* ---------- pixel effects: squares burst out of whatever you press ---------- */
  const fxCanvas = document.getElementById('fx');
  const fxCtx = fxCanvas && fxCanvas.getContext ? fxCanvas.getContext('2d') : null;
  const fxParts = [];
  let fxRaf = 0, fxLast = 0;
  const calmMotion = () => {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  };
  function fxSize() {
    if (!fxCtx) return;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.round(window.innerWidth * d);
    fxCanvas.height = Math.round(window.innerHeight * d);
    fxCtx.setTransform(d, 0, 0, d, 0, 0);
  }
  function fxTick(t) {
    const dt = Math.min(0.05, (t - fxLast) / 1000) || 0.016;
    fxLast = t;
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = fxParts.length - 1; i >= 0; i--) {
      const p = fxParts[i];
      p.wait -= dt;
      if (p.wait > 0) continue; // they trickle out one after another instead of all at once
      p.age += dt;
      if (p.age >= p.life) { fxParts.splice(i, 1); continue; }
      const k = p.age / p.life;
      if (p.radial) {
        // soft round spark: shoots out from the touch point and eases to a stop as it fades
        const e = 1 - Math.pow(1 - k, 3);
        const x = p.ox + p.dx * p.dist * e, y = p.oy + p.dy * p.dist * e;
        const a = Math.min(1, k / 0.08) * Math.pow(1 - k, 1.6);
        fxCtx.fillStyle = p.c;
        if (p.shape === 'star') {
          // a four-point star that twinkles and turns as it flies
          const tw = 0.75 + 0.25 * Math.sin(p.age * 30 + p.ph);
          const R = p.r * 2.4 * (1 - 0.4 * k) * tw, rr = R * 0.28, rot = p.ph + k * 2.2;
          fxCtx.globalAlpha = a;
          fxCtx.beginPath();
          for (let j = 0; j < 8; j++) {
            const ang = rot + (j * Math.PI) / 4, rad = j % 2 ? rr : R;
            const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
            if (j) fxCtx.lineTo(px, py); else fxCtx.moveTo(px, py);
          }
          fxCtx.closePath();
          fxCtx.fill();
        } else {
          // crisp pixels snapped to their own grid, like an old game
          const s = p.s, gx = Math.round(x / s) * s, gy = Math.round(y / s) * s;
          fxCtx.globalAlpha = a;
          if (p.shape === 'plus') { fxCtx.fillRect(gx - s, gy, s * 3, s); fxCtx.fillRect(gx, gy - s, s, s * 3); }
          else fxCtx.fillRect(gx, gy, s, s);
          // a fading pixel trail behind it
          fxCtx.globalAlpha = a * 0.35;
          const t2 = e * 0.8;
          fxCtx.fillRect(Math.round((p.ox + p.dx * p.dist * t2) / s) * s, Math.round((p.oy + p.dy * p.dist * t2) / s) * s, s, s);
        }
        continue;
      }
      p.vx *= 1 - Math.min(1, 1.2 * dt);
      p.vy *= 1 - Math.min(1, 0.8 * dt);
      p.x0 += p.vx * dt;
      p.y += p.vy * dt;
      const x = p.x0 + Math.sin(p.age * p.fr + p.ph) * p.sw; // gentle sway while rising
      // fade in quickly, float, fade out slowly, with a soft twinkle
      const a = Math.min(1, k / 0.14) * (1 - Math.pow(k, 1.5)) * (0.65 + 0.35 * Math.sin(p.age * 8 + p.ph));
      fxCtx.globalAlpha = Math.max(0, a * 0.9);
      fxCtx.fillStyle = p.c;
      // snapped to a grid the size of the pixel, so it still reads as pixel art
      const s = p.s, gx = Math.round(x / s) * s, gy = Math.round(p.y / s) * s;
      if (p.plus) { fxCtx.fillRect(gx - s, gy, s * 3, s); fxCtx.fillRect(gx, gy - s, s, s * 3); }
      else fxCtx.fillRect(gx, gy, s, s);
    }
    fxCtx.globalAlpha = 1;
    if (fxParts.length) fxRaf = requestAnimationFrame(fxTick);
    else { fxRaf = 0; fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
  }
  // Button effects: 'subtle' (a clean ripple, the default), 'pixel' (floating pixel sparkles) or 'off'
  let FX = 'subtle';
  try { const f = localStorage.getItem('fretboard-fx'); if (f === 'subtle' || f === 'pixel' || f === 'off') FX = f; } catch (e) {}
  // Subtle mode: a neat ring of sparks from the touch point out past the button's edge
  function fxRadial(el, e) {
    if (!fxCtx || !window.requestAnimationFrame || calmMotion() || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    const ox = e && e.clientX ? e.clientX : r.left + r.width / 2, oy = e && e.clientY ? e.clientY : r.top + r.height / 2;
    const cs = getComputedStyle(document.documentElement);
    const cols = ['--accent', '--root-dot', '--lit-glow', '--dot'].map((n) => cs.getPropertyValue(n).trim() || '#0e7490');
    const n = Math.max(8, Math.min(14, Math.round((r.width + r.height) / 14)));
    const start = Math.random() * Math.PI * 2;
    for (let i = 0; i < n && fxParts.length < 220; i++) {
      const ang = start + (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const dx = Math.cos(ang), dy = Math.sin(ang);
      // distance from the touch point to the button edge in this direction, then a little beyond
      const tx = dx > 0 ? (r.right - ox) / dx : dx < 0 ? (r.left - ox) / dx : Infinity;
      const ty = dy > 0 ? (r.bottom - oy) / dy : dy < 0 ? (r.top - oy) / dy : Infinity;
      const edge = Math.min(tx, ty);
      const roll = Math.random();
      const shape = roll < 0.22 ? 'star' : roll < 0.45 ? 'plus' : 'px';
      fxParts.push({ radial: true, shape, ox, oy, dx, dy, dist: edge + 14 + Math.random() * 18, r: 1.6 + Math.random() * 1.2, s: shape === 'plus' ? 2 : Math.random() < 0.5 ? 3 : 4,
        ph: Math.random() * 6.28, c: shape === 'star' ? cols[1 + (i % 2)] : cols[i % cols.length], age: 0, wait: Math.random() * 0.04, life: 0.55 + Math.random() * 0.25 });
    }
    if (!fxRaf) { fxLast = performance.now(); fxRaf = requestAnimationFrame(fxTick); }
  }
  function fxBurst(x, y, o) {
    if (FX !== 'pixel') return;
    if (!fxCtx || !window.requestAnimationFrame || calmMotion()) return;
    o = o || {};
    const cs = getComputedStyle(document.documentElement);
    const cols = (o.colors || ['--root-dot', '--dot', '--lit-glow']).map((n) => cs.getPropertyValue(n).trim() || '#888');
    const n = o.n || 10;
    const spread = o.spread == null ? 14 : o.spread;
    const trickle = o.trickle == null ? 0.35 : o.trickle;
    for (let i = 0; i < n && fxParts.length < 160; i++) {
      const plus = Math.random() < 0.22; // a few little plus-shaped sparkles
      fxParts.push({
        x0: x + (Math.random() - 0.5) * spread * 2,
        y: y + (Math.random() - 0.5) * spread,
        vx: (Math.random() - 0.5) * 22,
        vy: -(18 + Math.random() * 34),
        sw: 4 + Math.random() * 9,
        fr: 2 + Math.random() * 2.5,
        ph: Math.random() * 6.28,
        wait: Math.random() * trickle,
        age: 0,
        life: 1.1 + Math.random() * 0.9,
        s: plus ? 2 : [3, 3, 4][(Math.random() * 3) | 0],
        plus,
        c: cols[(Math.random() * cols.length) | 0],
      });
    }
    if (!fxRaf) { fxLast = performance.now(); fxRaf = requestAnimationFrame(fxTick); }
  }
  function sparks(el) {
    if (!el || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect();
    fxBurst(r.left + r.width / 2, r.top + r.height / 2, { n: 5, spread: 5, trickle: 0.5, colors: ['--lit-glow', '--dot', '--root-dot'] });
  }
  // Pixels rise from the outline of the pressed button, like a glow lifting off it
  function edgePoints(el) {
    const r = el.getBoundingClientRect();
    const w = r.width, h = r.height, per = 2 * (w + h);
    const n = Math.max(10, Math.min(26, Math.round(per / 16)));
    const out = [];
    for (let i = 0; i < n; i++) {
      let d = Math.random() * per, x, y, nx = 0, ny = 0;
      if (d < w) { x = r.left + d; y = r.top; ny = -1; }
      else if ((d -= w) < h) { x = r.right; y = r.top + d; nx = 1; }
      else if ((d -= h) < w) { x = r.right - d; y = r.bottom; ny = 1; }
      else { d -= w; x = r.left; y = r.bottom - d; nx = -1; }
      out.push({ x: x + nx * 2, y: y + ny * 2, nx, ny });
    }
    return out;
  }
  function pathPoints(el) {
    const path = el.querySelector ? el.querySelector('path.cseg') : null;
    if (!path || !path.getTotalLength || !path.getScreenCTM) return edgePoints(el);
    const len = path.getTotalLength();
    const m = path.getScreenCTM();
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const out = [];
    for (let i = 0; i < 18; i++) {
      const pt = path.getPointAtLength(Math.random() * len);
      const x = m.a * pt.x + m.c * pt.y + m.e, y = m.b * pt.x + m.d * pt.y + m.f;
      const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
      out.push({ x: x + (dx / l) * 2, y: y + (dy / l) * 2, nx: dx / l, ny: dy / l });
    }
    return out;
  }
  function fxEmit(points, o) {
    if (FX !== 'pixel') return;
    if (!fxCtx || !window.requestAnimationFrame || calmMotion() || !points.length) return;
    o = o || {};
    const cs = getComputedStyle(document.documentElement);
    const cols = (o.colors || ['--root-dot', '--dot', '--lit-glow']).map((n) => cs.getPropertyValue(n).trim() || '#888');
    points.forEach((p) => {
      if (fxParts.length >= 220) return;
      const plus = Math.random() < 0.2;
      const out = 12 + Math.random() * 22;
      fxParts.push({
        x0: p.x, y: p.y,
        vx: p.nx * out + (Math.random() - 0.5) * 10,
        vy: p.ny * out - (10 + Math.random() * 26),
        sw: 3 + Math.random() * 7, fr: 2 + Math.random() * 2.5, ph: Math.random() * 6.28,
        wait: Math.random() * 0.4, age: 0, life: 1.0 + Math.random() * 0.9,
        s: plus ? 2 : [3, 3, 4][(Math.random() * 3) | 0], plus,
        c: cols[(Math.random() * cols.length) | 0],
      });
    });
    if (!fxRaf) { fxLast = performance.now(); fxRaf = requestAnimationFrame(fxTick); }
  }
  // After the page redraws, the pressed button is a new element: find it again and play the press animation on it
  const PRESS_ATTRS = ['data-circ', 'data-h', 'data-nh', 'data-nxview', 'data-gokey', 'data-sc', 'data-rk', 'data-shape', 'data-addshape', 'data-add', 'data-pq', 'data-cs', 'data-ls', 'data-lsalt', 'data-le', 'data-lefret', 'data-leopen', 'data-leq', 'data-sl', 'data-sl-show', 'data-sl-hear', 'data-ana', 'data-ana-add', 'data-ana-scale', 'data-cpg', 'data-trace', 'data-imtool', 'data-imlesson', 'data-imex', 'data-imload', 'data-imdel', 'data-fbkey', 'data-sl-mine', 'data-mine', 'data-tus', 'data-tulock', 'data-pk', 'data-lseg', 'data-lscap', 'data-lscapdel', 'data-lsegdel', 'data-libload', 'data-libdel', 'data-acct', 'data-c', 'data-k', 'data-kxk', 'data-id'];
  function pressSelector(el) {
    if (!el.getAttribute) return '';
    if (el.id) return '#' + el.id;
    if (el.getAttribute('data-seg') !== null) return '[data-seg="' + el.getAttribute('data-seg') + '"][data-v="' + el.getAttribute('data-v') + '"]';
    if (el.getAttribute('data-act') !== null) return '[data-act="' + el.getAttribute('data-act') + '"][data-i="' + el.getAttribute('data-i') + '"]';
    // the chord picker and the chord shape panel use the same attributes, so tell them apart
    const src = el.getAttribute('data-src');
    for (let i = 0; i < PRESS_ATTRS.length; i++) {
      const v = el.getAttribute(PRESS_ATTRS[i]);
      if (v !== null) return '[' + PRESS_ATTRS[i] + '="' + v + '"]' + (src ? '[data-src="' + src + '"]' : '');
    }
    return '';
  }
  function pressAnim(sel) {
    if (!sel || calmMotion() || FX === 'off') return;
    const n = document.querySelector(sel);
    if (!n || !n.classList) return;
    n.classList.remove('pressfx');
    void n.getBoundingClientRect(); // restart the animation if it is already running
    n.classList.add('pressfx');
    setTimeout(() => n.classList.remove('pressfx'), 450);
  }
  // a soft light that spreads from where the button was pressed, clipped to the button's shape
  function ripple(el, e) {
    if (calmMotion() || !el.getBoundingClientRect || !document.createElement) return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const cs = getComputedStyle(el);
    const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(cs.backgroundColor || '');
    const solid = m && (m[4] === undefined || +m[4] > 0.5);
    const lum = solid ? (0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3]) / 255 : 1;
    const color = solid && lum < 0.55 ? 'rgba(255,255,255,0.38)' : (getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#0e7490');
    const box = document.createElement('span');
    box.className = 'ripplebox';
    box.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${cs.borderRadius};`;
    const x = e && e.clientX ? e.clientX - r.left : r.width / 2, y = e && e.clientY ? e.clientY - r.top : r.height / 2;
    const size = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) * 2;
    const dot = document.createElement('i');
    dot.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;background:${color};`;
    if (!solid || lum >= 0.55) dot.style.opacity = '0.22';
    box.appendChild(dot);
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 650);
  }
  fxSize();
  if (window.addEventListener) window.addEventListener('resize', fxSize);
  // runs first (capture), before the page re-draws the element that was pressed
  document.addEventListener('click', (e) => {
    const t = e.target;
    const el = t && t.closest ? t.closest('button, [data-circ]') : null;
    if (!el) return;
    const sel = pressSelector(el);
    const circ = el.getAttribute && el.getAttribute('data-circ') !== null;
    if (FX === 'pixel') {
      if (el.id === 'themeBtn') setTimeout(() => fxEmit(edgePoints(el), { colors: ['--icon'] }), 40);
      else fxEmit(circ ? pathPoints(el) : edgePoints(el));
    } else if (FX === 'subtle') { if (!circ) ripple(el, e); fxRadial(el, e); }
    setTimeout(() => pressAnim(sel), 0);
  }, true);
  const S = { key: 0, flats: true, id: ENTRIES[0].id, labels: 'note', from: 0, to: MAX_FRET, ghost: false, set: 0, inv: 0, pos: 'all', pat: 'all', zoom: true, chord: 'none', chordType: 'triad', chordOnly: false, cx: null, hk: 0, hm: 'major', q: '', nxView: 'chords', cmpOn: false, cmpJoin: false, cmpId: '', cmpKey: 'same', autoBars: 2, autoOrder: 'bounce', autoClick: true };
  try {
    const sv = JSON.parse(localStorage.getItem('fretboard-theory') || 'null');
    // a chord picked in the Key explorer is a passing choice: it is not brought back on the next visit
    if (sv && ENTRIES.some((e) => e.id === sv.id)) Object.assign(S, sv, { q: '', cx: null, cmpOn: false, cmpJoin: false });   // compare starts closed on every visit, and opens on two necks
  } catch (e) {}
  const save = () => {
    try { localStorage.setItem('fretboard-theory', JSON.stringify(S)); } catch (e) {}
  };

  /* ---------- geometry ---------- */
  const VBW = 1400, nutX = 70, endX = 1376, top = 38, gap = 34, VBH = top + 5 * gap + 64;
  const SCALE = (endX - nutX) / (1 - Math.pow(2, -MAX_FRET / 12));
  const fx = (n) => nutX + SCALE * (1 - Math.pow(2, -n / 12));
  const mid = (n) => (fx(n - 1) + fx(n)) / 2;
  const sy = (s) => top + (5 - s) * gap;
  const dotX = (f) => (f === 0 ? nutX - 28 : mid(f));
  const R = 13;
  const STRING_W = [3.2, 2.7, 2.2, 1.8, 1.4, 1.1];

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // the neck, drawn like a real one: rosewood with grain and binding, metal fret wire, a bone nut, pearl inlays,
  // wound bronze bass strings and plain steel trebles, each string casting a shadow (the same look as the welcome page)
  let BOARD_BASE = '';
  function boardBase() {
    if (BOARD_BASE) return BOARD_BASE;
    const y0 = top - 16, H = 5 * gap + 32, y1 = y0 + H;
    let g = `<rect x="${nutX}" y="${y0}" width="${endX - nutX}" height="${H}" rx="3" fill="url(#fbWood)"/>`;
    let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let k = 0; k < 34; k++) {
      const y = y0 + 4 + rnd() * (H - 8), amp = 0.6 + rnd() * 1.6, len = 200 + rnd() * 480, x = nutX + rnd() * (endX - nutX - len);
      g += `<path class="fbq-grain" d="M${x.toFixed(1)} ${y.toFixed(1)} q${(len / 4).toFixed(1)} ${(-amp).toFixed(1)} ${(len / 2).toFixed(1)} 0 t${(len / 2).toFixed(1)} 0" fill="none" stroke="${rnd() > 0.5 ? '#000' : '#6b4a35'}" stroke-opacity="${(0.1 + rnd() * 0.12).toFixed(2)}" stroke-width="${(0.6 + rnd() * 1.4).toFixed(1)}"/>`;
    }
    g += `<rect class="fbq-bind" x="${nutX}" y="${y0}" width="${endX - nutX}" height="2.5" fill="#e8dfc6"/><rect class="fbq-bind" x="${nutX}" y="${y1 - 2.5}" width="${endX - nutX}" height="2.5" fill="#e8dfc6"/>`;
    const inlay = (x, y) => `<circle class="fbq-inlay" cx="${x.toFixed(1)}" cy="${y}" r="7" fill="url(#fbPearl)"/>`;
    for (const n of [3, 5, 7, 9, 15, 17, 19, 21]) g += inlay(mid(n), top + 2.5 * gap);
    g += inlay(mid(12), top + 1.5 * gap) + inlay(mid(12), top + 3.5 * gap);
    for (let n = 1; n <= MAX_FRET; n++) {
      const x = fx(n);
      g += `<rect class="fbq-fsh" x="${(x + 1).toFixed(1)}" y="${y0}" width="2.2" height="${H}" fill="#000"/><rect class="fbq-fret" x="${(x - 1.6).toFixed(1)}" y="${y0 - 1}" width="3.2" height="${H + 2}" rx="1.3" fill="url(#fbFret)"/>`;
    }
    g += `<rect class="fbq-nut" x="${nutX - 7}" y="${y0 - 2}" width="7" height="${H + 4}" rx="1.5" fill="url(#fbNut)"/>`;
    for (let s = 0; s < 6; s++) {
      const y = sy(s), w = STRING_W[s];
      g += `<line class="fbq-ssh" x1="${nutX}" x2="${endX}" y1="${(y + 2.6).toFixed(1)}" y2="${(y + 2.6).toFixed(1)}" stroke="#000" stroke-width="${(w + 1.4).toFixed(1)}"/>`;
      if (s < 3) g += `<line class="fbq-str" x1="${nutX - 7}" x2="${endX}" y1="${y}" y2="${y}" stroke="url(#fbWind)" stroke-width="${w}" stroke-linecap="round"/>`;
      else g += `<line class="fbq-str" x1="${nutX - 7}" x2="${endX}" y1="${y}" y2="${y}" stroke="#cfd4d9" stroke-width="${w}" stroke-linecap="round"/><line class="fbq-shine" x1="${nutX - 7}" x2="${endX}" y1="${(y - w * 0.25).toFixed(2)}" y2="${(y - w * 0.25).toFixed(2)}" stroke="#ffffff" stroke-width="${(w * 0.35).toFixed(2)}"/>`;
      g += `<text x="14" y="${y + 4}" text-anchor="middle" font-size="11" fill="var(--muted)">${STRING_NAMES[s]}</text>`;
    }
    for (let n = 1; n <= MAX_FRET; n++) {
      const bold = [3, 5, 7, 9, 12, 15, 17, 19, 21].includes(n);
      g += `<text x="${mid(n).toFixed(1)}" y="${top + 5 * gap + 38}" text-anchor="middle" font-size="12" font-weight="${bold ? 600 : 400}" fill="var(--muted)">${n}</text>`;
    }
    BOARD_BASE = g;
    return g;
  }
  function boardSvg(dots, ghostDots) {
    let g = boardBase();
    for (const d of ghostDots) {
      g += `<circle cx="${dotX(d.f).toFixed(1)}" cy="${sy(d.s)}" r="3.5" fill="var(--ghost)"/>`;
    }
    for (const d of dots.slice().sort((a, b) => (b.dim ? 1 : 0) - (a.dim ? 1 : 0))) {
      const root = d.chordRoot !== undefined ? d.chordRoot : d.note.label === '1';
      const dim = !!d.dim;
      const text = S.labels === 'note' ? d.note.name : S.labels === 'interval' ? fmtLabel(d.note.label) : '';
      const fs = text.length >= 3 ? 9 : text.length === 2 ? 11 : 12.5;
      g += `<g class="dot" data-midi="${midiFor(d.s, d.f)}" data-pc="${d.note.pc}" data-s="${d.s}" data-f="${d.f}">`;
      const cx = dotX(d.f).toFixed(1), cy = sy(d.s);
      if (d.cmp === 'b') {
        // only in the second scale: a ring (amber when it is that scale's home note)
        g += `<circle cx="${cx}" cy="${cy}" r="${R - 1.5}" fill="var(--board)" stroke="${d.bRoot ? 'var(--root-dot)' : 'var(--cmp-b)'}" stroke-width="3"/>`;
        if (text) g += `<text x="${cx}" y="${cy + fs * 0.35}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${d.bRoot ? 'var(--root-dot)' : 'var(--cmp-b)'}" pointer-events="none">${esc(text)}</text>`;
        g += `</g>`;
        continue;
      }
      const fill = root ? 'var(--root-dot)' : d.cmp === 'a' ? 'var(--cmp-a)' : d.cmp === 'b2' ? 'var(--cmp-b)' : 'var(--dot)';
      g += `<circle cx="${cx}" cy="${cy}" r="${dim ? 9 : R}" fill="${fill}" opacity="${dim ? 0.3 : 1}" stroke="var(--board)" stroke-width="2"/>`;
      // the second scale's home note, when the first scale has it too: an amber ring around the dot
      if (d.bRoot && !root) g += `<circle cx="${cx}" cy="${cy}" r="${R + 3}" fill="none" stroke="var(--root-dot)" stroke-width="2.5"/>`;
      if (text) {
        g += `<text x="${cx}" y="${cy + fs * 0.35}" text-anchor="middle" font-size="${dim ? Math.min(fs, 9) : fs}" font-weight="600" fill="${dim ? 'var(--string)' : root ? 'var(--root-fg)' : d.cmp === 'a' ? 'var(--cmp-a-fg)' : d.cmp === 'b2' ? 'var(--cmp-a-fg)' : 'var(--dot-fg)'}" pointer-events="none">${esc(text)}</text>`;
      }
      g += `</g>`;
    }
    return g;
  }

  /* ---------- audio ---------- */
  let ac = null, bus = null;
  // play through the iPhone's Silent switch (Safari 17+); older phones need the switch off
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  function audio() {
    if (!ac || ac.state === 'closed') {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ac = new C({ latencyHint: 'interactive' }); } catch (e) { ac = new C(); }
      bus = null;
      if (ac.addEventListener) ac.addEventListener('statechange', soundStatus);
    }
    // 'suspended' before the first tap, 'interrupted' on iPhone after a call or switching apps
    if (ac.state !== 'running' && ac.resume) {
      try { const p = ac.resume(); if (p && p.then) p.then(soundStatus, soundStatus); } catch (e) {}
    }
    return ac;
  }
  // Unlock sound on the very first touch or key press anywhere, with a silent blip (needed by iPhone Safari)
  let unlocked = false;
  // On iPhones the Silent switch mutes web audio. A looping silent <audio> element moves the page to
  // "media playback", which plays through the switch, the same way a video does.
  const SILENT_WAV = 'data:audio/wav;base64,UklGRvQHAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YdAHAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
  let keepAlive = null;
  function mediaSession() {
    try {
      if (!keepAlive) {
        keepAlive = document.createElement('audio');
        keepAlive.src = SILENT_WAV;
        keepAlive.loop = true;
        keepAlive.setAttribute('playsinline', '');
        keepAlive.preload = 'auto';
      }
      if (keepAlive.paused) { const p = keepAlive.play(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) {}
  }
  function unlockSound() {
    mediaSession();
    const c = audio();
    if (!c) return;
    if (!unlocked) warmUp();
    if (!unlocked) {
      try {
        const b = c.createBuffer(1, 1, 22050);
        const s = c.createBufferSource();
        s.buffer = b;
        s.connect(c.destination);
        s.start(0);
        unlocked = true;
      } catch (e) {}
    }
    setTimeout(soundStatus, 400);
  }
  ['pointerdown', 'touchend', 'keydown'].forEach((ev) => document.addEventListener(ev, unlockSound, true));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && unlocked) setTimeout(soundStatus, 300);
    // hidden tab: release the microphone (an open microphone can make some computers turn other sound down or switch headphones to call quality)
    if (document.hidden) { try { if (typeof LS !== 'undefined' && LS.live) lsStop(); if (typeof SL !== 'undefined' && SL.live) slStop(); if (typeof GTR !== 'undefined' && GTR.on) gtrStop(false); } catch (e) {} }
  });
  // a small bar that says when the browser is holding the sound back, with a button to turn it on
  function soundStatus() {
    const bar = $('soundBar');
    if (!bar) return;
    const off = !!(ac && ac.state !== 'running' && unlocked);
    bar.hidden = !off;
  }
  // one shared output with a gentle compressor, so a six-string chord or a busy strum does not clip
  function busNode(c) {
    if (!bus) {
      bus = c.createGain();
      bus.gain.value = 0.9;
      if (c.createDynamicsCompressor) {
        const comp = c.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 18;
        comp.ratio.value = 5;
        comp.attack.value = 0.004;
        comp.release.value = 0.25;
        bus.connect(comp);
        comp.connect(c.destination);
      } else bus.connect(c.destination);
    }
    return bus;
  }
  // when = audio-clock time. o.sustain keeps the chord ringing longer (used by the progression player).
  /* ---------- guitar sounds: modelled strings through a body or amp for each guitar ---------- */
  // recorded guitars (Musyng Kite soundfont), one packed file per guitar next to the page
  const SAMPLED = { steel: 'Acoustic (steel)', nylon: 'Classical (nylon)', clean: 'Electric clean', jazz: 'Electric jazz', overdrive: 'Electric overdrive', distortion: 'Electric distortion' };
  const SAMPLE_GAIN = { steel: 1, nylon: 1.4, clean: 1.3, jazz: 0.85, overdrive: 0.45, distortion: 0.75, muted: 1.2 };
  const MODEL_FOR = { steel: 'steel', nylon: 'nylon', clean: 'clean', jazz: 'jazz', overdrive: 'crunch', distortion: 'crunch', muted: 'clean' };
  const INSTS = Object.keys(SAMPLED).concat(['synth']);
  let INST = 'steel';
  try { const v = localStorage.getItem('fretboard-inst'); if (INSTS.indexOf(v) >= 0) INST = v; } catch (e) {}
  const noteCache = new Map();
  function noteBuffer(c, inst, midi) {
    const key = inst + ':' + midi + ':' + c.sampleRate;
    let b = noteCache.get(key);
    if (b) { noteCache.delete(key); noteCache.set(key, b); return b; }
    const data = ksRender(c.sampleRate, 440 * Math.pow(2, (midi - 69) / 12), GUITARS[inst], midi * 7 + 3);
    b = c.createBuffer(1, data.length, c.sampleRate);
    b.getChannelData(0).set(data);
    noteCache.set(key, b);
    if (noteCache.size > 120) noteCache.delete(noteCache.keys().next().value);
    return b;
  }
  // the sound of the guitar's body (acoustic) or amp (electric), one chain per output
  const chains = new WeakMap();
  function bodyChain(c, inst, dest) {
    let byInst = chains.get(dest);
    if (!byInst) { byInst = {}; chains.set(dest, byInst); }
    if (byInst[inst]) return byInst[inst];
    const nodes = [];
    const bq = (type, f, gain, q) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; if (gain !== undefined) n.gain.value = gain; if (q) n.Q.value = q; nodes.push(n); };
    const gn = (v) => { const n = c.createGain(); n.gain.value = v; nodes.push(n); };
    if (inst === 'steel') { bq('highpass', 70); bq('peaking', 110, 5, 1.2); bq('peaking', 230, 3, 1.4); bq('peaking', 3000, 2.5, 0.9); bq('highshelf', 8000, 2); gn(0.9); }
    else if (inst === 'nylon') { bq('highpass', 70); bq('peaking', 100, 5, 1.1); bq('peaking', 250, 2, 1.3); bq('lowpass', 5200); gn(1); }
    else if (inst === 'clean') { bq('highpass', 85); bq('peaking', 1800, 3, 0.7); bq('lowpass', 7000); gn(0.9); }
    else if (inst === 'jazz') { bq('highpass', 80); bq('peaking', 250, 3, 0.8); bq('lowpass', 2800); gn(1.1); }
    else {
      bq('highpass', 90); gn(5);
      const ws = c.createWaveShaper();
      const curve = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) { const x = (i / 1023) * 2 - 1; curve[i] = Math.tanh(3 * x) / Math.tanh(3); }
      ws.curve = curve;
      ws.oversample = '2x';
      nodes.push(ws);
      bq('peaking', 800, -3, 0.8); bq('lowpass', 4200); gn(0.3);
    }
    for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
    nodes[nodes.length - 1].connect(dest);
    byInst[inst] = nodes[0];
    return nodes[0];
  }
  const PACKS = {};
  function loadPack(inst) {
    if (!SAMPLED[inst] && inst !== 'muted') return null;
    if (PACKS[inst]) return PACKS[inst];
    const pk = (PACKS[inst] = { state: 'loading', index: null, data: null, decoded: new Map(), onset: new Map(), pending: new Set() });
    if (typeof fetch === 'undefined') { pk.state = 'error'; return pk; }
    // snd/<guitar>.json says where each note sits inside snd/<guitar>.mp3 (the notes' MP3s one after another)
    const get = (ext, kind) => fetch('snd/' + inst + ext).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r[kind](); });
    Promise.all([get('.json', 'json'), get('.mp3', 'arrayBuffer')]).then(([idx, ab]) => {
      pk.index = idx.notes;
      pk.data = ab;
      pk.base = id3Size(ab);   // a copied file can gain an ID3 tag at the front; the note offsets count from after it
      pk.state = 'ready';
      syncInstStatus();
      decodeAll(inst);
    }).catch(() => { pk.state = 'error'; syncInstStatus(); });
    syncInstStatus();
    return pk;
  }
  function id3Size(ab) {
    try {
      const b = new Uint8Array(ab, 0, Math.min(10, ab.byteLength));
      if (b.length < 10 || b[0] !== 0x49 || b[1] !== 0x44 || b[2] !== 0x33) return 0;   // "ID3"
      const size = ((b[6] & 0x7f) << 21) | ((b[7] & 0x7f) << 14) | ((b[8] & 0x7f) << 7) | (b[9] & 0x7f);
      return 10 + size + (b[5] & 0x10 ? 10 : 0);
    } catch (e) { return 0; }
  }
  function decodeNote(inst, midi) {
    const pk = PACKS[inst], c = ac;
    if (!pk || pk.state !== 'ready' || !c) return Promise.resolve(null);
    const m = String(midi);
    if (pk.decoded.has(m)) return Promise.resolve(pk.decoded.get(m));
    const ent = pk.index[m];
    if (!ent || pk.pending.has(m)) return Promise.resolve(null);
    pk.pending.add(m);
    const slice = pk.data.slice(pk.base + ent[0], pk.base + ent[0] + ent[1]);
    return new Promise((res) => {
      const done = (b) => { pk.pending.delete(m); if (b) { pk.onset.set(m, onsetOf(b)); pk.decoded.set(m, b); } res(b || null); };
      try { const p = c.decodeAudioData(slice, done, () => done(null)); if (p && p.then) p.then(done, () => done(null)); } catch (e) { done(null); }
    });
  }
  // the recorded notes start with up to ~0.2 s of silence (MP3 padding and the recording's lead-in): find where the pluck really starts, so playback can skip straight to it
  function onsetOf(b) {
    try {
      const d = b.getChannelData(0), sr = b.sampleRate, n = Math.min(d.length, Math.floor(sr * 0.6));
      let mx = 0;
      for (let i = 0; i < n; i++) { const a = Math.abs(d[i]); if (a > mx) mx = a; }
      if (!mx) return 0;
      let i = 0;
      while (i < n && Math.abs(d[i]) < mx * 0.08) i++;
      return Math.max(0, i / sr - 0.003);
    } catch (e) { return 0; }
  }
  // decode every note of a guitar in the background, a few at a time, low strings first
  function decodeAll(inst) {
    const list = [];
    for (let m = 40; m <= 88; m++) list.push(m);
    const next = () => { const batch = list.splice(0, 4); if (!batch.length) { syncInstStatus(); return; } Promise.all(batch.map((m) => decodeNote(inst, m))).then(() => setTimeout(next, 10)); };
    next();
  }
  function syncInstStatus() {
    const lab = document.querySelector && document.querySelector('.instsel');
    if (!lab || !lab.classList) return;
    const pk = PACKS[INST];
    lab.classList.toggle('loading', !!(pk && pk.state === 'loading'));
    lab.setAttribute('title', pk && pk.state === 'error' ? 'Recorded sound could not load; using the built-in sound' : 'Guitar sound');
  }
  function guitarNote(c, midi, t, dur, o) {
    // muted strokes on an electric use the recorded palm-muted guitar
    let inst = INST;
    if (o.cut && (inst === 'clean' || inst === 'jazz' || inst === 'overdrive' || inst === 'distortion')) { loadPack('muted'); if (PACKS.muted && PACKS.muted.decoded.has(String(midi))) inst = 'muted'; }
    loadPack(inst);
    const pk = PACKS[inst];
    const rec = pk && pk.decoded.get(String(midi));
    if (!rec) decodeNote(inst, midi);
    const model = MODEL_FOR[inst] || 'steel';
    const buf = rec || noteBuffer(c, model, midi);
    const off = rec ? Math.min(0.4, pk.onset.get(String(midi)) || 0) : 0;
    const left = buf.duration - off;
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    const v = (o.vol || 0.2) * (rec ? 10 * (SAMPLE_GAIN[inst] || 1) : 1.7 * GUITARS[model].gain);
    g.gain.setValueAtTime(v, t);
    // short notes (muted strums, chops) are damped by the hand: a quick fade after `dur`
    const ringFor = Math.min(dur, left);
    g.gain.setTargetAtTime(0, t + ringFor, dur < 0.3 ? 0.012 : 0.06);
    let head = src;
    if (o.cut) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.cut; src.connect(lp); head = lp; }
    head.connect(g);
    g.connect(rec ? o.dest || busNode(c) : bodyChain(c, model, o.dest || busNode(c)));
    src.start(t, off);
    src.stop(Math.min(t + left, t + ringFor + (dur < 0.3 ? 0.12 : 0.5)));
  }
  // build the notes ahead of time, a few at a time while the page is idle, so the first strum is instant
  let warmJob = 0;
  function warmUp() {
    const c = ac;
    if (!c || INST === 'synth') return;
    loadPack(INST);
    if (PACKS[INST] && PACKS[INST].state === 'ready') decodeAll(INST);
    if (SAMPLED[INST]) return;
    const job = ++warmJob;
    const list = [];
    for (let m = 40; m <= 81; m++) list.push(m);
    const step = () => {
      if (job !== warmJob) return;
      const t0 = performance.now();
      while (list.length && performance.now() - t0 < 12) noteBuffer(c, INST, list.shift());
      if (list.length) setTimeout(step, 30);
    };
    setTimeout(step, 200);
  }
  // The microphone gets its own audio context, closed again when listening stops. Opening a microphone inside the
  // context that plays the guitar can leave its sound choppy on some computers (Windows, Bluetooth headsets), even after stopping.
  function micContext() {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { return new C({ latencyHint: 'playback' }); } catch (e) { try { return new C(); } catch (e2) { return null; } }
  }
  function closeMic(mc) { try { if (mc && mc.state !== 'closed') mc.close(); } catch (e) {} }
  // iPad and iPhone Safari only start audio inside the tap itself: so the listening context is made right away,
  // before asking for the microphone, and handed over once the answer comes back
  let MICPRE = null, MICLAST = null;
  const micIOS = () => { try { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); } catch (e) { return false; } };
  // resume a context, but never wait forever: on iPad a context can sit "interrupted" and its resume() never answers
  async function micWake(c) {
    if (!c || c.state === 'running') return;
    try { await Promise.race([c.resume(), new Promise((r) => setTimeout(r, 800))]); } catch (e) {}
  }
  // Safari only runs the parts of the sound graph that lead to the speakers: a silent path keeps the analyser fed
  function micPull(c, node) {
    try { const g = c.createGain(); g.gain.value = 0; node.connect(g); g.connect(c.destination); } catch (e) {}
  }
  // older iPads have no getFloatTimeDomainData: read the byte version instead
  try {
    const A = window.AnalyserNode;
    if (A && A.prototype && !A.prototype.getFloatTimeDomainData) A.prototype.getFloatTimeDomainData = function (arr) { const b = new Uint8Array(arr.length); this.getByteTimeDomainData(b); for (let i = 0; i < arr.length; i++) arr[i] = (b[i] - 128) / 128; };
  } catch (e) {}
  function micStream() {
    closeMic(MICPRE);
    MICPRE = micContext();
    try { if (MICPRE && MICPRE.resume) MICPRE.resume().catch(() => {}); } catch (e) {}
    const md = navigator.mediaDevices;
    // raw sound is best for hearing notes; if a browser refuses those settings, ask for the plain microphone
    const ask = () => md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      .catch((e) => (e && /Overconstrained|ConstraintNotSatisfied|TypeError/.test(e.name || '') ? md.getUserMedia({ audio: true }) : Promise.reject(e)));
    return ask().then(async (stream) => {
      MICLAST = stream;
      // iPad and iPhone: once the microphone opens, iOS switches to recording and a context made before that can stay
      // silent, "interrupted", or at the wrong sample rate. Safari lifts its sound rules while the microphone is on,
      // so a fresh context made now is allowed to run.
      if (micIOS()) {
        let rate = 0;
        try { rate = stream.getAudioTracks()[0].getSettings().sampleRate || 0; } catch (e) {}
        const old = MICPRE;
        await micWake(old);
        if (!old || old.state !== 'running' || (rate && old.sampleRate !== rate)) {
          const fresh = micContext();
          if (fresh) {
            await micWake(fresh);
            if (fresh.state === 'running' || !old || old.state !== 'running') { closeMic(old); MICPRE = fresh; } else closeMic(fresh);
          }
        }
      }
      return stream;
    }).catch((e) => { closeMic(MICPRE); MICPRE = null; throw e; });
  }
  function micTake() { const c = MICPRE && MICPRE.state !== 'closed' ? MICPRE : micContext(); MICPRE = null; return c; }
  // why the microphone did not start, in plain words, with what to do about it
  function micMsg(e, alt) {
    try { if (MICLAST) MICLAST.getTracks().forEach((t) => t.stop()); } catch (er) {}
    MICLAST = null;
    const name = (e && e.name) || '';
    let ios = false;
    try { ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); } catch (er) {}
    const how = ios
      ? 'On iPad or iPhone: in Safari, tap the page-settings button at the left of the address bar (“aA” or ☰) → Website Settings → Microphone → Allow. Also check Settings → Apps → Safari (on older iPads: Settings → Safari) → Microphone is set to Ask or Allow. Then reload the page and try again.'
      : 'Click the lock or settings icon at the left of the web address, set Microphone to Allow, then reload the page and try again.';
    let why;
    let inApp = false;
    try { inApp = !!(window.claude && window.claude.use); } catch (er) {}
    if (inApp) why = 'The microphone is not available in this preview: pages shown inside the Claude app cannot use it. On your own site it works.';
    else if (window.isSecureContext === false) why = 'The microphone only works when the site is opened with https:// at the start of the address.';
    else if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) why = 'This browser does not let websites use the microphone.' + (ios ? ' Open the site in Safari (not inside another app such as LINE, Facebook or Instagram), or update iPadOS.' : ' Try Chrome, Edge, Safari or Firefox.');
    else if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') why = 'The microphone is blocked for this site. ' + how;
    else if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') why = 'No microphone was found on this device. Plug one in, or use the built-in one.';
    else if (name === 'NotReadableError' || name === 'AbortError' || name === 'TrackStartError') why = 'The microphone is busy: another app or tab is using it (a call, a voice memo, a video app). Close it and try again.';
    else if (name) why = 'The microphone could not start properly. Reload the page and try again. ' + how;
    else why = 'The microphone could not start. ' + how;
    const detail = name ? ' (Details: ' + name + (e.message ? ': ' + String(e.message).slice(0, 90) : '') + ')' : '';
    return why + (alt ? ' ' + alt : '') + detail;
  }
  // Playing anything (a scale, a chord, the progression) switches the microphone off first, so the sound plays cleanly.
  // "Hear it to compare" in the chord listener is the one exception: it only pauses listening for a moment.
  let keepListening = false;
  function stopListeningForSound() {
    try {
      const msg = 'Stopped listening so the sound plays cleanly. Press Listen live to listen again.';
      let any = false;
      if (LS.live) { lsStop(); lsSay(msg); any = true; }
      if (SL.live) { slStop(); slSay(msg); any = true; }
      if (GTR.on) { gtrStop(false); txSay(msg); any = true; }
      if (TU.live) { tuStop('Stopped the tuner so the sound plays cleanly. Press Start tuner to tune again.'); any = true; }
      if (any) flash('Listening stopped');
    } catch (e) {}
  }
  // while the site itself is making sound, the listeners skip it (so they never hear the site instead of your guitar)
  let selfSoundUntil = 0;
  function pluckAt(midi, when, dur, o) {
    const c = audio();
    if (!c) return;
    o = o || {};
    const t = Math.max(when, c.currentTime);
    if (!keepListening) stopListeningForSound();
    selfSoundUntil = Math.max(selfSoundUntil, Date.now() + (t - c.currentTime + Math.min(dur, 2) + 0.25) * 1000);
    if (INST !== 'synth') { guitarNote(c, midi, t, dur, o); return; }
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    const v = o.vol || 0.2;
    const out = c.createGain();
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = o.cut || 2600;
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(v, t + 0.01);
    if (o.sustain) out.gain.exponentialRampToValueAtTime(v * 0.3, t + dur * 0.5);
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    out.connect(lp);
    lp.connect(o.dest || busNode(c));
    [['triangle', 1, 1], ['sine', 2, 0.25]].forEach(([type, mult, vol]) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.value = f * mult;
      g.gain.value = vol;
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    });
  }
  function pluck(midi, delay, dur) {
    const c = audio();
    if (!c) return;
    pluckAt(midi, c.currentTime + delay, dur);
  }
  // a round electric-bass voice for the Studio's bass tracks (the guitar samples stop at low E)
  function bassAt(midi, when, dur, vol, dest) {
    const c = audio();
    if (!c) return;
    const t = Math.max(when, c.currentTime);
    if (!keepListening) stopListeningForSound();
    selfSoundUntil = Math.max(selfSoundUntil, Date.now() + (t - c.currentTime + Math.min(dur, 2) + 0.25) * 1000);
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    const v = vol || 0.4;
    const out = c.createGain();
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.9;
    lp.frequency.setValueAtTime(1500, t);
    lp.frequency.exponentialRampToValueAtTime(380, t + 0.3);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(v, t + 0.008);
    out.gain.exponentialRampToValueAtTime(v * 0.55, t + 0.2);
    out.gain.setTargetAtTime(0.0001, t + Math.max(0.12, dur), 0.05);
    out.connect(lp);
    lp.connect(dest || busNode(c));
    [['sawtooth', 1, 0.3], ['sine', 1, 0.9], ['sine', 0.5, 0.3]].forEach(([type, mult, g0]) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.value = f * mult;
      g.gain.value = g0;
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + dur + 0.45);
    });
  }

  /* ---------- note highlight ---------- */
  let timers = [];
  let lastVM = null;
  const attr = (el, k) => +el.getAttribute(k);
  const dotEls = () => Array.prototype.slice.call(document.querySelectorAll('#neck .dot, #neck2 .dot'));
  function schedule(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearLit() {
    dotEls().forEach((el) => el.classList.remove('lit', 'echo'));
    $('now').style.visibility = 'hidden';
  }
  function showNow(name, label) {
    $('now').innerHTML = '<span>♪</span> <b>' + esc(name) + '</b> <small>' + esc(label) + '</small>';
    $('now').style.visibility = 'visible';
  }
  // After `delay` ms, light the dots that `pick` accepts ('lit' or 'echo'), keep them lit for `hold` ms.
  function light(delay, hold, pick, name, label) {
    schedule(() => {
      const hit = dotEls().filter((el) => pick(el));
      hit.forEach((el) => {
        const k = pick(el);
        if (k === 'lit' && el.parentNode) el.parentNode.appendChild(el);
        el.classList.remove('lit', 'echo');
        el.classList.add(k);
        if (k === 'lit') sparks(el);
      });
      showNow(name, label);
      schedule(() => hit.forEach((el) => el.classList.remove('lit', 'echo')), hold);
    }, delay);
  }

  /* ---------- state -> view model ---------- */
  function current() {
    const entry = ENTRIES.find((e) => e.id === S.id) || ENTRIES[0];
    const pat = buildPattern(entry, S.key, S.flats);
    const vm = { entry, pat, dots: [], voicings: [], shown: [], inv: null, set: null, empty: false };
    if (entry.kind === 'drop') {
      const sets = SETS[entry.drop];
      if (S.set >= sets.length) S.set = 0;
      if (S.inv >= INV[entry.drop].length) S.inv = 0;
      vm.inv = INV[entry.drop][S.inv];
      vm.set = sets[S.set];
      const all = findVoicings(pat.notes, vm.inv[1], vm.set);
      vm.voicings = all.filter((v) => v.frets.every((f) => f >= S.from && f <= S.to));
      if (S.pos !== 'all' && !vm.voicings[+S.pos]) S.pos = 'all';
      vm.shown = S.pos === 'all' ? vm.voicings : [vm.voicings[+S.pos]];
      vm.dots = vm.shown.flatMap((v) => v.strings.map((s, i) => ({ s, f: v.frets[i], note: v.tones[i] })));
      vm.empty = vm.voicings.length === 0;
    } else {
      vm.pats = patternsFor(entry, pat.notes);
      if (S.pat !== 'all' && !(vm.pats[+S.pat] && vm.pats[+S.pat].occurrences.length)) S.pat = 'all';
      if (S.pat !== 'all') {
        const p = vm.pats[+S.pat];
        vm.sel = p;
        // which copy of the shape, when it repeats 12 frets higher: zoom frames it and Play plays it
        vm.occ = Math.max(0, Math.min(p.occurrences.length - 1, +S.patOcc || 0));
        const oc = p.occurrences[vm.occ];
        vm.dots = p.occurrences.flatMap((o) => o.dots);
        vm.patDots = oc.dots;
        // (comparing: both necks show the whole neck at their normal size, the pattern lit in place)
        vm.range = S.zoom && !S.cmpOn ? [oc.min, oc.max] : [Math.min(...p.occurrences.map((o) => o.min)), Math.max(...p.occurrences.map((o) => o.max))];
      } else {
        vm.dots = dotsFor(pat.notes).filter((d) => d.f >= S.from && d.f <= S.to);
      }
      vm.harm = harmonize(pat.notes, entry);
      if (vm.harm && S.chord !== 'none') {
        const list = harmList(vm.harm);
        if (list[+S.chord]) vm.chord = list[+S.chord];
        else S.chord = 'none';
      }
      if (S.cx && S.cx.tones) vm.chord = S.cx;
      if (vm.chord) {
        const byPc = new Map(vm.chord.tones.map((t) => [t.pc, t]));
        const scalePcs = new Set(pat.notes.map((n) => n.pc));
        const have = new Set(vm.dots.map((d) => d.s + ':' + d.f));
        const mapped = vm.dots.map((d) => {
          const t = byPc.get((OPEN[d.s] + d.f) % 12);
          return t ? { s: d.s, f: d.f, note: t, chordRoot: t.label === '1' } : { s: d.s, f: d.f, note: d.note, dim: true };
        });
        // chord tones that are not in the scale (secondary dominants, borrowed chords) still get drawn
        const lo = vm.sel ? vm.range[0] : S.from;
        const hi = vm.sel ? vm.range[1] : S.to;
        for (let s = 0; s < 6; s++) {
          for (let f = lo; f <= hi; f++) {
            const t = byPc.get((OPEN[s] + f) % 12);
            if (t && !scalePcs.has(t.pc) && !have.has(s + ':' + f)) mapped.push({ s, f, note: t, chordRoot: t.label === '1' });
          }
        }
        vm.dots = S.chordOnly ? mapped.filter((d) => !d.dim) : mapped;
      }
      // a second scale to compare: on its own neck below (vm.cmpDots), or combined on this one
      const eB = S.cmpOn && S.cmpId ? ENTRIES.find((e) => e.id === S.cmpId && e.kind === 'scale') : null;
      if (eB && !vm.chord) {
        const keyB = S.cmpKey === 'same' ? S.key : +S.cmpKey;
        const patB = buildPattern(eB, keyB, S.flats);
        const pcA = new Set(pat.notes.map((n) => n.pc)), byB = new Map(patB.notes.map((n) => [n.pc, n]));
        const rootB = patB.notes[0].pc;
        vm.cmp = { entry: eB, pat: patB, key: keyB, join: !!S.cmpJoin };
        vm.dots = vm.dots.map((d) => Object.assign({}, d, { cmp: byB.has(d.note.pc) ? 'both' : 'a', bRoot: S.cmpJoin && d.note.pc === rootB }));
        vm.cmpDots = [];
        const have = new Set(vm.dots.map((d) => d.s + ':' + d.f)), have2 = new Set();
        const spans = vm.sel ? (S.zoom ? [vm.sel.occurrences[vm.occ]] : vm.sel.occurrences).map((o) => [o.min, o.max]) : [[S.from, S.to]];
        for (const [lo, hi] of spans) {
          for (let s0 = 0; s0 < 6; s0++) for (let f = lo; f <= hi; f++) {
            const pc = (OPEN[s0] + f) % 12;
            if (!byB.has(pc)) continue;
            if (S.cmpJoin) {
              if (pcA.has(pc) || have.has(s0 + ':' + f)) continue;
              have.add(s0 + ':' + f);
              vm.dots.push({ s: s0, f, note: byB.get(pc), cmp: 'b', bRoot: pc === rootB });
            } else if (!have2.has(s0 + ':' + f)) {
              have2.add(s0 + ':' + f);
              vm.cmpDots.push({ s: s0, f, note: byB.get(pc), cmp: pcA.has(pc) ? 'both' : 'b2' });
            }
          }
        }
      } else if (eB) vm.cmpPaused = true;
    }
    return vm;
  }

  /* ---------- rendering ---------- */
  // the library's categories: one click shows just that part of the list (a search always looks through everything)
  const LIB_CATS = [
    { id: 'scales', name: 'Scales', groups: ['Scales'] },
    { id: 'modes', name: 'Modes', groups: ['Modes'] },
    { id: 'dom', name: 'Dominant', groups: ['Dominant scales'] },
    { id: 'arps', name: 'Arpeggios', groups: ['Arpeggios'] },
    { id: 'diat', name: 'Diatonic', groups: ['Diatonic triads, major key', 'Diatonic 7ths, major key', 'Diatonic 7ths, minor key'] },
    { id: 'drop', name: 'Drop 2 & 3', groups: ['Drop 2 voicings', 'Drop 3 voicings'] },
    { id: 'all', name: 'All', groups: null },
  ];
  const libCatOf = (id) => { const e = ENTRIES.find((x) => x.id === id); const c = e && LIB_CATS.find((k) => k.groups && k.groups.includes(e.group)); return c ? c.id : 'all'; };
  let LIBCAT = '';
  try { LIBCAT = localStorage.getItem('fretboard-libcat') || ''; } catch (e) {}
  let libSeenId = null;
  let LIBOPEN = false, libByHover = false;   // the list opens on a click or tap only
  const libCatCount = (c) => (c.groups ? ENTRIES.filter((e) => c.groups.includes(e.group)).length : ENTRIES.length);
  // one button with an arrow; tap it to see the other categories
  function renderLibCats() {
    const box = $('libCats');
    if (!box) return;
    const searching = !!S.q.trim();
    const cur = LIB_CATS.find((c) => c.id === LIBCAT) || LIB_CATS[LIB_CATS.length - 1];
    const here = libCatOf(S.id);
    const label = searching ? 'Searching every category' : cur.name;
    box.innerHTML = `<button type="button" class="libcatbtn" id="libCatBtn" data-libcatopen aria-haspopup="true" aria-expanded="${LIBOPEN}" aria-controls="libCatMenu" title="Change the category"><b>${esc(label)}</b>${searching ? '' : `<small>${libCatCount(cur)}</small>`}<svg class="lc-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`
      + `<div class="libcatmenu${LIBOPEN ? ' open' : ''}" id="libCatMenu" role="group" aria-label="Library categories">`
      + LIB_CATS.map((c, i) => `<button type="button" class="libcat" style="--i:${i}" data-libcat="${c.id}" aria-pressed="${!searching && c.id === LIBCAT}"><span class="lc-tick" aria-hidden="true">${!searching && c.id === LIBCAT ? '✓' : ''}</span><span class="lc-name">${esc(c.name)}${c.id === here && c.groups ? '<i>on the neck now</i>' : ''}</span><small>${libCatCount(c)}</small></button>`).join('')
      + `</div>`;
  }
  function libCatShow(open, focus) {
    LIBOPEN = open;
    // the list stays in the page and slides open or folds away (a fresh render would skip the animation)
    const menu = $('libCatMenu'), btn = $('libCatBtn');
    if (menu && btn && menu.classList) {
      void menu.offsetHeight;
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    } else renderLibCats();
    if (focus) {
      const el = open ? document.querySelector('#libCatMenu [aria-pressed="true"]') || document.querySelector('#libCatMenu .libcat') : $('libCatBtn');
      if (el && el.focus) el.focus();
    }
  }
  function libCatClick(t) {
    if (t.closest('[data-libcatopen]')) {
      // opened by hovering: a click keeps it open; otherwise a click opens or closes it
      if (LIBOPEN && libByHover) { libByHover = false; return true; }
      libByHover = false;
      libCatShow(!LIBOPEN, true);
      return true;
    }
    const b = t.closest('[data-libcat]');
    if (!b) {
      if (LIBOPEN && !t.closest('#libCats')) libCatShow(false);   // a tap anywhere else closes the list
      return false;
    }
    LIBCAT = b.getAttribute('data-libcat');
    LIBOPEN = false;
    try { localStorage.setItem('fretboard-libcat', LIBCAT); } catch (e) {}
    if (S.q) { S.q = ''; const q = $('q'); if (q) q.value = ''; }
    renderLibrary();
    const list = $('libList');
    if (list) list.scrollTop = 0;
    const btn = $('libCatBtn');
    if (btn && btn.focus) btn.focus();
    return true;
  }
  document.addEventListener('keydown', (e) => {
    if (!LIBOPEN) return;
    if (e.key === 'Escape') { e.preventDefault(); libCatShow(false, true); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const items = Array.from(document.querySelectorAll('#libCatMenu .libcat'));
      const i = items.indexOf(document.activeElement);
      if (!items.length) return;
      e.preventDefault();
      const n = e.key === 'ArrowDown' ? (i + 1) % items.length : (i <= 0 ? items.length - 1 : i - 1);
      items[n].focus();
    }
  });
  function renderLibrary() {
    const q = S.q.trim().toLowerCase();
    // open on the category of what is shown on the neck, and follow it when it changes from somewhere else
    if (!LIBCAT || !LIB_CATS.some((c) => c.id === LIBCAT)) LIBCAT = libCatOf(S.id);
    if (libSeenId !== null && libSeenId !== S.id) { const c = libCatOf(S.id); const cur = LIB_CATS.find((k) => k.id === LIBCAT); if (cur && cur.groups && c !== LIBCAT) LIBCAT = c; }
    libSeenId = S.id;
    const cat = LIB_CATS.find((c) => c.id === LIBCAT);
    renderLibCats();
    const groups = new Map();
    for (const e of ENTRIES) {
      if (q && !(e.name + ' ' + e.group + ' ' + e.sym + ' ' + e.f).toLowerCase().includes(q)) continue;
      if (!q && cat && cat.groups && !cat.groups.includes(e.group)) continue;
      if (!groups.has(e.group)) groups.set(e.group, []);
      groups.get(e.group).push(e);
    }
    let html = '';
    groups.forEach((items, name) => {
      html += `<div class="grp"><h3>${esc(name)}</h3>`;
      for (const e of items) {
        const toks = e.f.split(' ');
        const small = toks.length <= 5 ? toks.map(fmtLabel).join(' ') : toks.length + ' notes';
        html += `<div class="itemrow"><button type="button" class="item" data-id="${e.id}" aria-current="${e.id === S.id}"><span>${esc(e.name)}</span><small>${esc(small)}</small></button>`
          + (e.kind === 'scale' ? `<button type="button" class="info itemi" data-info="scale:${e.id}" aria-label="What is the ${esc(e.name)} scale?">i</button>` : '') + `</div>`;
      }
      html += `</div>`;
    });
    const list = $('libList');
    const st = list.scrollTop;
    list.innerHTML = html || '<div class="empty">Nothing matches that search.</div>';
    list.scrollTop = st;
  }

  function seg(id, name, opts, cur) {
    $(id).innerHTML = opts.map(([v, label]) => `<button type="button" data-seg="${name}" data-v="${v}" aria-pressed="${v === cur}">${label}</button>`).join('');
  }

  function options(items, cur) {
    return items.map(([v, label]) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${esc(label)}</option>`).join('');
  }

  /* ---------- Chord shapes (diagrams and tab) ---------- */
  const tabText = (sh) => sh.frets.map((f) => (f < 0 ? 'x' : f)).join(' ');
  function shapeLabel(sh) {
    const open = sh.frets.indexOf(0) >= 0;
    return (open ? 'Open position' : 'Fret ' + sh.min + (sh.barre ? ' barre' : '')) + (sh.inversion ? ' (inversion)' : '');
  }
  function shapeSvg(sh, tones, label) {
    const rootPc = tones[0].pc;
    const base = sh.max <= 5 ? 1 : sh.min;
    const sx = (s) => 22 + s * 11;
    const top = 28, rh = 14, rows = 5;
    let g = `<svg viewBox="0 0 90 106" role="img" aria-label="${esc(label)} shape, tab ${esc(tabText(sh))}">`;
    for (let i = 0; i <= rows; i++) {
      g += `<line x1="22" x2="77" y1="${top + i * rh}" y2="${top + i * rh}" stroke="var(--muted)" stroke-width="${i === 0 && base === 1 ? 4 : 1}"/>`;
    }
    for (let s = 0; s < 6; s++) g += `<line x1="${sx(s)}" x2="${sx(s)}" y1="${top}" y2="${top + rows * rh}" stroke="var(--muted)" stroke-width="1"/>`;
    if (base > 1) g += `<text x="1" y="${top + rh * 0.5 + 3.5}" font-size="9.5" font-weight="600" fill="var(--fg)">${base}fr</text>`;
    sh.frets.forEach((f, s) => {
      if (f < 0) g += `<text x="${sx(s)}" y="18" text-anchor="middle" font-size="12" fill="var(--muted)">×</text>`;
      else if (f === 0) g += `<circle cx="${sx(s)}" cy="14" r="3.6" fill="none" stroke="var(--fg)" stroke-width="1.4"/>`;
    });
    if (sh.barre) {
      const y = top + (sh.barre.fret - base + 0.5) * rh;
      g += `<rect x="${sx(sh.barre.from) - 5.5}" y="${y - 5}" width="${sx(sh.barre.to) - sx(sh.barre.from) + 11}" height="10" rx="5" fill="var(--accent)"/>`;
    }
    sh.frets.forEach((f, s) => {
      if (f > 0) {
        const root = (OPEN[s] + f) % 12 === rootPc;
        g += `<circle cx="${sx(s)}" cy="${top + (f - base + 0.5) * rh}" r="5.2" fill="${root ? 'var(--root-dot)' : 'var(--accent)'}"/>`;
      }
    });
    return g + '</svg>';
  }
  // A chord button (tap = hear it and show it on the neck) with a + beside it (add it to the progression)
  function chipHtml(c, attrs, on, extra, addKey) {
    const sh = chordShapes(c.tones, 4).best;
    const shape = sh ? `<span class="mini">${shapeSvg(sh, c.tones, c.name)}</span><span class="tabtxt">${esc(tabText(sh))}</span>` : '';
    return `<div class="cw"><button type="button" class="chordbtn${extra}" ${attrs} aria-pressed="${!!on}"><small>${esc(c.roman)}</small><b>${esc(c.name)}</b><span>${esc(c.tones.map((t) => t.name).join(' '))}</span>${shape}</button>`
      + `<button type="button" class="addbtn" data-add="${addKey}" aria-label="Add ${esc(c.name)} to the progression" title="Add to progression">${ICON.plus}</button></div>`;
  }
  // The forms of one chord, each with Hear (tap the diagram) and Add. src says which list they belong to.
  function shapeCards(ch, list, src) {
    if (!list.length) return '<p class="empty">No simple shape found for this chord. Use the notes on the neck above.</p>';
    // one compact card per shape, the same size as the chord cards: tap the diagram to hear it, + to add it
    return list.map((sh, i) => `<div class="shapecard"><button type="button" class="shapebtn" data-shape="${i}" data-src="${src}" aria-label="Hear ${esc(ch.name)}, ${esc(shapeLabel(sh))}, tab ${esc(tabText(sh))}">${shapeSvg(sh, ch.tones, ch.name)}<small>${esc(shapeLabel(sh))}</small><span class="tabtxt">${esc(tabText(sh))}</span></button>`
      + `<div class="shapeacts"><button type="button" class="shapehear" data-shape="${i}" data-src="${src}" aria-label="Hear this ${esc(ch.name)} shape">${ICON.speaker}<span>Hear</span></button><button type="button" class="shapeadd" data-addshape="${i}" data-src="${src}" aria-label="Add this ${esc(ch.name)} shape to the progression">${ICON.plus}<span>Add</span></button></div></div>`).join('');
  }
  let shapeList = [];
  // one place for a chord's shapes: right under the chord you tapped in "Chords in this scale"; the separate panel only
  // for a chord chosen elsewhere (the Keys tab)
  let PIN = true;
  try { PIN = localStorage.getItem('fretboard-pin') !== '0'; } catch (e) {}
  function pinPaint(vm) {
    const bp = $('boardPanel');
    const on = LAYOUT === 'tabs';   // the neck can stay in view on the Fretboard page, with or without a chord
    // (not while comparing: a pinned top neck would slide over the second neck and its controls)
    if (bp && bp.classList) bp.classList.toggle('pin', on && PIN && !S.cmpOn);
    const b = $('pinBtn');
    if (b) { b.hidden = !on || !!S.cmpOn; b.setAttribute('aria-pressed', String(PIN)); b.textContent = PIN ? 'Neck pinned' : 'Pin the neck'; b.title = PIN ? 'The neck stays in view while you scroll. Tap to let it scroll away.' : 'Keep the neck in view while you scroll'; }
    // measured once per frame, after the page has changed (measuring right away forces the browser to lay out the whole page again)
    if (pinPaint.wait) return;
    pinPaint.wait = true;
    const go = () => {
      pinPaint.wait = false;
      const tabs = document.querySelector && document.querySelector('.tabs');
      if (tabs && tabs.getBoundingClientRect && document.documentElement.style) document.documentElement.style.setProperty('--tabsH', Math.round(tabs.getBoundingClientRect().height) + 'px');
    };
    if (window.requestAnimationFrame) requestAnimationFrame(go); else go();
  }
  function renderShapes(vm) {
    pinPaint(vm);
    $('shapePanel').hidden = !vm.chord || (S.chord !== 'none' && !S.cx);
    if (!vm.chord) return;
    const res = chordShapes(vm.chord.tones, 4);
    shapeList = res.list;
    $('shapeTitle').textContent = vm.chord.name + ' chord shapes';
    $('shapeGrid').innerHTML = shapeCards(vm.chord, res.list, 'panel');
  }
  // the chord and shape list behind a Hear/Add button: the shape panel or the chord picker
  function trayHtml(ch, src) {
    return `<div class="tray"><div class="tray-head"><b>${esc(ch.name)} shapes</b><span>Tap a shape to hear it, press Add to put it in your progression.</span></div><div class="shapes-grid">${shapeCards(ch, chordShapes(ch.tones, 4).list, src)}</div></div>`;
  }
  function shapeSource(src) {
    return src === 'picker' ? { chord: PK.chord, list: PK.list } : { chord: lastVM && lastVM.chord, list: shapeList };
  }
  function playShape(i, src) {
    const s = shapeSource(src);
    strumShape(s.list[i], s.chord && s.chord.tones);
  }
  // hear a chord (its best-known shape) before choosing a form
  function audition(ch) {
    if (ch && ch.tones) strumShape(chordShapes(ch.tones, 4).best, ch.tones);
  }
  const STRUM_GAP = 0.03;   // seconds between strings in a strum: quick, like a real down-stroke
  // strum a chord shape and light each note on the neck as it sounds
  function strumShape(sh, tones) {
    if (!sh || busy) return;
    const notes = [];
    sh.frets.forEach((f, s) => { if (f >= 0) notes.push([s, f]); });
    notes.forEach(([s, f], k) => {
      pluck(midiFor(s, f), k * STRUM_GAP, 2.0);
      const tone = tones && tones.find((t) => t.pc === (OPEN[s] + f) % 12);
      light(k * STRUM_GAP * 1000, 1500, (el) => (attr(el, 'data-s') === s && attr(el, 'data-f') === f ? 'lit' : ''), tone ? tone.name : '', tone ? fmtLabel(tone.label) : '');
    });
    schedule(() => { if (!busy && !PL.on) $('now').style.visibility = 'hidden'; }, 1700);
  }
  function showBoard() {
    wantJump = true;
    if (LAYOUT === 'tabs') setTab('fretboard');
    const b = $('boardPanel');
    if (!b || !b.scrollIntoView) return;
    let calm = false;
    try { calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
    b.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }

  /* ---------- Key explorer: circle of fifths, chords, scales, related keys ---------- */
  const CIRC_MAJ = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯/G♭', 'D♭', 'A♭', 'E♭', 'B♭', 'F'];
  const CIRC_MIN = ['Am', 'Em', 'Bm', 'F♯m', 'C♯m', 'G♯m', 'D♯m/E♭m', 'B♭m', 'Fm', 'Cm', 'Gm', 'Dm'];
  const byName = (g, n) => ENTRIES.find((e) => e.group === g && e.name === n);
  let hubList = [], hubScales = [], hubKeys = [];
  // the chord list for the chosen chord type: triads, 7th chords or 9th chords
  const harmList = (h) => (S.chordType === 'ninth' ? h.ninths : S.chordType === 'seventh' ? h.sevenths : h.triads);
  const CTYPE_OPTS = [['triad', 'Triads'], ['seventh', '7th chords'], ['ninth', '9th chords']];

  function setHome(pc, mode) {
    S.hk = pc;
    S.hm = mode;
    S.key = pc;
    const maj = mode === 'major' ? pc : (pc + 3) % 12;
    if ([7, 2, 9, 4, 11].indexOf(maj) >= 0) S.flats = false;
    else if ([5, 10, 3, 8, 1].indexOf(maj) >= 0) S.flats = true;
    S.id = (mode === 'major' ? byName('Scales', 'Major (Ionian)') : byName('Scales', 'Natural minor (Aeolian)')).id;
    S.pat = 'all';
    S.pos = 'all';
    S.chord = 'none';
    S.cx = null;
    render();
  }
  function circleGo(v) {
    const parts = v.split(':');
    const i = +parts[1];
    if (parts[0] === 'maj') setHome((i * 7) % 12, 'major');
    else setHome((i * 7 + 9) % 12, 'minor');
    playHome();
  }
  // the circle keys sound their own chord: C major for C, A minor for Am, and so on
  function playHome() {
    const ch = lastVM && lastVM.harm && lastVM.harm.triads[0];
    if (!ch) return;
    strumShape(chordShapes(ch.tones, 4).best, ch.tones);
  }
  function polar(r, deg) {
    const a = (deg * Math.PI) / 180;
    return [150 + r * Math.cos(a), 150 + r * Math.sin(a)];
  }
  function arcPath(i, rin, rout) {
    const a = polar(rout, i * 30 - 105), b = polar(rout, i * 30 - 75), c = polar(rin, i * 30 - 75), d = polar(rin, i * 30 - 105);
    const f = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
    return 'M' + f(a) + 'A' + rout + ' ' + rout + ' 0 0 1 ' + f(b) + 'L' + f(c) + 'A' + rin + ' ' + rin + ' 0 0 0 ' + f(d) + 'Z';
  }

  function renderKey() {
    const mode = S.hm === 'minor' ? 'minor' : 'major';
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    const majE = byName('Scales', 'Major (Ionian)');
    const minE = byName('Scales', 'Natural minor (Aeolian)');
    const hk = ((S.hk % 12) + 12) % 12;
    const home = buildPattern(mode === 'major' ? majE : minE, hk, S.flats).notes;
    const majPc = mode === 'major' ? hk : (hk + 3) % 12;
    const majNotes = mode === 'major' ? home : buildPattern(majE, majPc, S.flats).notes;
    const p = (majPc * 7) % 12;
    const sig = p === 0 ? 'no sharps or flats'
      : p <= 5 ? p + (p === 1 ? ' sharp' : ' sharps')
      : p >= 7 ? 12 - p + (12 - p === 1 ? ' flat' : ' flats')
      : (S.flats ? '6 flats' : '6 sharps');
    const keyName = names[hk] + ' ' + mode;

    // circle
    const ROM = mode === 'major'
      ? [{ 11: 'IV', 0: 'I', 1: 'V' }, { 11: 'ii', 0: 'vi', 1: 'iii' }]
      : [{ 11: '♭VI', 0: '♭III', 1: '♭VII' }, { 11: 'iv', 0: 'i', 1: 'v' }];
    let c = '';
    for (let ring = 0; ring < 2; ring++) {
      const isMaj = ring === 0;
      for (let i = 0; i < 12; i++) {
        const dd = (i - p + 12) % 12;
        const near = dd === 0 || dd === 1 || dd === 11;
        const sel = dd === 0 && isMaj === (mode === 'major');
        const label = isMaj ? CIRC_MAJ[i] : CIRC_MIN[i];
        const roman = near ? ROM[ring][dd] : '';
        const pt = polar(isMaj ? 122 : 81, i * 30 - 90);
        const fsz = isMaj ? (label.length > 3 ? 10.5 : 15) : (label.length > 3 ? 8.5 : 12.5);
        const aria = isMaj ? label + ' major' : label.replace(/m/g, '') + ' minor';
        c += `<g class="cg${near ? ' near' : ''}${sel ? ' sel' : ''}" data-circ="${isMaj ? 'maj' : 'min'}:${i}" role="button" tabindex="0" aria-label="${esc(aria)}" aria-pressed="${sel}">`;
        c += `<path class="cseg" d="${arcPath(i, isMaj ? 100 : 64, isMaj ? 144 : 98)}"/>`;
        c += `<text x="${pt[0].toFixed(1)}" y="${(pt[1] + (roman ? -1 : 4)).toFixed(1)}" text-anchor="middle" font-size="${fsz}" font-weight="600">${esc(label)}</text>`;
        if (roman) c += `<text class="rn" x="${pt[0].toFixed(1)}" y="${(pt[1] + 11).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="600">${esc(roman)}</text>`;
        c += `</g>`;
      }
    }
    c += `<circle cx="150" cy="150" r="58" fill="var(--panel)" stroke="var(--line)"/>`;
    c += `<text class="cn" x="150" y="150" text-anchor="middle" font-size="24" font-weight="700">${esc(names[hk])}</text>`;
    c += `<text class="cm" x="150" y="168" text-anchor="middle" font-size="12">${mode}</text>`;
    c += `<text class="cm" x="150" y="184" text-anchor="middle" font-size="10">${esc(sig)}</text>`;
    $('circle').innerHTML = c;

    seg('hmSeg', 'hm', [['major', 'Major'], ['minor', 'Minor']], mode);
    // choose the key directly: the usual spelling for each (B♭ major, C♯ minor)
    const KX_MAJ = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'], KX_MIN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
    const kx = $('kxKeys');
    if (kx) kx.innerHTML = (mode === 'major' ? KX_MAJ : KX_MIN).map((n, i) => `<button type="button" class="key" data-kxk="${i}" aria-pressed="${i === hk}" aria-label="${esc(n + ' ' + mode)}">${esc(n + (mode === 'minor' ? 'm' : ''))}</button>`).join('');
    const type = S.chordType === 'ninth' ? 'ninth' : S.chordType === 'seventh' ? 'seventh' : 'triad';
    seg('hubTypeSeg', 'ctype', CTYPE_OPTS, type);
    $('keyHint').textContent = keyName + ' · ' + sig + '. Everything below belongs to this key.';

    // chords
    hubList = []; hubScales = []; hubKeys = [];
    const chordBtns = (list) => list.map((ch) => {
      const i = hubList.push(ch) - 1;
      const on = S.cx && S.cx.name === ch.name && S.cx.roman === ch.roman;
      return chipHtml(ch, 'data-h="' + i + '"', on, ' hubbtn', 'h:' + i);
    }).join('');
    const harm = harmonize(home, mode === 'major' ? majE : minE);
    // the tapped chord's shapes open right under its own list, so there is no scrolling to find them
    const tray = (list) => (S.cx && list.some((ch) => ch.name === S.cx.name && ch.roman === S.cx.roman)
      ? trayHtml(S.cx, 'hub') : '');
    const diaList = harmList(harm);
    let h = `<div><h3>Chords in ${esc(keyName)} <button type="button" class="info" data-info="keychords" aria-label="About chords in a key">i</button></h3><p class="hint">Every chord built from the notes of the key, with a playable shape under each. Tap one to hear it and see its shapes. Press + to add it to your progression.</p><div class="chordlist">${chordBtns(diaList)}</div>${tray(diaList)}</div>`;
    relatedChords(home, mode, type === 'ninth' ? 'seventh' : type).forEach((g) => {
      const gk = /Secondary/.test(g.title) ? 'secondary' : /Borrowed/.test(g.title) ? 'borrowed' : /Substitutes/.test(g.title) ? 'subs' : 'secondary';
      h += `<div><h3>${esc(g.title)} <button type="button" class="info" data-info="${gk}" aria-label="About ${esc(g.title)}">i</button></h3><p class="hint">${esc(g.hint)}</p><div class="chordlist">${chordBtns(g.chords)}</div>${tray(g.chords)}</div>`;
    });

    // ---- what comes next: suggestions under the heading, and highlights on the circle ----
    const findHub = (base) => hubList.findIndex((c) => romanBase(c.roman) === base);
    const selIdx = S.cx ? hubList.findIndex((c) => c.name === S.cx.name && c.roman === S.cx.roman) : -1;
    const picked = selIdx >= 0 ? hubList[selIdx] : null;
    // with no chord chosen, the panel starts from the home chord (I or i); "Related keys" shows how this key connects to others
    const keysView = !picked && S.nxView === 'keys';
    const sel = keysView ? null : picked || hubList[0];
    const KIND = { strong: 'Strong pull', common: 'Common', colour: 'Colour' };
    const viewSeg = `<div class="seg nxview" role="group" aria-label="What the circle shows"><button type="button" data-nxview="chords" aria-pressed="${!keysView}">Next chords</button><button type="button" data-nxview="keys" aria-pressed="${keysView}">Related keys</button></div>`;
    let nx;
    let moves = [];
    if (sel) {
      moves = nextMoves(sel.roman, mode).map((m) => Object.assign({}, m, { i: findHub(m.to) })).filter((m) => m.i >= 0);
      nx = `<div class="nextbox"><div class="nxhead"><h3>What comes next after ${picked ? '' : 'the home chord '}${esc(sel.name)} <span class="nxr">${esc(sel.roman)}</span> <button type="button" class="info" data-info="next" aria-label="About what comes next">i</button></h3>${viewSeg}</div>`
        + `<p class="hint">${picked ? '' : 'Most songs start and end on ' + esc(sel.name) + '. Tap any chord in the key to see its moves instead. '}The circle highlights the same chords: orange is the strongest pull, blue is common, grey adds colour. Tap a chord to hear it and keep going; press + to add it to your progression.</p>`
        + ['strong', 'common', 'colour'].map((k) => {
          const list = moves.filter((m) => m.kind === k);
          if (!list.length) return '';
          return `<div class="nxrow"><span class="nxk ${k}">${KIND[k]}</span><div class="nxlist">` + list.map((m) => {
            const c = hubList[m.i];
            return `<div class="nxitem"><button type="button" class="nxbtn ${k}" data-nh="${m.i}"><b>${esc(c.name)}</b><small>${esc(c.roman)}</small></button>`
              + `<button type="button" class="addbtn nxadd" data-add="h:${m.i}" aria-label="Add ${esc(c.name)} to the progression" title="Add to progression">${ICON.plus}</button><span class="nxwhy">${esc(m.why)}</span></div>`;
          }).join('') + `</div></div>`;
        }).join('') + `</div>`;
    } else {
      // related keys: where a song in this key can move, and why
      const mj = mode === 'major';
      const kn = (pc, m) => names[((pc % 12) + 12) % 12] + ' ' + m;
      const rel = [
        [mj ? (S.hk + 7) % 12 : (S.hk + 7) % 12, mode, 'V', 'strong', 'Dominant: one step clockwise. One sharp more (or one flat less), so it shares 6 of 7 notes. The most common key change.'],
        [(S.hk + 5) % 12, mode, 'IV', 'common', 'Subdominant: one step anticlockwise. One flat more (or one sharp less). Feels like moving away, gently.'],
        [mj ? (S.hk + 9) % 12 : (S.hk + 3) % 12, mj ? 'minor' : 'major', 'rel', 'common', 'Relative ' + (mj ? 'minor' : 'major') + ': exactly the same notes, a different home. Same spot on the circle, ' + (mj ? 'inner' : 'outer') + ' ring.'],
        [S.hk, mj ? 'minor' : 'major', 'par', 'colour', 'Parallel ' + (mj ? 'minor' : 'major') + ': same root, other mood. Its chords are the "borrowed" chords, for a darker or brighter colour.'],
      ];
      nx = `<div class="nextbox"><div class="nxhead"><h3>Keys related to ${esc(keyName)} <button type="button" class="info" data-info="related" aria-label="About related keys">i</button></h3>${viewSeg}</div>`
        + `<p class="hint">Keys that sit close to this one, so songs often move between them. They are marked on the circle. Tap one to move there.</p>`
        + rel.map(([pc, m, tag, k, why]) => `<div class="nxrow"><span class="nxk ${k}">${tag === 'rel' ? 'Relative' : tag === 'par' ? 'Parallel' : tag === 'V' ? 'Dominant' : 'Subdominant'}</span><div class="nxlist"><div class="nxitem"><button type="button" class="nxbtn ${k}" data-gokey="${pc}:${m}"><b>${esc(kn(pc, m))}</b><small>${esc(tag)}</small></button><span class="nxwhy">${esc(why)}</span></div></div></div>`).join('')
        + `</div>`;
    }
    h = nx + h;
    // harmony highlights (like a colour wheel's harmony marks): tint the related spots instead of drawing arrows
    const spotOf = (ch) => {
      const pc = ch.tones[0].pc;
      const minor = !!ch.tones[1] && ((ch.tones[1].pc - pc + 12) % 12) === 3;
      return { ring: minor ? 'min' : 'maj', i: minor ? ((pc + 3) * 7) % 12 : (pc * 7) % 12 };
    };
    const marks = {};
    const mark = (ring, i, cls, tag) => { const k = ring + ':' + (((i % 12) + 12) % 12); if (!marks[k]) marks[k] = { cls, tag }; };
    if (sel) {
      const s0 = spotOf(sel);
      mark(s0.ring, s0.i, 'hsrc', '');
      moves.forEach((m) => { const sp = spotOf(hubList[m.i]); mark(sp.ring, sp.i, 'hl-' + m.kind, ''); });
    } else {
      const ring = mode === 'major' ? 'maj' : 'min', otherRing = mode === 'major' ? 'min' : 'maj';
      mark(ring, p, 'hsrc', '');
      mark(ring, p + 1, 'hl-key', 'V');
      mark(ring, p + 11, 'hl-key', 'IV');
      mark(otherRing, p, 'hl-key', 'rel');
      mark(otherRing, mode === 'major' ? ((hk + 3) * 7) % 12 : (hk * 7) % 12, 'hl-key', 'par');
    }
    let dots = '<g class="hdots">';
    let rings = '<g class="hrings">';
    c = c.replace(/class="(cg[^"]*)" data-circ="(maj|min):(\d+)"/g, (all, cls, ring, i) => {
      const m = marks[ring + ':' + i];
      if (!m) return all;
      const maj = ring === 'maj';
      const pt = polar(maj ? 144 : 98, +i * 30 - 90);
      rings += `<path class="hring ${m.cls}" d="${arcPath(+i, maj ? 100 : 64, maj ? 144 : 98)}"/>`;
      if (m.cls !== 'hsrc') dots += `<circle class="hdot ${m.cls}" cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="${maj ? 3.6 : 3}"/>`;
      if (m.tag === 'par') {
        const tp = polar(maj ? 122 : 81, +i * 30 - 90);
        dots += `<text class="htag" x="${tp[0].toFixed(1)}" y="${(tp[1] + (maj ? 16 : 14)).toFixed(1)}" text-anchor="middle">par</text>`;
      }
      return `class="${cls} ${m.cls}" data-circ="${ring}:${i}"`;
    });
    dots += '</g>';
    rings += '</g>';
    const cut = c.indexOf('<circle cx="150" cy="150" r="58"');
    $('circle').innerHTML = `<g class="hfocus ${sel ? 'chordfocus' : 'keyfocus'}">` + c.slice(0, cut) + rings + c.slice(cut) + dots + '</g>';
    const note = $('circNote');
    if (note) note.textContent = sel ? 'Highlighted: where ' + sel.name + ' usually goes next. Orange outline: the strongest pull. Blue: common. Grey dashed: adds colour. Faded chords are less likely next.' : 'Lit up: the keys that go with ' + keyName + '. V and IV are its neighbours, rel is the relative key (same notes), par is the parallel key (same root).';
    const chordsHtml = h;
    renderListen();
    renderScaleListen();
    h = '';
    // scales
    const sBtn = (group, name, note, label, small) => {
      const entry = byName(group, name);
      const i = hubScales.push({ id: entry.id, pc: note.pc }) - 1;
      const on = S.id === entry.id && S.key === note.pc;
      return `<button type="button" class="chordbtn hubbtn" data-sc="${i}" aria-pressed="${on}"><small>${esc(small)}</small><b>${esc(note.name + ' ' + label)}</b></button>`;
    };
    const modeNames = ['Ionian', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian', 'Aeolian', 'Locrian'];
    const homeMode = mode === 'major' ? 0 : 5;
    const modes = modeNames.map((n, k) => sBtn('Modes', n, majNotes[k], n, k === homeMode ? 'Home scale' : 'Mode on degree ' + (k + 1))).join('');
    const rel = majNotes[5];
    const T0 = home[0];
    const pent = mode === 'major'
      ? [sBtn('Scales', 'Major pentatonic', majNotes[0], 'major pentatonic', 'On the tonic'), sBtn('Scales', 'Minor pentatonic', rel, 'minor pentatonic', 'Relative minor'), sBtn('Scales', 'Blues', rel, 'blues', 'Relative minor')]
      : [sBtn('Scales', 'Minor pentatonic', T0, 'minor pentatonic', 'On the tonic'), sBtn('Scales', 'Blues', T0, 'blues', 'On the tonic'), sBtn('Scales', 'Major pentatonic', majNotes[0], 'major pentatonic', 'Relative major')];
    const colour = mode === 'major'
      ? [sBtn('Scales', 'Natural minor (Aeolian)', T0, 'natural minor', 'Parallel minor'), sBtn('Scales', 'Harmonic minor', T0, 'harmonic minor', 'Parallel minor'), sBtn('Scales', 'Melodic minor', T0, 'melodic minor', 'Parallel minor')]
      : [sBtn('Scales', 'Harmonic minor', T0, 'harmonic minor', 'Raised 7th'), sBtn('Scales', 'Melodic minor', T0, 'melodic minor', 'Raised 6th and 7th'), sBtn('Modes', 'Dorian', T0, 'Dorian', 'Raised 6th'), sBtn('Dominant scales', 'Phrygian dominant', home[4], 'Phrygian dominant', 'Over the V chord')];
    h += `<div><h3>Scales for this key <button type="button" class="info" data-info="scales" aria-label="About scales for this key">i</button></h3><p class="hint">Tap a scale to see it on the neck. The modes use the same notes as the key, so they fit the same chords.</p>`
      + `<div class="label sub">Modes with the same notes</div><div class="chordlist">${modes}</div>`
      + `<div class="label sub">Pentatonic and blues</div><div class="chordlist">${pent.join('')}</div>`
      + `<div class="label sub">${mode === 'major' ? 'From the parallel minor' : 'Minor-key colours'}</div><div class="chordlist">${colour.join('')}</div></div>`;

    // related keys
    const rk = mode === 'major'
      ? [['Dominant (V)', (hk + 7) % 12, 'major'], ['Subdominant (IV)', (hk + 5) % 12, 'major'], ['Relative minor', (hk + 9) % 12, 'minor'], ['Parallel minor', hk, 'minor']]
      : [['Dominant (v)', (hk + 7) % 12, 'minor'], ['Subdominant (iv)', (hk + 5) % 12, 'minor'], ['Relative major', (hk + 3) % 12, 'major'], ['Parallel major', hk, 'major']];
    h += `<div><h3>Related keys <button type="button" class="info" data-info="related" aria-label="About related keys">i</button></h3><p class="hint">The dominant, subdominant and relative keys share six of their seven notes with this key. Tap one to move there.</p><div class="chordlist">`
      + rk.map((k) => {
        const i = hubKeys.push({ pc: k[1], mode: k[2] }) - 1;
        return `<button type="button" class="chordbtn hubbtn" data-rk="${i}" aria-pressed="false"><small>${esc(k[0])}</small><b>${esc(names[k[1]] + ' ' + k[2])}</b></button>`;
      }).join('') + `</div></div>`;
    $('keyInfo').innerHTML = chordsHtml;
    $('keyScales').innerHTML = h;
  }

  /* ---------- a small circle of fifths beside the scale's chords: where you are, and where the chosen chord can go ---------- */
  const circIdx = (root, minor) => (minor ? ((root + 3) * 7) % 12 : (root * 7) % 12);
  function fbCircle(vm) {
    const box = $('fbCirc');
    if (!box) return;
    if (!vm.harm) { box.innerHTML = ''; return; }
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    const isMinorScale = vm.pat.notes.some((n) => n.label === 'b3') && !vm.pat.notes.some((n) => n.label === '3');
    const mode = isMinorScale ? 'minor' : 'major';
    const tonic = ((S.key % 12) + 12) % 12;
    const list = harmList(vm.harm);
    const chordMin = (c) => /^m(?!aj)|°|ø/.test(c.sym || '');
    const chordAt = new Map();   // circle spot -> index in the scale's chord list
    list.forEach((c, i) => { if (/°|ø/.test(c.sym || '')) return; const k = (chordMin(c) ? 'm' : 'M') + circIdx(c.tones[0].pc, chordMin(c)); if (!chordAt.has(k)) chordAt.set(k, i); });
    const sel = vm.chord && !S.cx ? vm.chord : null;
    const moves = sel ? nextMoves(sel.roman, mode) : [];
    const markOf = new Map();
    const nexts = [];
    moves.forEach((m) => {
      const i = list.findIndex((c) => romanBase(c.roman) === romanBase(m.to));
      if (i < 0) return;
      const c = list[i];
      nexts.push({ i, c, m });
      if (!/°|ø/.test(c.sym || '')) { const k = (chordMin(c) ? 'm' : 'M') + circIdx(c.tones[0].pc, chordMin(c)); if (!markOf.has(k)) markOf.set(k, m.kind); }
    });
    const p = circIdx(tonic, mode === 'minor');
    const selK = sel && !/°|ø/.test(sel.sym || '') ? (chordMin(sel) ? 'm' : 'M') + circIdx(sel.tones[0].pc, chordMin(sel)) : '';
    let s = '';
    for (let ring = 0; ring < 2; ring++) {
      const maj = ring === 0;
      for (let i = 0; i < 12; i++) {
        const k = (maj ? 'M' : 'm') + i;
        const dd = (i - p + 12) % 12;
        const inKey = chordAt.has(k);
        const home = dd === 0 && maj === (mode === 'major');
        const cls = ['fseg', inKey ? 'inkey' : '', home ? 'home' : '', k === selK ? 'sel' : '', markOf.has(k) ? 'nx-' + markOf.get(k) : ''].filter(Boolean).join(' ');
        const label = (maj ? CIRC_MAJ[i] : CIRC_MIN[i]).split('/')[0];
        const pt = polar(maj ? 122 : 81, i * 30 - 90);
        const act = inKey ? `data-c="${chordAt.get(k)}"` : `data-fbkey="${maj ? (i * 7) % 12 : (i * 7 + 9) % 12}:${maj ? 'major' : 'minor'}"`;
        s += `<g class="${cls}" ${act} role="button" tabindex="0" aria-label="${esc(label)}${inKey ? ' (in this scale)' : ' (move to this key)'}"><path d="${arcPath(i, maj ? 100 : 64, maj ? 144 : 98)}"/>`
          + `<text x="${pt[0].toFixed(1)}" y="${(pt[1] + 5).toFixed(1)}" text-anchor="middle" font-size="${label.length > 2 ? (maj ? 17 : 13) : (maj ? 22 : 16)}">${esc(label)}</text></g>`;
      }
    }
    s += `<text class="fkey" x="150" y="150" text-anchor="middle" font-size="30">${esc(names[tonic])}</text><text class="fkey2" x="150" y="172" text-anchor="middle" font-size="15">${mode}</text>`;
    const kindTxt = { strong: 'strong pull', common: 'common', colour: 'colour' };
    const rel = mode === 'major'
      ? [['V', (tonic + 7) % 12, 'major'], ['IV', (tonic + 5) % 12, 'major'], ['relative minor', (tonic + 9) % 12, 'minor']]
      : [['v', (tonic + 7) % 12, 'minor'], ['iv', (tonic + 5) % 12, 'minor'], ['relative major', (tonic + 3) % 12, 'major']];
    box.innerHTML = `<div class="fbc-head"><b>Key: ${esc(names[tonic] + ' ' + mode)}</b><button type="button" class="info" data-info="fbcirc" aria-label="About this circle">i</button></div>`
      + `<svg class="fbcsvg" viewBox="4 4 292 292" role="group" aria-label="Circle of fifths for ${esc(names[tonic] + ' ' + mode)}">${s}</svg>`
      + (sel
        ? (nexts.length
          ? `<div class="fbc-next"><span>After <b>${esc(sel.name)}</b> (${esc(sel.roman)}), try:</span>${nexts.map((n) => `<button type="button" class="fbcn nx-${n.m.kind}" data-c="${n.i}" title="${esc(n.m.why)}"><b>${esc(n.c.name)}</b><small>${esc(n.c.roman)} · ${kindTxt[n.m.kind] || n.m.kind}</small></button>`).join('')}</div>`
          : `<p class="fbc-hint">No usual next move for ${esc(sel.roman)} here: any chord of the scale works; try going home to ${esc(list[0].name)}.</p>`)
        : `<p class="fbc-hint">Tap a chord (here or on the circle) to see where it can go next. Tap a key outside the scale to move there.</p>`)
      + `<div class="fbc-rel"><span>Nearby keys</span>${rel.map(([l, pc, md]) => `<button type="button" class="fbcr" data-fbkey="${pc}:${md}">${esc(names[pc] + (md === 'minor' ? 'm' : ''))}<small>${esc(l)}</small></button>`).join('')}</div>`;
  }
  function renderChords(vm) {
    $('chordPanel').hidden = !vm.harm;
    fbCircle(vm);
    if (!vm.harm) return;
    const list = harmList(vm.harm);
    seg('chordTypeSeg', 'ctype', CTYPE_OPTS, S.chordType);
    $('chordList').innerHTML = list
      .map((c, i) => chipHtml(c, 'data-c="' + i + '"', String(i) === String(S.chord) && !S.cx, '', 'c:' + i))
      .join('');
    $('chordTray').innerHTML = vm.chord && !S.cx ? trayHtml(vm.chord, 'scale') : '';
    $('chordOnly').checked = S.chordOnly;
    $('chordHint').textContent = vm.chord
      ? vm.chord.name + ' is showing on the neck. Tap it again to clear it. Press + to add a chord to your progression.'
      : 'Tap a chord to hear it and show it on the neck, inside the scale. Press + to add it to your progression.';
  }

  function render() {
    const vm = current();
    lastVM = vm;
    const { entry, pat } = vm;

    // keys
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    $('keys').innerHTML = names.map((n, i) => `<button type="button" class="key" data-k="${i}" aria-pressed="${i === S.key}">${n}</button>`).join('');
    seg('labelSeg', 'labels', [['note', 'Notes'], ['interval', 'Intervals'], ['none', 'None']], S.labels);
    seg('accSeg', 'acc', [['flat', '♭ Flats'], ['sharp', '♯ Sharps']], S.flats ? 'flat' : 'sharp');
    $('ghost').checked = S.ghost;

    // fret range selects (always a valid range)
    const fromItems = [];
    for (let i = 0; i < S.to; i++) fromItems.push([i, i === 0 ? 'Open (0)' : String(i)]);
    const toItems = [];
    for (let i = S.from + 1; i <= MAX_FRET; i++) toItems.push([i, String(i)]);
    $('from').innerHTML = options(fromItems, S.from);
    $('to').innerHTML = options(toItems, S.to);
    $('from').disabled = !!vm.sel;
    $('to').disabled = !!vm.sel;

    // pattern selector (scales use real patterns, arpeggios use neck sections)
    const isDropEntry = entry.kind === 'drop';
    $('patField').hidden = isDropEntry;
    $('zoomField').hidden = isDropEntry || !vm.sel;
    $('zoom').checked = S.zoom;
    const occSel = $('patOcc');
    if (occSel) {
      const many = !isDropEntry && vm.sel && vm.sel.occurrences.length > 1;
      $('occField').hidden = !many || !S.zoom;
      if (many) occSel.innerHTML = options(vm.sel.occurrences.map((o, i) => [i, 'Frets ' + o.min + '–' + o.max + (i ? ' (higher)' : '')]), vm.occ);
    }
    if (!isDropEntry) {
      const isPattern = vm.pats[0].label.indexOf('Pattern') === 0;
      $('patLbl').textContent = isPattern ? 'Pattern' : 'Neck section';
      $('pat').innerHTML = options([['all', isPattern ? 'All patterns' : 'Whole neck']].concat(vm.pats.map((p, i) => [i, p.label])), S.pat);
    }

    // voicing controls
    const isDrop = entry.kind === 'drop';
    $('dropCtl').hidden = !isDrop;
    if (isDrop) {
      $('dSet').innerHTML = options(SETS[entry.drop].map((s, i) => [i, 'Strings ' + setLabel(s)]), S.set);
      $('dInv').innerHTML = options(INV[entry.drop].map(([n, order], i) => [i, n + ' (bass ' + pat.notes[order[0]].name + ')']), S.inv);
      const posItems = [['all', 'All positions']];
      vm.voicings.forEach((v, i) => posItems.push([i, 'Position ' + (i + 1) + ' (frets ' + (v.min === v.max ? v.min : v.min + '–' + v.max) + ')']));
      $('dPos').innerHTML = options(posItems, S.pos);
    }

    // title and meta
    let title, meta;
    const formula = entry.f.split(' ').map(fmtLabel).join(' ');
    if (entry.kind === 'scale') {
      title = pat.rootName + ' ' + entry.name;
      meta = pat.notes.length + ' notes · ' + formula;
    } else if (entry.kind === 'arp') {
      title = pat.rootName + entry.sym + ' · ' + entry.name + ' arpeggio';
      meta = pat.notes.length + ' notes · ' + formula;
    } else if (entry.kind === 'diatonic') {
      const keyType = entry.group.includes('minor') ? 'minor' : 'major';
      title = pat.rootName + entry.sym + ' arpeggio';
      meta = entry.roman + ' chord in ' + pat.keyName + ' ' + keyType + ' · ' + formula;
    } else {
      title = pat.rootName + entry.sym + ' · Drop ' + entry.drop;
      meta = vm.inv[0] + ' · strings ' + setLabel(vm.set) + ' · ' + formula;
    }
    if (vm.chord) {
      title = vm.chord.name + ' in ' + title;
      meta = (vm.chord.roman ? vm.chord.roman + ' chord' : 'Chord') + ': ' + vm.chord.tones.map((t) => t.name).join(' – ') + ' · ' + meta;
    }
    renderChords(vm);
    renderShapes(vm);
    renderKey();
    renderPickerRoots();
    renderCommon();
    $('patTitle').textContent = title;
    if (vm.sel) { const oc = vm.sel.occurrences[vm.occ]; meta += ' · ' + vm.sel.label + (oc ? ' · frets ' + oc.min + '–' + oc.max : ''); }
    $('patMeta').textContent = meta;

    // fretboard
    let rf = S.from;
    let rt = S.to;
    if (vm.sel) {
      rf = S.zoom ? Math.max(0, vm.range[0] - 1) : 0;
      rt = S.zoom ? Math.min(MAX_FRET, vm.range[1] + 1) : MAX_FRET;
    }
    const shownKey = new Set(vm.dots.map((d) => d.s + ':' + d.f));
    let ghostDots = [];
    if (S.ghost) {
      for (let s = 0; s < 6; s++) {
        for (let f = rf; f <= rt; f++) if (!shownKey.has(s + ':' + f)) ghostDots.push({ s, f });
      }
    }
    const svg = $('neck');
    const x0 = rf <= 0 ? 0 : Math.max(0, fx(rf - 1) - 6);
    const x1 = rt >= MAX_FRET ? VBW : fx(rt) + 8;
    svg.setAttribute('viewBox', x0.toFixed(1) + ' 0 ' + (x1 - x0).toFixed(1) + ' ' + VBH);
    svg.style.minWidth = Math.round((x1 - x0) * 0.72) + 'px';
    svg.innerHTML = boardSvg(vm.dots, ghostDots);
    // the second scale, on its own neck under this one, over the same frets
    const cp = $('cmpPanel');
    if (cp) {
      cp.hidden = !S.cmpOn || entry.kind === 'drop';
      const sh = $('cmpShow'); if (sh) sh.hidden = !!S.cmpOn;
      const two = !cp.hidden && !!vm.cmp && !S.cmpJoin;
      $('cmpNeckWrap').hidden = !two;
      const n2 = $('neck2');
      if (two) {
        n2.setAttribute('viewBox', svg.getAttribute('viewBox'));
        n2.style.minWidth = svg.style.minWidth;
        n2.innerHTML = boardSvg(vm.cmpDots, []);
      } else n2.innerHTML = '';
    }
    pkPaint();
    minePaint();
    const bn = $('boardNote');
    bn.hidden = !vm.empty;
    if (vm.empty) bn.textContent = 'No ' + title + ' voicing fits between fret ' + S.from + ' and fret ' + S.to + '. Widen the range or choose another string set or inversion.';

    // chips
    $('chips').innerHTML = pat.notes.map((n) => `<li class="chip${n.label === '1' ? ' root' : ''}"><b>${esc(n.name)}</b><small>${esc(fmtLabel(n.label))}</small></li>`).join('');

    // detail
    let d = '';
    if (entry.kind === 'scale') {
      const semis = pat.notes.map((n) => n.semis).concat([12]);
      const steps = semis.slice(1).map((v, i) => v - semis[i]).join(' ');
      d += `<div class="label">Step pattern (semitones)</div><p class="mono">${steps}</p>`;
      d += vm.chord
        ? `<p>Amber is the chord root, blue are the other chord tones, and the faint dots are the rest of the scale.</p>`
        : `<p>Every ${esc(pat.rootName)} on the neck is amber. All other scale notes are blue.</p>`;
    } else if (entry.kind === 'arp') {
      d += `<div class="label">Chord tones</div><p>${pat.notes.map((n) => esc(n.name)).join(' – ')}</p>`;
      d += `<p>Every ${esc(pat.rootName)} on the neck is amber, the other chord tones are blue.</p>`;
    } else if (entry.kind === 'diatonic') {
      d += `<div class="label">Chord tones</div><p>${pat.notes.map((n) => esc(n.name)).join(' – ')}</p>`;
    } else {
      const bottom = vm.inv[1].map((i) => pat.notes[i]);
      d += `<div class="label">Notes, bottom to top</div><p>${bottom.map((n) => esc(n.name)).join(' – ')}</p>`;
      d += `<div class="label" style="margin-top:10px">Fret numbers by string (${esc(setLabel(vm.set))})</div>`;
      d += vm.voicings.length
        ? '<ul class="shapes">' + vm.voicings.map((v, i) => `<li>Position ${i + 1}: ${v.frets.join(' · ')}</li>`).join('') + '</ul>'
        : '<p>None in the chosen fret range.</p>';
    }
    if (vm.sel && entry.kind !== 'drop') {
      const where = vm.sel.occurrences.map((o) => 'frets ' + o.min + '–' + o.max).join(' and ');
      d += `<div class="label" style="margin-top:10px">Where it sits</div><p>${esc(vm.sel.label)}: ${where}.</p>`;
    }
    $('detail').innerHTML = d;
    try { renderCompare(vm); } catch (e) {}
    try { autoPaint(vm); } catch (e) {}
    save();
    try { if (!PG.on) renderPractice(); } catch (e) {}
  }

  /* ---------- compare two scales on one neck ---------- */
  const scaleId = (name) => (ENTRIES.find((e) => e.kind === 'scale' && e.name === name) || {}).id;
  // one-tap choices: the same key's major/minor (parallel) and the major/minor with the same notes (relative)
  function cmpQuickList(entry) {
    if (entry.kind !== 'scale') return [];
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES, f = entry.f.split(' ');
    const minor = f.includes('b3') && !f.includes('3'), penta = f.length === 5;
    const id = minor ? scaleId(penta ? 'Major pentatonic' : 'Major (Ionian)') : scaleId(penta ? 'Minor pentatonic' : 'Natural minor (Aeolian)');
    const kind = (minor ? 'major' : 'minor') + (penta ? ' pentatonic' : '');
    const rel = minor ? (S.key + 3) % 12 : (S.key + 9) % 12;
    return [
      { id, key: 'same', label: names[S.key] + ' ' + kind + ' (same key)' },
      { id, key: String(rel), label: names[rel] + ' ' + kind + ' (same notes)' },
    ];
  }
  function renderCompare(vm) {
    // on a narrow screen both necks scroll to where the chosen pattern sits (once per new pick)
    if (S.cmpOn && vm.sel && vm.range) {
      const k = [S.id, S.cmpId, S.key, S.pat, S.patOcc].join('|');
      if (k !== renderCompare._k) {
        renderCompare._k = k;
        requestAnimationFrame(() => {
          const a = $('neck') && $('neck').closest('.neck-scroll'), b = $('cmpNeckWrap');
          if (!a || a.scrollWidth <= a.clientWidth + 4) return;
          // the fret numbers under the neck give the spot: start half a fret before the pattern
          const svg = $('neck'), vb = svg.viewBox.baseVal, want = String(Math.max(0, vm.range[0] - 1));
          const t = Array.from(svg.querySelectorAll('text')).find((e) => e.textContent === want && +e.getAttribute('y') > 230);
          const x = vm.range[0] <= 1 || !t || !vb || !vb.width ? 0 : Math.max(0, (+t.getAttribute('x') - vb.x) / vb.width * svg.getBoundingClientRect().width - 6);
          a.scrollLeft = x; if (b) b.scrollLeft = x;
        });
      }
    }
    const box = $('cmpPanel'), leg = $('cmpLegend');
    if (!box || !leg || box.hidden) return;
    const entry = vm.entry, names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    // the keys: the top scale's, and the second's (the same key, or any other: the one with the very same notes is marked)
    const rel = (() => { const q = cmpQuickList(entry)[1]; return q && q.id === S.cmpId ? +q.key : -1; })();
    $('cmpKeyA').innerHTML = options(names.map((n, i) => [i, n]), S.key);
    $('cmpKey').innerHTML = options([['same', 'Same key (' + names[S.key] + ')']].concat(names.map((n, i) => [i, n + (i === rel ? ' (same notes)' : '')])), S.cmpKey);
    // where on the neck: the whole neck, or one of the top scale's patterns (the second neck shows the same frets)
    const pats = vm.pats || [];
    $('cmpPat').innerHTML = options([['all', 'Whole neck']].concat(pats.map((pp, i) => [i, pp.label.split(' · ')[0] + (pp.label.split(' · ')[1] ? ' · ' + pp.label.split(' · ')[1] : '')])), S.pat);
    // the list: tick two scales; the first is the top neck, the second the neck under it
    const ticked = [S.id, S.cmpId].filter((id) => id && ENTRIES.some((e) => e.id === id && e.kind === 'scale'));
    const full = ticked.length >= 2;
    const groups = [];
    ENTRIES.filter((e) => e.kind === 'scale' && e.name !== 'Chromatic').forEach((e) => {
      let g = groups.find((x) => x.name === e.group);
      if (!g) groups.push((g = { name: e.group, list: [] }));
      g.list.push(e);
    });
    const chip = (e) => {
      const on = ticked.includes(e.id), which = e.id === S.id ? 'top' : e.id === S.cmpId ? 'below' : '';
      return `<button type="button" class="cmptick" role="checkbox" aria-checked="${on}" data-cmptick="${e.id}"${!on && full ? ' aria-disabled="true" title="Two scales at most: untick one first"' : ''}><span class="box" aria-hidden="true"></span><span class="nm">${esc(e.name)}</span>${which ? `<small>${which === 'top' ? 'top neck' : 'under it'}</small>` : `<span class="fm">${esc(e.f.split(' ').map(fmtLabel).join(' '))}</span>`}</button>`;
    };
    $('cmpTicks').innerHTML = groups.map((g, gi) => (gi === 0 ? `<div class="cmpticks">${g.list.map(chip).join('')}</div>`
      : `<details class="cmpmore"${g.list.some((e) => ticked.includes(e.id)) ? ' open' : ''}><summary>${esc(g.name)}</summary><div class="cmpticks">${g.list.map(chip).join('')}</div></details>`)).join('');
    const th = $('cmpTickHint');
    if (th && !th.classList.contains('flash')) th.textContent = full ? 'Two scales ticked. Untick one to pick another.' : ticked.length === 1 ? 'Tick a second scale to compare.' : 'Tick two scales.';
    $('cmpKeyRow').hidden = !S.cmpId;
    qsa(document, '[data-cmpview]').forEach((b) => b.setAttribute('aria-pressed', String((b.getAttribute('data-cmpview') === 'one') === !!S.cmpJoin)));
    if (vm.cmpPaused || !vm.cmp) {
      $('cmpTitle').textContent = 'Compare two scales';
      $('cmpMeta').textContent = '';
      leg.innerHTML = vm.cmpPaused ? '<p>The second scale is hidden while a chord is shown on the neck. Tap the chord again to clear it, and the comparison comes back.</p>' : '';
      leg.hidden = !vm.cmpPaused;
      return;
    }
    const A = vm.pat, B = vm.cmp.pat, join = vm.cmp.join;
    const nameA = A.rootName + ' ' + entry.name, nameB = B.rootName + ' ' + vm.cmp.entry.name;
    $('cmpTitle').textContent = join ? nameA + ' and ' + nameB : nameB;
    $('cmpMeta').textContent = join ? 'Both scales on the neck above' : B.notes.length + ' notes · ' + vm.cmp.entry.f.split(' ').map(fmtLabel).join(' ') + (vm.sel ? ' · same frets as ' + vm.sel.label.split(' · ')[0] + ' above' : '');
    const pcA = A.notes.map((n) => n.pc), pcB = B.notes.map((n) => n.pc);
    const both = A.notes.filter((n) => pcB.includes(n.pc)), onlyA = A.notes.filter((n) => !pcB.includes(n.pc)), onlyB = B.notes.filter((n) => !pcA.includes(n.pc));
    const list = (ns) => ns.map((n) => esc(n.name)).join(' ');
    // each note of the first scale and the note of the second that replaces it, a semitone away
    const used = new Set(), pairs = [];
    onlyA.forEach((a) => {
      const b = onlyB.find((n) => !used.has(n.pc) && (((n.pc - a.pc) % 12) + 12) % 12 === 11) || onlyB.find((n) => !used.has(n.pc) && (((n.pc - a.pc) % 12) + 12) % 12 === 1);
      if (b) { used.add(b.pc); pairs.push(esc(a.name) + ' → ' + esc(b.name)); }
    });
    const sameRoot = A.notes[0].pc === B.notes[0].pc;
    let t = '<div class="cmpkey"><span><i class="k both"></i>In both</span>'
      + `<span><i class="k a"></i>Only in ${esc(nameA)}${join ? '' : ' (top neck)'}</span>`
      + `<span><i class="k ${join ? 'b' : 'b2'}"></i>Only in ${esc(nameB)}${join ? '' : ' (this neck)'}</span>`
      + `<span><i class="k r"></i>${join && !sameRoot ? 'Home notes: ' + esc(A.rootName) + ' (amber dot), ' + esc(B.rootName) + ' (amber ring)' : 'Home note' + (sameRoot ? ': ' + esc(A.rootName) : 's') + ' (amber)'}</span></div>`;
    if (!onlyA.length && !onlyB.length) {
      t += `<p><b>Same notes, different home.</b> ${esc(nameA)} and ${esc(nameB)} share all ${A.notes.length} notes. What changes is the note that feels like home: ${esc(A.rootName)} for ${esc(nameA)}, ${esc(B.rootName)} for ${esc(nameB)}. Play the same shapes, and start and end your phrases on the home note of the one you want.</p>`;
    } else {
      t += `<p><b>${both.length} note${both.length === 1 ? '' : 's'} in both</b>${both.length ? ' (' + list(both) + ')' : ''}: they sound right over either scale.`
        + (onlyA.length ? ` <b>${list(onlyA)}</b> ${onlyA.length === 1 ? 'is' : 'are'} only in ${esc(nameA)}` : '')
        + (onlyB.length ? `${onlyA.length ? ';' : ''} <b>${list(onlyB)}</b> ${onlyB.length === 1 ? 'is' : 'are'} only in ${esc(nameB)}` : '') + '.</p>';
      if (pairs.length) t += `<p>To move from one to the other, change ${pairs.join(' · ')}. Each is one fret on the same string.</p>`;
      t += `<p>Improvising between them: the blue notes are safe all the time. When the music leans to ${esc(nameA)}, play its cream notes; when it leans to ${esc(nameB)}, play the cream ${join ? 'rings' : 'notes of the second neck'} instead.</p>`;
    }
    t += '<div class="cmpacts"><button type="button" class="tapbtn key lssmall" data-cmpplay>Hear both</button><button type="button" class="tapbtn lssmall" data-cmpswap>Swap them</button></div>';
    leg.hidden = false;
    leg.innerHTML = t;
  }
  // play the first scale up an octave, then the second, lighting their notes on the neck
  function playCompare() {
    if (busy || PL.on) return;
    const vm = current();
    if (!vm.cmp) return;
    const st = noteStep();
    let t = 0;
    [[vm.pat, vm.entry], [vm.cmp.pat, vm.cmp.entry]].forEach(([P, E], k) => {
      const rootPc = P.notes[0].pc, base = 48 + ((((rootPc - 48) % 12) + 12) % 12);
      const up = P.notes.map((n) => base + n.semis).sort((a, b) => a - b).concat([base + 12]);
      up.forEach((m, i) => {
        const note = P.notes.find((n) => n.pc === m % 12);
        pluck(m, t + i * st * 1.4, Math.max(0.5, st * 3));
        light((t + i * st * 1.4) * 1000, st * 1300, (el) => (attr(el, 'data-pc') === m % 12 ? 'lit' : ''), note.name, P.rootName + ' ' + E.name);
      });
      t += up.length * st * 1.4 + (k === 0 ? 0.7 : 0);
    });
    busy = true;
    syncTransport();
    setTimeout(() => { busy = false; clearLit(); syncTransport(); }, (t + 0.8) * 1000);
  }
  // the Compare page opens: two necks, a scale on top (the library's, if it is a scale) and a partner under it
  function cmpEnter() {
    S.cmpOn = true;
    S.cmpJoin = false;
    let e = ENTRIES.find((x) => x.id === S.id);
    if (!e || e.kind !== 'scale') { S.id = scaleId('Minor pentatonic') || ENTRIES[0].id; e = ENTRIES.find((x) => x.id === S.id); }
    if (!ENTRIES.some((x) => x.id === S.cmpId && x.kind === 'scale') || S.cmpId === S.id) { const q0 = cmpQuickList(e)[0]; S.cmpId = q0 ? q0.id : scaleId('Natural minor (Aeolian)'); S.cmpKey = q0 ? q0.key : 'same'; }
    S.chord = 'none'; S.cx = null;
  }
  function cmpClick(t) {
    if (t.closest('#cmpShow')) { cmpEnter(); render(); return true; }
    const tk = t.closest('[data-cmptick]');
    if (tk) {
      const id = tk.getAttribute('data-cmptick');
      const hasB = !!S.cmpId && ENTRIES.some((e) => e.id === S.cmpId && e.kind === 'scale');
      if (id === S.cmpId) S.cmpId = '';
      else if (id === S.id) {
        // unticking the top scale: the second one moves up to the top neck (in its own key)
        if (!hasB) { const h = $('cmpTickHint'); if (h) h.textContent = 'This is the scale on the top neck. Tick another scale to compare with it, or pick a different top scale in the library.'; return true; }
        const keyB = S.cmpKey === 'same' ? S.key : +S.cmpKey;
        S.id = S.cmpId; S.key = keyB; S.cmpId = ''; S.cmpKey = 'same'; S.pat = 'all'; S.patOcc = 0;
      } else if (hasB) { const h = $('cmpTickHint'); if (h) { h.textContent = 'Two scales at most: untick one first.'; h.classList.add('flash'); clearTimeout(h._t); h._t = setTimeout(() => { h.classList.remove('flash'); try { render(); } catch (e) {} }, 2500); } return true; }
      else { S.cmpId = id; S.cmpKey = 'same'; }
      { const h = $('cmpTickHint'); if (h) { h.classList.remove('flash'); clearTimeout(h._t); } }
      S.chord = 'none'; S.cx = null;
      render();
      return true;
    }
    const q = t.closest('[data-cmpq]');
    if (q) {
      const [id, key] = q.getAttribute('data-cmpq').split('|');
      S.cmpId = id; S.cmpKey = key; S.chord = 'none'; S.cx = null;
      render();
      return true;
    }
    if (t.closest('[data-cmpplay]')) { playCompare(); return true; }
    if (t.closest('[data-cmpswap]')) {
      const e = ENTRIES.find((x) => x.id === S.cmpId);
      if (!e) return true;
      const keyB = S.cmpKey === 'same' ? S.key : +S.cmpKey;
      const oldId = S.id, oldKey = S.key;
      S.id = e.id; S.key = keyB; S.cmpId = oldId; S.cmpKey = keyB === oldKey ? 'same' : String(oldKey);
      S.pat = 'all'; S.pos = 'all'; S.chord = 'none'; S.cx = null;
      render();
      return true;
    }
    return false;
  }

  /* ---------- Auto: step through the patterns in time, so you can keep playing ---------- */
  const AUTO = { on: false, timer: 0, last: 0, beats: 0, step: 0, beat: -1, dir: 1 };
  const autoPats = (vm) => (vm.pats || []).map((p, i) => (p.occurrences.length ? i : -1)).filter((i) => i >= 0);
  function autoNext(list, cur) {
    const i = list.indexOf(cur);
    if (S.autoOrder === 'up') return list[(i + 1) % list.length];
    if (i + AUTO.dir >= list.length || i + AUTO.dir < 0) AUTO.dir = -AUTO.dir;
    return list[Math.max(0, Math.min(list.length - 1, i + AUTO.dir))];
  }
  function autoStart() {
    const vm = current();
    const list = autoPats(vm);
    if (vm.entry.kind === 'drop' || list.length < 2) return;
    if (S.pat === 'all' || list.indexOf(+S.pat) < 0) S.pat = String(list[0]);
    S.zoom = true;
    Object.assign(AUTO, { on: true, beats: 0, step: 0, beat: -1, dir: 1, last: performance.now() });
    audio();
    clearInterval(AUTO.timer);
    AUTO.timer = setInterval(autoTick, 25);
    render();
  }
  function autoStop() {
    if (!AUTO.on) return;
    AUTO.on = false;
    clearInterval(AUTO.timer);
    try { autoPaint(current()); } catch (e) {}
  }
  function autoTick() {
    if (!AUTO.on) return;
    const now = performance.now();
    AUTO.beats += ((now - AUTO.last) / 1000) * (songEff() / 60);
    AUTO.last = now;
    const per = Math.max(1, +S.autoBars || 2) * 4;
    const beat = Math.floor(AUTO.beats);
    if (beat !== AUTO.beat) {
      AUTO.beat = beat;
      if (S.autoClick) { const c = audio(); if (c) clickAt(c.currentTime + 0.01, beat % 4 === 0); }
      const step = Math.floor(beat / per);
      if (step !== AUTO.step) {
        AUTO.step = step;
        const vm = current(), list = autoPats(vm);
        if (vm.entry.kind === 'drop' || list.length < 2) { autoStop(); return; }
        const was = vm.sel && vm.sel.occurrences[vm.occ];
        S.pat = String(autoNext(list, +S.pat));
        S.zoom = true;
        // stay near where the hand is: the copy of the next pattern closest to this one
        const nxp = vm.pats[+S.pat];
        S.patOcc = 0;
        if (was && nxp) nxp.occurrences.forEach((o, i) => { if (Math.abs(o.min - was.min) < Math.abs(nxp.occurrences[S.patOcc].min - was.min)) S.patOcc = i; });
        render();
      }
    }
    const bar = $('autoProg');
    if (bar) bar.style.width = (((AUTO.beats % per) / per) * 100).toFixed(1) + '%';
    const left = per - (beat % per);
    const st = $('autoStatLeft');
    if (st) st.textContent = left === 1 ? 'next on the next beat' : 'next in ' + left + ' beats';
  }
  function autoPaint(vm) {
    const bar = $('autoBar');
    if (!bar) return;
    const list = vm.entry.kind === 'drop' ? [] : autoPats(vm);
    bar.hidden = list.length < 2;
    if (bar.hidden) { if (AUTO.on) autoStop(); return; }
    bar.classList.toggle('on', AUTO.on);
    const btn = $('autoBtn');
    btn.setAttribute('aria-pressed', String(AUTO.on));
    btn.textContent = AUTO.on ? 'Stop auto' : 'Auto';
    $('autoBars').value = String(S.autoBars);
    $('autoOrder').value = S.autoOrder;
    $('autoClick').checked = !!S.autoClick;
    const stat = $('autoStat');
    if (!AUTO.on) {
      stat.innerHTML = `Shows each ${list.length > 0 && vm.pats[list[0]].label.indexOf('Pattern') === 0 ? 'pattern' : 'neck section'} in turn, in time with the song tempo, so you can keep playing.`;
      return;
    }
    const cur = +S.pat, p = vm.pats[cur];
    const save = AUTO.dir;
    const nx = autoNext(list, cur);
    AUTO.dir = save;
    const q = vm.pats[nx], o = q && q.occurrences[0];
    stat.innerHTML = `<b>${esc(p ? p.label : '')}</b> (${list.indexOf(cur) + 1} of ${list.length}) · next: ${esc(q ? q.label : '')}${o ? ', frets ' + o.min + '–' + o.max : ''} · <span id="autoStatLeft"></span>`;
  }

  /* ---------- playback ---------- */
  let busy = false;
  let busyTimer = 0;
  // a list played up, then back down to where it started (the top note once)
  const upDown = (list) => list.concat(list.slice(0, -1).reverse());
  function playCurrent() {
    if (busy || PL.on) return;
    const vm = current();
    let end = 0;
    if (vm.entry.kind === 'drop') {
      const v = vm.shown[0];
      if (!v) return;
      const midis = v.strings.map((s, i) => midiFor(s, v.frets[i]));
      // strum it, then play it note by note, up and back down
      const order = upDown(midis.map((m, i) => i));
      midis.forEach((m, i) => pluck(m, i * 0.07, 2.2));
      const st = noteStep();
      order.forEach((i, k) => pluck(midis[i], 2.0 + k * st, Math.max(0.5, st * 3)));
      end = 2.0 + order.length * st + 1;
      const same = (i) => (el) => (attr(el, 'data-s') === v.strings[i] && attr(el, 'data-f') === v.frets[i] ? 'lit' : '');
      v.tones.forEach((tone, i) => light(i * 70, 1900 - i * 70, same(i), tone.name, fmtLabel(tone.label)));
      order.forEach((i, k) => light(2000 + k * st * 1000, st * 930, same(i), v.tones[i].name, fmtLabel(v.tones[i].label)));
    } else if (vm.sel) {
      // a chosen pattern plays as a sequence: lowest note to highest and back down, even when a chord is highlighted on it
      const seen = new Set();
      const up = vm.patDots
        .slice()
        .sort((a, b) => midiFor(a.s, a.f) - midiFor(b.s, b.f) || a.s - b.s)
        .filter((d) => {
          const m = midiFor(d.s, d.f);
          if (seen.has(m)) return false;
          seen.add(m);
          return true;
        });
      const seq = upDown(up);
      const st = noteStep();
      seq.forEach((d, i) => {
        pluck(midiFor(d.s, d.f), i * st, Math.max(0.5, st * 3));
        const pick = (el) => (attr(el, 'data-s') === d.s && attr(el, 'data-f') === d.f ? 'lit' : attr(el, 'data-pc') === d.note.pc ? 'echo' : '');
        light(i * st * 1000, st * 900, pick, d.note.name, fmtLabel(d.note.label));
      });
      end = seq.length * st + 0.8;
    } else if (vm.chord) {
      let prev = 48 + ((((vm.chord.tones[0].pc - 48) % 12) + 12) % 12) - 1;
      const midis = vm.chord.tones.map((t) => {
        let m = prev + 1;
        while (m % 12 !== t.pc) m++;
        prev = m;
        return m;
      });
      // strum the chord, then its notes one by one: up to the octave and back down
      const tones = vm.chord.tones.slice();
      const oct = midis[0] + 12;
      const upList = midis.map((m, i) => ({ m, t: tones[i] })).concat(oct > midis[midis.length - 1] ? [{ m: oct, t: tones[0] }] : []);
      const seq = upDown(upList);
      midis.forEach((m, i) => pluck(m, i * 0.07, 2.2));
      const st = noteStep();
      seq.forEach((n, k) => pluck(n.m, 2.0 + k * st, Math.max(0.5, st * 3)));
      end = 2.0 + seq.length * st + 1;
      const pickFor = (m, pc) => (el) => (attr(el, 'data-midi') === m ? 'lit' : attr(el, 'data-pc') === pc ? 'echo' : '');
      tones.forEach((t, i) => light(i * 70, 1900 - i * 70, pickFor(midis[i], t.pc), t.name, fmtLabel(t.label)));
      seq.forEach((n, k) => light(2000 + k * st * 1000, st * 930, pickFor(n.m, n.t.pc), n.t.name, fmtLabel(n.t.label)));
    } else {
      const rootPc = vm.pat.notes[0].pc;
      const base = 48 + ((((rootPc - 48) % 12) + 12) % 12);
      const up = vm.pat.notes.map((n) => base + n.semis).sort((a, b) => a - b);
      up.push(base + 12);
      const seq = upDown(up);
      const st = noteStep();
      seq.forEach((m, i) => pluck(m, i * st, Math.max(0.5, st * 3)));
      end = seq.length * st + 0.8;
      seq.forEach((m, i) => {
        const note = vm.pat.notes.find((n) => n.pc === m % 12);
        const pick = (el) => (attr(el, 'data-midi') === m ? 'lit' : attr(el, 'data-pc') === m % 12 ? 'echo' : '');
        light(i * st * 1000, st * 900, pick, note.name, fmtLabel(note.label));
      });
    }
    busy = true;
    $('playBtn').innerHTML = 'Playing…';
    syncTransport();
    setTimeout(() => {
      busy = false;
      clearLit();
      $('playBtn').innerHTML = PLAY_HTML;
      syncTransport();
    }, end * 1000);
  }

  /* ---------- Progression workspace: arrange chords, set tempo and speed, play ---------- */
  const P = cleanProg((() => {
    try { return JSON.parse(localStorage.getItem('fretboard-prog') || 'null'); } catch (e) { return null; }
  })());
  const saveProg = () => {
    try { localStorage.setItem('fretboard-prog', JSON.stringify(P)); } catch (e) {}
  };
  // playback state (not saved)
  const PL = { on: false, idx: 0, next: 0, beat: 0, events: [], steps: [], active: -1, timer: 0, ended: false, endAt: 0, out: null };
  // the "add any chord" picker
  const ARPS = ENTRIES.filter((e) => e.kind === 'arp');
  const PK = { root: 0, q: 0, chord: null, list: [], forced: undefined, bass: -1 };
  let progVisible = false, flashTimer = 0, flashText = '', clearArmed = 0;
  const taps = [];
  const SPEED_LABEL = { 0.5: '½×', 0.75: '¾×', 1: '1×', 1.5: '1.5×', 2: '2×' };

  const beatSec = () => 60 / (P.bpm * P.speed);

  /* ---------- one song tempo: the fretboard, the strumming patterns, the progression, the Studio and the scale map all play at it ---------- */
  const songEff = () => P.bpm * P.speed;              // what you actually hear (tempo x speed)
  const noteStep = () => 60 / songEff() / 2;          // an 8th note at the song tempo
  const ST_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 3h6l4 18H5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 15l5-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M7.5 16.5h9" stroke="currentColor" stroke-width="1.4" opacity="0.6"/></svg>';
  function songTempoInner(kind) {
    if (kind === 'mini') {
      return `<span class="st-ico" aria-hidden="true">${ST_ICON}</span>`
        + `<button type="button" class="st-b" data-st="down" aria-label="Song tempo slower" title="Slower (Shift: by 5)">−</button>`
        + `<label class="st-val" title="Type a tempo (40 to 220) and press Enter"><input type="number" class="st-num" data-stnum min="40" max="220" step="1" inputmode="numeric" value="${P.bpm}" aria-label="Song tempo in BPM"><span>BPM</span></label>`
        + `<button type="button" class="st-b" data-st="up" aria-label="Song tempo faster" title="Faster (Shift: by 5)">+</button>`;
    }
    return `<span class="st-lbl">${ST_ICON}<span>Song tempo</span></span>`
      + `<span class="st-ctl"><button type="button" class="st-b" data-st="down" aria-label="Slower by 1 BPM" title="Slower (Shift: by 5)">−</button>`
      + `<input type="range" class="st-range" data-strange min="40" max="220" step="1" value="${P.bpm}" aria-label="Song tempo in beats per minute">`
      + `<button type="button" class="st-b" data-st="up" aria-label="Faster by 1 BPM" title="Faster (Shift: by 5)">+</button>`
      + `<label class="st-val" title="Type a tempo (40 to 220) and press Enter"><input type="number" class="st-num" data-stnum min="40" max="220" step="1" inputmode="numeric" value="${P.bpm}" aria-label="Song tempo in BPM"><span>BPM</span></label></span>`
      + `<button type="button" class="tapbtn st-tap" data-st="tap" title="Tap along in time to set the tempo">Tap</button>`
      + `<span class="st-speed"><span class="st-sub">Speed</span><span class="seg" role="group" aria-label="Playback speed">${SPEEDS.map((v) => `<button type="button" data-stspeed="${v}" aria-pressed="${v === P.speed}">${SPEED_LABEL[v]}</button>`).join('')}</span></span>`
      + `<small class="st-note"><span class="st-eff">${P.speed === 1 ? '' : SPEED_LABEL[P.speed] + ' speed: you hear ' + Math.round(songEff()) + ' BPM. '}</span>Shared by every station: change it here and the whole song follows.</small>`;
  }
  const songTempoHtml = (kind) => `<div class="songtempo${kind === 'mini' ? ' mini' : ''}" data-songtempo="${kind}" role="group" aria-label="Song tempo, shared by every station">${songTempoInner(kind)}</div>`;
  // fill empty slots once, then update the numbers in place (so a slider being dragged, or a focused button, is never replaced)
  function paintTempo() {
    qsa(document, '[data-songtempo]').forEach((el) => {
      const kind = el.getAttribute('data-songtempo');
      if (!el.querySelector('.st-val')) el.innerHTML = songTempoInner(kind);
      const v = el.querySelector('[data-stnum]');
      if (v && document.activeElement !== v) v.value = String(P.bpm);
      const r = el.querySelector('[data-strange]');
      if (r && +r.value !== P.bpm) r.value = P.bpm;
      qsa(el, '[data-stspeed]').forEach((b) => b.setAttribute('aria-pressed', String(+b.getAttribute('data-stspeed') === P.speed)));
      const ef = el.querySelector('.st-eff');
      if (ef) ef.textContent = P.speed === 1 ? '' : SPEED_LABEL[P.speed] + ' speed: you hear ' + Math.round(songEff()) + ' BPM. ';
      el.classList.toggle('slow', P.speed !== 1);
    });
  }
  // everything that shows or plays the tempo catches up
  function songTempoChanged() {
    paintTempo();
    try {
      const beats = P.slots.reduce((a, s) => a + s.beats, 0), eff = songEff(), n = P.slots.length;
      const ps = $('progSum');
      if (ps && n) ps.textContent = n + (n === 1 ? ' chord' : ' chords') + ' · ' + beats + ' beats · ' + (beats % 4 === 0 ? beats / 4 + (beats === 4 ? ' bar' : ' bars') : 'about ' + (beats / 4).toFixed(1) + ' bars') + ' · ' + Math.round((beats * 60) / eff) + ' s at ' + Math.round(eff) + ' BPM';
      const sp = $('secPlaySum');
      if (sp) sp.textContent = P.bpm + ' BPM · ' + SPEED_LABEL[P.speed] + (P.loop ? ' · loop' : '') + (P.click ? ' · click' : '');
    } catch (e) {}
    try { imSave(); imRetime(); } catch (e) {}
    try { syncDock(); } catch (e) {}
  }
  function setSongTempo(bpm, speed) {
    const nb = bpm === null || bpm === undefined ? P.bpm : Math.max(40, Math.min(220, Math.round(+bpm || P.bpm)));
    const ns = speed === null || speed === undefined || SPEEDS.indexOf(speed) < 0 ? P.speed : speed;
    if (nb === P.bpm && ns === P.speed) { paintTempo(); return; }
    P.bpm = nb; P.speed = ns;
    saveProg();
    songTempoChanged();
  }
  let tempoQueued = false;
  const tempoSoon = () => { if (tempoQueued) return; tempoQueued = true; setTimeout(() => { tempoQueued = false; songTempoChanged(); }, 0); };
  function tempoClick(t, e) {
    const b = t.closest('[data-st],[data-stspeed]');
    if (!b || !b.closest('[data-songtempo]')) return false;
    const sp = b.getAttribute('data-stspeed');
    if (sp) { setSongTempo(null, +sp); return true; }
    const a = b.getAttribute('data-st');
    if (a === 'down' || a === 'up') setSongTempo(P.bpm + (a === 'up' ? 1 : -1) * (e && e.shiftKey ? 5 : 1));
    else if (a === 'tap') {
      taps.push(Date.now());
      if (taps.length > 8) taps.shift();
      const v = tempoFromTaps(taps);
      if (v) setSongTempo(v);
    }
    return true;
  }
  document.addEventListener('input', (e) => {
    const r = e.target && e.target.closest && e.target.closest('[data-strange]');
    if (!r) return;
    P.bpm = Math.max(40, Math.min(220, Math.round(+r.value || 96)));
    saveProg();
    paintTempo();
  });
  document.addEventListener('change', (e) => {
    const r = e.target && e.target.closest && e.target.closest('[data-strange]');
    if (r) songTempoChanged();
    // a typed tempo counts when you press Enter or leave the box
    const nb = e.target && e.target.closest && e.target.closest('[data-stnum]');
    if (nb) { const v = parseInt(nb.value, 10); if (Number.isFinite(v)) setSongTempo(v); nb.value = String(P.bpm); paintTempo(); }
  });
  document.addEventListener('keydown', (e) => {
    const nb = e.target && e.target.closest && e.target.closest('[data-stnum]');
    if (!nb) return;
    if (e.key === 'Enter') { e.preventDefault(); nb.blur(); }
    else if (e.key === 'Escape') { nb.value = String(P.bpm); nb.blur(); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setSongTempo(P.bpm + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 5 : 1)); nb.value = String(P.bpm); }
  });
  document.addEventListener('focusin', (e) => { const nb = e.target && e.target.closest && e.target.closest('[data-stnum]'); if (nb) { try { nb.select(); } catch (er) {} } });
  document.addEventListener('focusout', (e) => { const nb = e.target && e.target.closest && e.target.closest('[data-stnum]'); if (nb) { const v = parseInt(nb.value, 10); if (Number.isFinite(v) && v !== P.bpm) setSongTempo(v); nb.value = String(P.bpm); } });
  const slotName = (sl) => sl.name + (sl.roman ? ' (' + sl.roman + ')' : '');
  function say(msg) {
    const m = $('progMsg');
    if (m) m.textContent = msg;
  }
  function shapeOf(sl) {
    if (!sl.frets) return null;
    const k = sl.frets.join(',');
    const hit = chordShapes(sl.tones, 4, sl.bass).all.find((c) => c.frets.join(',') === k);
    if (hit) return hit;
    const fr = sl.frets.filter((f) => f > 0);
    return { frets: sl.frets, min: fr.length ? Math.min.apply(null, fr) : 0, max: fr.length ? Math.max.apply(null, fr) : 0, barre: null, inversion: false };
  }
  function clickAt(when, accent) {
    const c = audio();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.value = accent ? 1500 : 1000;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(accent ? 0.14 : 0.09, when + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);
    o.connect(g);
    g.connect(PL.out || busNode(c));
    o.start(when);
    o.stop(when + 0.08);
  }
  // hear one chord of the progression, once, as a strum
  function auditionSlot(sl) {
    if (sl.frets) strumShape({ frets: sl.frets }, sl.tones);
    else slotMidis(sl).forEach((m, k) => pluck(m, k * STRUM_GAP, 2.0));
  }
  function lightSlot(sl, dur) {
    if (!sl.frets) return;
    let k = 0;
    sl.frets.forEach((f, s) => {
      if (f < 0) return;
      light(k++ * 45, Math.max(250, Math.min(1400, dur * 900)), (el) => (attr(el, 'data-s') === s && attr(el, 'data-f') === f ? 'lit' : ''), sl.name, sl.roman ? fmtLabel(sl.roman) : '');
    });
  }

  function syncTransport() {
    ['progPlay', 'strumPlay'].forEach((id) => {
      const b = $(id);
      if (!b) return;
      b.innerHTML = PL.on ? STOP_HTML : PLAY_HTML;
      b.disabled = !PL.on && (!P.slots.length || busy);
      b.setAttribute('aria-pressed', String(PL.on));
      if (id === 'strumPlay') b.title = P.slots.length ? 'Play your progression with this pattern' : 'Add chords on the Chords page first, then play them here with this pattern';
    });
    const pb = $('playBtn');
    if (pb) pb.disabled = busy || PL.on;
    syncDock();
  }
  function syncDock() {
    const d = $('dock');
    if (!d) return;
    const n = P.slots.length;
    const one = typeof LAYOUT !== 'undefined' && LAYOUT === 'one';
    let studio = false;
    try { studio = !one && TAB === 'improv'; } catch (e) { studio = false; }   // TAB is set up later during start-up
    const show = studio || ((one || n > 0) && !progVisible);
    d.hidden = !show;
    if (d.classList) d.classList.toggle('studio', studio);
    d.setAttribute('aria-label', studio ? 'Studio player' : 'Progression player');
    if (root && root.classList) root.classList.toggle('hasdock', show);
    const act = PL.on && PL.active >= 0 ? P.slots[PL.active] : null;
    const tc = $('tabProgCount');
    if (tc) tc.textContent = n ? String(n) : '';
    if (studio) {
      let lbl = 'Studio · play your melody';
      try {
        const bars = imBars(), c = IM.cursor || 0;
        const bi = (IMP.on || IREC.on) && IMP.lastBar >= 0 ? IMP.lastBar : bars.findIndex((b) => c >= b.start && c < b.start + b.steps);
        if (IREC.on) lbl = 'Recording · bar ' + (Math.max(0, IREC.lastBar) + 1);
        else if (IMP.on && bars[bi]) lbl = 'Studio · bar ' + (bi + 1) + ' · ' + bars[bi].name;
        else if (bars[bi]) lbl = 'Studio · from bar ' + (bi + 1);
      } catch (e) {}
      $('dockGo').textContent = flashText || lbl;
    } else
    $('dockGo').textContent = flashText || (act ? 'Playing ' + act.name : 'Progression · ' + n + (n === 1 ? ' chord' : ' chords'));
    const strip = $('dockStrip');
    if (strip) {
      strip.hidden = !one;
      if (one) {
        const key = 'k:' + P.slots.map((s, i) => s.name + s.beats + (i === PL.active && PL.on ? '*' : '')).join('|');
        if (strip.getAttribute('data-key') !== key) {
          strip.setAttribute('data-key', key);
          strip.innerHTML = n
            ? P.slots.map((s, i) => `<button type="button" class="dchip${i === PL.active && PL.on ? ' playing' : ''}" data-dhear="${i}" title="Hear ${esc(s.name)}"><b>${esc(s.name)}</b><small>${s.beats}</small></button>`).join('')
            : '<span class="dempty">Press + on any chord to add it here</span>';
          strip.scrollLeft = strip.scrollWidth;
        }
      }
    }
    const dp = $('dockPlay');
    if (studio) { dp.innerHTML = IMP.on || IREC.on ? STOP_HTML : PLAY_HTML; dp.disabled = false; return; }
    dp.innerHTML = PL.on ? STOP_HTML : PLAY_HTML;
    dp.disabled = !PL.on && busy;
  }
  function flash(text) {
    flashText = text;
    syncDock();
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { flashText = ''; syncDock(); }, 1800);
  }


  /* ==================== MIDI for your DAW: sketch an idea here, finish it in Ableton, Logic, FL Studio… ==================== */
  const MX = { held: false, bass: true, reps: 1, solo: true, chords: true, open: '' };
  try { const sv = JSON.parse(localStorage.getItem('fretboard-midi') || 'null'); if (sv) Object.assign(MX, { held: !!sv.held, bass: sv.bass !== false, reps: [1, 2, 4].includes(sv.reps) ? sv.reps : 1, solo: sv.solo !== false, chords: sv.chords !== false }); } catch (e) {}
  const mxSave = () => { try { localStorage.setItem('fretboard-midi', JSON.stringify({ held: MX.held, bass: MX.bass, reps: MX.reps, solo: MX.solo, chords: MX.chords })); } catch (e) {} };
  const inClaudeView = () => !!(window.claude && window.claude.use);
  const midiName = (s) => String(s || 'idea').replace(/♯/g, '#').replace(/♭/g, 'b').replace(/°/g, 'dim').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim().slice(0, 60) || 'idea';
  function renderMidiBox(kind) {
    const box = $(kind === 'im' ? 'midiIm' : 'midiProg');
    const btn = $(kind === 'im' ? 'midiImBtn' : 'midiProgBtn');
    if (btn) btn.setAttribute('aria-expanded', String(MX.open === kind));
    if (!box) return;
    box.hidden = MX.open !== kind;
    if (box.hidden) { box.innerHTML = ''; return; }
    const ck = (id, on, label) => `<label class="check"><input type="checkbox" data-mx="${id}"${on ? ' checked' : ''}> ${label}</label>`;
    const seg2 = `<div class="field"><span>Chords</span><div class="seg">${[['played', 'As played (strumming pattern)'], ['held', 'Held, one block per chord']].map(([v, l]) => `<button type="button" data-mxheld="${v}" aria-pressed="${(v === 'held') === MX.held}">${l}</button>`).join('')}</div></div>`;
    const bpm = kind === 'im' ? IM.bpm : P.bpm;
    const parts = kind === 'im' ? 'Studio tracks, chords and bass' : 'chords and bass';
    box.innerHTML = `<h3>MIDI for your DAW</h3>`
      + `<div class="row">${kind === 'im' ? ck('solo', MX.solo, 'My Studio tracks (' + IM.tracks.filter((tr) => tr.notes.length && !tr.mute).length + ')') + ck('chords', MX.chords, 'Backing chords') : ''}${seg2}${ck('bass', MX.bass, kind === 'im' ? 'Backing bass (the roots)' : 'Bass line (the roots)')}`
      + (kind === 'prog' ? `<label class="field"><span>Times through</span><select data-mxreps>${[1, 2, 4].map((n) => `<option value="${n}"${MX.reps === n ? ' selected' : ''}>${n === 1 ? 'Once' : n === 2 ? 'Twice' : '4 times'}</option>`).join('')}</select></label>` : '') + `</div>`
      + `<div class="midigo"><button type="button" class="tapbtn strong" data-mxgo="${kind}">Download the MIDI file</button><button type="button" class="tapbtn" data-mxclose>Close</button></div>`
      + `<p>A standard MIDI file with your ${parts}: drag it into Ableton, Logic, FL Studio, Cubase, Reaper, GarageBand or any other DAW. Inside: the tempo (${bpm} BPM), the time signature, the key, every chord name as a marker on the timeline, and one track per part with guitar and bass sounds you can swap for your own instruments.</p>`
      + (inClaudeView() ? `<p>In this preview the file comes inside a .zip, because the Claude app only saves some kinds of file: unzip it, then drag the .mid into your DAW. On your own hosted site it downloads as a .mid straight away.</p>` : '');
  }
  function progSong() {
    if (!P.slots.length) return null;
    const chords = []; let at = 0;
    for (let r = 0; r < MX.reps; r++) P.slots.forEach((s) => { chords.push({ name: s.name, tones: s.tones, beats: s.beats, frets: s.frets, bass: s.bass, style: s.style || P.style, at }); at += s.beats; });
    const parts = chordParts(chords, P.bpm, { held: MX.held, style: P.style });
    const key = AN && AN.key ? { tonic: AN.key.tonic, mode: AN.key.mode } : null;
    const tracks = [{ name: 'Chords', channel: 0, program: 25, notes: parts.chords }];
    if (MX.bass) tracks.push({ name: 'Bass', channel: 2, program: 33, notes: parts.bass });
    const nm = P.slots.slice(0, 8).map((s) => s.name).join(' ') + (P.slots.length > 8 ? ' etc' : '');
    return { file: midiName(nm + ' ' + P.bpm + 'bpm') + '.mid', song: { name: nm, bpm: P.bpm, key, beatsPerBar: P.slots.every((s) => s.beats === 3 || s.beats === 6) ? 3 : 4, markers: parts.markers, tracks } };
  }
  function studioSong() {
    const bars = imBars();
    if (!bars.length) return null;
    const style = IM.style === 'off' ? 'hold' : IM.style === 'hold' ? 'hold' : null;
    const chords = bars.map((b) => ({ name: b.name, tones: b.tones, beats: b.beats, frets: b.frets, bass: b.bass, style: style || (IM.style === 'mine' ? (b.style || P.style) : 'strum'), at: b.start / IM.grid }));
    const parts = chordParts(chords, IM.bpm, { held: MX.held });
    const k = imKeyMode();
    const tracks = [];
    const CH = [1, 3, 4, 5, 6, 7, 8, 10];
    if (MX.solo) IM.tracks.forEach((tr, i) => { if (!tr.notes.length || tr.mute) return; tracks.push({ name: tr.name, channel: CH[i % CH.length], program: tr.kind === 'bass' ? 33 : tr.kind === 'chords' ? 25 : 27, notes: tr.notes.map((n) => ({ tick: n.step * MIDI_PPQ / IM.grid, dur: Math.max(30, n.len * MIDI_PPQ / IM.grid - 12), midi: n.midi, vel: Math.round((n.v || 0.8) * 120) })) }); });
    if (MX.chords) tracks.push({ name: 'Chords', channel: 0, program: 25, notes: parts.chords });
    if (MX.bass) tracks.push({ name: 'Bass', channel: 2, program: 33, notes: parts.bass });
    if (!tracks.length) return null;
    const nm = (IM.name || '').trim() || 'Studio melody';
    return { file: midiName(nm + ' ' + IM.bpm + 'bpm') + '.mid', song: { name: nm, bpm: IM.bpm, key: { tonic: k.tonic, mode: k.mode }, markers: parts.markers, tracks } };
  }
  // in the Claude app: the page may only offer some file types, so the .mid travels in a .zip; anywhere else: a plain download
  async function saveMidi(file, bytes, msg) {
    if (inClaudeView()) {
      let dl = null;
      try { dl = await window.claude.use('downloads'); } catch (e) { dl = null; }
      if (dl) {
        try { await dl.save({ filename: file.replace(/\.mid$/, '') + '.zip', data: zipStore([{ name: file, data: bytes }]) }); msg('Saved ' + file + ' (inside a .zip). Unzip it and drag the .mid into your DAW.'); }
        catch (e) { const c = e && e.code; msg(c === 'declined' ? 'Download cancelled.' : c === 'rate_limited' ? 'One moment: a download is already waiting for your answer.' : c === 'host_unavailable' ? 'This app cannot save files. Open the page in a browser or on a computer to download it.' : 'Downloads are not available in this view. On your own hosted site the button downloads the .mid directly.'); }
        return;
      }
    }
    try {
      const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/midi' }));
      const a = document.createElement('a'); a.href = url; a.download = file; a.addEventListener('click', (ev) => ev.stopPropagation()); document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
      msg('Downloaded ' + file + '. Drag it into your DAW.');
    } catch (e) { msg('This browser could not save the file.'); }
  }
  function midiClick(t) {
    const ob = t.closest('#midiProgBtn, #midiImBtn');
    if (ob) { const k = ob.id === 'midiImBtn' ? 'im' : 'prog'; MX.open = MX.open === k ? '' : k; renderMidiBox('prog'); renderMidiBox('im'); return true; }
    if (t.closest('[data-mxclose]')) { MX.open = ''; renderMidiBox('prog'); renderMidiBox('im'); return true; }
    const hb = t.closest('[data-mxheld]');
    if (hb) { MX.held = hb.getAttribute('data-mxheld') === 'held'; mxSave(); renderMidiBox(MX.open); return true; }
    const go = t.closest('[data-mxgo]');
    if (go) {
      const kind = go.getAttribute('data-mxgo');
      const s = kind === 'im' ? studioSong() : progSong();
      const msg = kind === 'im' ? (m) => { say(m); irSay(m); } : (m) => say(m);
      if (!s) { msg(kind === 'im' ? 'Nothing to export yet: add notes, or tick Chords or Bass.' : 'Add some chords first.'); return true; }
      saveMidi(s.file, midiFile(s.song), msg);
      return true;
    }
    return false;
  }


  /* ==================== Welcome page: typing headline, a neck you can strum, the four areas ==================== */
  const HERO = { on: false, timer: 0, dots: 0, raf: 0, strings: [], last: null, typeT: 0 };
  const HERO_LINES = ['Explore the scale library.', 'Discover the chords of any key.', 'Translate your playing into chords and scales.', 'Analyze any song: its chords, melody and theory.', 'Experiment and hear it instantly.', 'Write your song or melody.', 'Take it to your DAW.'];   // the journey through the site, in order
  function heroType() {
    const el = $('heroType');
    if (!el) return;
    if (calmMotion()) { el.textContent = HERO_LINES[0]; return; }
    let li = 0, ci = 0, del = false;
    const step = () => {
      if (!HERO.on) return;
      const line = HERO_LINES[li];
      if (!del) {
        ci++; el.textContent = line.slice(0, ci);
        if (ci >= line.length) { del = true; HERO.typeT = setTimeout(step, li === 0 ? 1800 : 1100); return; }
        HERO.typeT = setTimeout(step, 45 + Math.random() * 55);
      } else {
        ci--; el.textContent = line.slice(0, ci);
        if (ci <= 0) { del = false; li = (li + 1) % HERO_LINES.length; HERO.typeT = setTimeout(step, 260); return; }
        HERO.typeT = setTimeout(step, 22);
      }
    };
    el.textContent = ''; HERO.typeT = setTimeout(step, 500);
  }
  // the neck: 12 frets, six strings you can strum, and a pentatonic box that lights up note by note
  const HN = { x0: 70, x1: 975, top: 34, gap: 32 };
  const hnFx = (n) => HN.x0 + (HN.x1 - HN.x0) * (1 - Math.pow(2, -n / 12)) / (1 - Math.pow(2, -12 / 12));
  const hnY = (s) => HN.top + (5 - s) * HN.gap;
  function heroNeck() {
    const svg = $('heroNeck');
    if (!svg) return;
    const y0 = HN.top - 20, H = 5 * HN.gap + 40, y1 = y0 + H;
    // a rosewood board in the site's board colours, with grain, binding, metal frets, a bone nut, pearl inlays and real strings
    let g = `<defs>
      <linearGradient id="hnWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--board-hi)"/><stop offset="0.5" stop-color="var(--board)"/><stop offset="1" stop-color="#1c130e"/></linearGradient>
      <linearGradient id="hnFret" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d838a"/><stop offset="0.45" stop-color="#eef1f4"/><stop offset="1" stop-color="#8f959c"/></linearGradient>
      <linearGradient id="hnNut" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9c1a6"/><stop offset="0.5" stop-color="#f4efdf"/><stop offset="1" stop-color="#b9b196"/></linearGradient>
      <radialGradient id="hnPearl" cx="0.38" cy="0.35" r="0.7"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="var(--inlay)"/><stop offset="1" stop-color="#a99f86"/></radialGradient>
      <linearGradient id="hnWound" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e7c6"/><stop offset="0.5" stop-color="#b8a375"/><stop offset="1" stop-color="#7a6a48"/></linearGradient>
      <pattern id="hnWind" width="2.6" height="10" patternUnits="userSpaceOnUse"><rect width="2.6" height="10" fill="url(#hnWound)"/><line x1="0" y1="0" x2="0" y2="10" stroke="#5c4f35" stroke-width="0.7" opacity="0.55"/></pattern>
      <filter id="hnShadow" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="250"><feGaussianBlur stdDeviation="1.6"/></filter>
    </defs>`;
    g += `<rect x="${HN.x0}" y="${y0}" width="${HN.x1 - HN.x0}" height="${H}" fill="url(#hnWood)"/>`;
    // grain: long, faint, slightly wavy streaks (always the same, so the board does not flicker between visits)
    let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let k = 0; k < 26; k++) {
      const y = y0 + 4 + rnd() * (H - 8), amp = 0.6 + rnd() * 1.6, len = 180 + rnd() * 420, x = HN.x0 + rnd() * (HN.x1 - HN.x0 - len);
      g += `<path class="fbq-grain" d="M${x.toFixed(1)} ${y.toFixed(1)} q${(len / 4).toFixed(1)} ${(-amp).toFixed(1)} ${(len / 2).toFixed(1)} 0 t${(len / 2).toFixed(1)} 0" fill="none" stroke="${rnd() > 0.5 ? '#000' : '#6b4a35'}" stroke-opacity="${(0.1 + rnd() * 0.12).toFixed(2)}" stroke-width="${(0.6 + rnd() * 1.4).toFixed(1)}"/>`;
    }
    // binding along both edges
    g += `<rect class="fbq-bind" x="${HN.x0}" y="${y0}" width="${HN.x1 - HN.x0}" height="2.5" fill="#e8dfc6"/><rect class="fbq-bind" x="${HN.x0}" y="${y1 - 2.5}" width="${HN.x1 - HN.x0}" height="2.5" fill="#e8dfc6"/>`;
    // pearl inlays, same places as the main fretboard
    const inlay = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y}" r="8" fill="url(#hnPearl)" class="fbq-inlay"/>`;
    [3, 5, 7, 9].forEach((n) => { g += inlay((hnFx(n - 1) + hnFx(n)) / 2, HN.top + 2.5 * HN.gap); });
    [1.5, 3.5].forEach((k) => { g += inlay((hnFx(11) + hnFx(12)) / 2, HN.top + k * HN.gap); });
    // fret wire: a shadow, then the rounded metal crown
    for (let n = 1; n <= 12; n++) {
      const x = hnFx(n);
      g += `<rect class="fbq-fsh" x="${(x + 1.2).toFixed(1)}" y="${y0}" width="2.4" height="${H}" fill="#000"/>`;
      g += `<rect class="fbq-fret" x="${(x - 1.8).toFixed(1)}" y="${y0 - 1}" width="3.6" height="${H + 2}" rx="1.4" fill="url(#hnFret)"/>`;
    }
    // the nut
    g += `<rect x="${HN.x0 - 9}" y="${y0 - 2}" width="9" height="${H + 4}" rx="1.5" fill="url(#hnNut)"/>`;
    const W = [3.6, 3.0, 2.5, 1.9, 1.5, 1.15], NM = ['E', 'A', 'D', 'G', 'B', 'E'];
    for (let s = 0; s < 6; s++) {
      g += `<text x="${HN.x0 - 30}" y="${hnY(s) + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--muted)">${NM[s]}</text>`;
      // the string's shadow on the board, then the string: wound for the three low strings, plain steel for the rest
      g += `<path class="hsh" data-hsh="${s}" d="M${HN.x0} ${hnY(s) + 3} L${HN.x1} ${hnY(s) + 3}" stroke="#000" stroke-opacity="0.3" stroke-width="${W[s] + 1}" fill="none" filter="url(#hnShadow)"/>`;
      g += `<path class="hstr fbq-str" data-hs="${s}" d="M${HN.x0 - 9} ${hnY(s)} L${HN.x1} ${hnY(s)}" stroke="${s < 3 ? 'url(#hnWind)' : '#cfd4d9'}" stroke-width="${W[s]}" stroke-linecap="round" fill="none"/>`;
      if (s >= 3) g += `<path class="hhi" data-hhi="${s}" d="M${HN.x0 - 9} ${hnY(s) - W[s] * 0.25} L${HN.x1} ${hnY(s) - W[s] * 0.25}" stroke="#ffffff" stroke-opacity="0.3" stroke-width="${(W[s] * 0.35).toFixed(2)}" fill="none"/>`;
    }
    for (let n = 1; n <= 12; n++) {
      const bold = [3, 5, 7, 9, 12].includes(n);
      g += `<text x="${((hnFx(n - 1) + hnFx(n)) / 2).toFixed(1)}" y="${y1 + 20}" text-anchor="middle" font-size="13" font-weight="${bold ? 700 : 400}" fill="var(--muted)">${n}</text>`;
    }
    g += '<g id="hnDots"></g>';
    svg.innerHTML = g;
    HERO.strings = [0, 1, 2, 3, 4, 5].map((s) => ({ amp: 0, t: 0, el: svg.querySelector('[data-hs="' + s + '"]'), sh: svg.querySelector('[data-hsh="' + s + '"]'), hi: svg.querySelector('[data-hhi="' + s + '"]') }));
  }
  function heroPluck(s, vel) {
    const st = HERO.strings[s];
    if (!st) return;
    st.amp = Math.min(9, 5 + vel * 6); st.t = performance.now();
    HERO.energy = Math.min(1, (HERO.energy || 0) + 0.18);
    if (st.el) { st.el.classList.add('hit'); clearTimeout(st.hitT); st.hitT = setTimeout(() => st.el && st.el.classList.remove('hit'), 380); }
    if (!HERO.raf) HERO.raf = requestAnimationFrame(heroVibrate);
    // the chord that goes with the scale being shown (sound starts once the page has been clicked or tapped: a browser rule)
    try {
      const fr = (HERO.lick && HERO.lick.chord ? HERO.lick.chord.frets : HERO_LICKS[0].chord.frets)[s];
      const c = audio();
      if (c && c.state === 'running' && fr >= 0) pluckAt(OPEN[s] + fr, c.currentTime + 0.005, 2.4, { vol: 0.12 + Math.min(1, vel) * 0.12 });
    } catch (e) {}
  }
  function heroVibrate(now) {
    HERO.raf = 0;
    let alive = false;
    HERO.strings.forEach((st, s) => {
      if (!st.el) return;
      const age = (now - st.t) / 1000;
      const a = st.amp * Math.exp(-age * 3.2);
      if (a < 0.15) { st.el.setAttribute('d', `M${HN.x0 - 9} ${hnY(s)} L${HN.x1} ${hnY(s)}`); if (st.sh) st.sh.setAttribute('d', `M${HN.x0} ${hnY(s) + 3} L${HN.x1} ${hnY(s) + 3}`); if (st.hi) st.hi.setAttribute('opacity', '1'); return; }
      alive = true;
      const w = Math.sin(age * (52 - s * 4)) * a;   // lower strings wobble slower
      const mx = (HN.x0 + HN.x1) / 2;
      st.el.setAttribute('d', `M${HN.x0 - 9} ${hnY(s)} Q${mx} ${(hnY(s) + w * 2).toFixed(1)} ${HN.x1} ${hnY(s)}`);
      if (st.hi) st.hi.setAttribute('opacity', '0');   // the shine hides while the string moves
      if (st.sh) st.sh.setAttribute('d', `M${HN.x0} ${hnY(s) + 3} Q${mx} ${(hnY(s) + 3 + w * 1.4).toFixed(1)} ${HN.x1} ${hnY(s) + 3}`);
    });
    if (alive) HERO.raf = requestAnimationFrame(heroVibrate);
  }
  function heroPointer(e) {
    const svg = $('heroNeck');
    if (!svg || !svg.getBoundingClientRect) return;
    const r = svg.getBoundingClientRect();
    const y = (e.clientY - r.top) / r.height * 250;
    const prev = HERO.last;
    HERO.last = y;
    if (e.type === 'pointerdown') {
      let s = Math.round(5 - (y - HN.top) / HN.gap); s = Math.max(0, Math.min(5, s));
      heroPluck(s, 0.8); heroSpark(s, e.clientX);
      return;
    }
    if (prev === null) return;
    for (let s = 0; s < 6; s++) { const sy2 = hnY(s); if ((prev - sy2) * (y - sy2) < 0) { heroPluck(s, Math.min(1, Math.abs(y - prev) / 40)); heroSpark(s, e.clientX); } }   // crossed a string: it sounds
  }
  // ----- the scale player on the welcome page: scales and positions, played in the patterns guitarists practise -----
  // each one: the scale, its home note, the frets the hand covers, how it is played, and the chord to strum with it
  // (chord frets run from low E to high e; -1 = not played)
  const HERO_SCALES = {
    mpent: [0, 3, 5, 7, 10], blues: [0, 3, 5, 6, 7, 10], Mpent: [0, 2, 4, 7, 9], minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10], hminor: [0, 2, 3, 5, 7, 8, 11], major: [0, 2, 4, 5, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10],
  };
  const HERO_LICKS = [
    { name: 'A minor pentatonic', root: 9, sc: 'mpent', lo: 5, hi: 8, pat: 'updown', chord: { name: 'Am', frets: [5, 7, 7, 5, 5, 5] } },
    { name: 'A minor pentatonic', root: 9, sc: 'mpent', lo: 5, hi: 8, pat: 'threes', chord: { name: 'Am', frets: [5, 7, 7, 5, 5, 5] } },
    { name: 'A blues scale', root: 9, sc: 'blues', lo: 5, hi: 8, pat: 'updown', chord: { name: 'A7', frets: [5, 7, 5, 6, 5, 5] } },
    { name: 'A minor pentatonic', root: 9, sc: 'mpent', lo: 7, hi: 10, pat: 'fours', chord: { name: 'Am7', frets: [5, 7, 5, 5, 5, 5] } },
    { name: 'C major pentatonic', root: 0, sc: 'Mpent', lo: 7, hi: 10, pat: 'updown', chord: { name: 'C', frets: [8, 10, 10, 9, 8, 8] } },
    { name: 'A natural minor', root: 9, sc: 'minor', lo: 4, hi: 8, pat: 'thirds', chord: { name: 'Am', frets: [5, 7, 7, 5, 5, 5] } },
    { name: 'A Dorian', root: 9, sc: 'dorian', lo: 4, hi: 8, pat: 'updown', chord: { name: 'Am7', frets: [5, 7, 5, 5, 5, 5] } },
    { name: 'A harmonic minor', root: 9, sc: 'hminor', lo: 4, hi: 8, pat: 'fours', chord: { name: 'E7', frets: [0, 2, 0, 1, 0, 0] } },
    { name: 'G Mixolydian', root: 7, sc: 'mixo', lo: 2, hi: 6, pat: 'threes', chord: { name: 'G7', frets: [3, 2, 0, 0, 0, 1] } },
    { name: 'E minor pentatonic', root: 4, sc: 'mpent', lo: 9, hi: 12, pat: 'thirds', chord: { name: 'Em', frets: [0, 2, 2, 0, 0, 0] } },
    { name: 'C major scale', root: 0, sc: 'major', lo: 7, hi: 10, pat: 'updown', chord: { name: 'Cmaj7', frets: [-1, 3, 2, 0, 0, 0] } },
  ];
  const HERO_PAT = { updown: 'straight up and back down', threes: 'in groups of three', fours: 'in groups of four', thirds: 'in thirds' };
  // the notes of a scale under the hand, low to high (a pitch that appears twice is played on the lower string)
  function heroLickNotes(L) {
    const pcs = HERO_SCALES[L.sc].map((i) => (L.root + i) % 12), out = [], seen = new Set();
    for (let s = 0; s < 6; s++) for (let f = L.lo; f <= L.hi; f++) {
      const m = OPEN[s] + f;
      if (pcs.indexOf(m % 12) >= 0 && !seen.has(m)) { seen.add(m); out.push({ s, f, m }); }
    }
    return out.sort((a, b) => a.m - b.m);
  }
  // the order a guitarist plays them in, with a length for each note (in beats) and a stress on the first of each group
  function heroLickSeq(L, notes) {
    const n = notes.length, seq = [];
    const down = () => { for (let i = n - 2; i >= 0; i--) seq.push({ i, len: 0.5, acc: (n - 1 - i) % 4 === 0 }); };
    if (L.pat === 'threes') { for (let i = 0; i + 2 < n; i++) for (let k = 0; k < 3; k++) seq.push({ i: i + k, len: 1 / 3, acc: k === 0 }); down(); }
    else if (L.pat === 'fours') { for (let i = 0; i + 3 < n; i++) for (let k = 0; k < 4; k++) seq.push({ i: i + k, len: 0.25, acc: k === 0 }); down(); }
    else if (L.pat === 'thirds') { for (let i = 0; i + 2 < n; i++) { seq.push({ i, len: 0.5, acc: true }); seq.push({ i: i + 2, len: 0.5, acc: false }); } down(); }
    else { for (let i = 0; i < n; i++) seq.push({ i, len: 0.5, acc: i % 4 === 0 }); down(); }
    seq[seq.length - 1].len = 2;   // the last note rings
    return seq;
  }
  function heroLickDraw(L, notes) {
    const g = $('hnDots');
    if (!g) return;
    g.innerHTML = notes.map((p, k) => {
      const x = (hnFx(p.f - 1) + hnFx(p.f)) / 2, y = hnY(p.s), root = p.m % 12 === L.root;
      return `<g class="hdot in${root ? ' root' : ''}" data-hd="${k}" style="animation-delay:${(k * 0.03).toFixed(2)}s"><circle cx="${x.toFixed(1)}" cy="${y}" r="12" fill="var(--dot)" stroke="var(--board)" stroke-width="2"/><text x="${x.toFixed(1)}" y="${y + 4.5}" text-anchor="middle" font-size="12" font-weight="800" fill="${root ? 'var(--root-fg)' : 'var(--dot-fg)'}">${SHARP_NAMES[p.m % 12].replace('#', '♯')}</text></g>`;
    }).join('');
    const cap = $('heroLick');
    if (cap) cap.textContent = `${L.name} · frets ${L.lo}–${L.hi} · ${HERO_PAT[L.pat]} · strum: ${L.chord.name}`;
  }
  function heroHearPaint() {
    const b = $('heroHear');
    if (b) { b.setAttribute('aria-pressed', String(!!HERO.sound)); b.textContent = HERO.sound ? '♪ Sound on' : '♪ Hear the scales'; }
  }
  function heroDots() {
    clearTimeout(HERO.dots);
    const svg = $('heroNeck');
    if (!svg) return;
    heroHearPaint();
    HERO.li = HERO.li || 0;
    const calm = calmMotion();
    const startLick = () => {
      if (!HERO.on) return;
      const L = HERO_LICKS[HERO.li % HERO_LICKS.length];
      HERO.lick = L;
      const notes = heroLickNotes(L), seq = heroLickSeq(L, notes);
      const cap = $('heroLick');
      if (cap && cap.classList) cap.classList.remove('fade');
      heroLickDraw(L, notes);
      if (calm) { qsa(svg, '.hdot').forEach((d) => d.classList.add('trail')); HERO.li++; HERO.dots = setTimeout(startLick, 6000); return; }
      const beat = 60 / 96;   // a relaxed practice tempo
      let k = 0;
      const step = () => {
        if (!HERO.on) return;
        if (document.hidden) { HERO.dots = setTimeout(step, 400); return; }
        if (k >= seq.length) {
          // a breath, then the next scale
          if (cap && cap.classList) cap.classList.add('fade');
          HERO.li++;
          HERO.dots = setTimeout(startLick, 1300);
          return;
        }
        const it = seq[k++], p = notes[it.i];
        const el = svg.querySelector('[data-hd="' + it.i + '"]');
        const sec = it.len * beat;
        if (el && el.classList) {
          el.classList.add('on'); el.classList.remove('trail');
          setTimeout(() => { if (el.classList) { el.classList.remove('on'); el.classList.add('trail'); } }, Math.max(120, sec * 1000 * 0.9));
          setTimeout(() => { if (el.classList) el.classList.remove('trail'); }, sec * 1000 * 4);
        }
        if (HERO.sound) {
          try {
            const c = audio();
            if (c && c.state === 'running') pluckAt(p.m, c.currentTime + 0.01, Math.min(2.2, sec * 2.4), { vol: it.acc ? 0.2 : 0.15 });
          } catch (e) {}
        }
        HERO.energy = Math.min(1, (HERO.energy || 0) + 0.05);
        // a person's timing: not quite a machine
        HERO.dots = setTimeout(step, sec * 1000 + (Math.random() - 0.5) * 24);
      };
      HERO.dots = setTimeout(step, 500);
    };
    startLick();
  }
  function heroStats() {
    const el = $('heroStats');
    if (!el) return;
    const scales = ENTRIES.filter((e) => ['Scales', 'Modes', 'Dominant scales'].includes(e.group)).length;
    const items = [[scales, 'scales and modes'], [ARP_ENTRIES.length, 'chord types'], [COMMON_PROGS.length, 'famous progressions'], [(() => { try { return IM_LESSONS.length + LT_THEORY.length + LT_STYLES.length + LT_SONGS.length; } catch (e) { return IM_LESSONS.length; } })(), 'lessons with examples']];
    el.innerHTML = items.map(([n, l]) => `<span class="hstat"><b data-count="${n}">${calmMotion() ? n : 0}</b> <span>${l}</span></span>`).join('<span class="hsep" aria-hidden="true"> · </span>');
    if (calmMotion()) return;
    const t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / 1100), e2 = 1 - Math.pow(1 - k, 3);
      qsa(el, '[data-count]').forEach((b) => { b.textContent = Math.round(+b.getAttribute('data-count') * e2); });
      if (k < 1 && HERO.on) requestAnimationFrame(tick);
    };
    setTimeout(() => requestAnimationFrame(tick), 900);
  }
  // the background effects, built once; the circle of fifths, the tuner, the sound waves and the particles move in one animation loop
  const HFX = { built: false, raf: 0, t0: 0, cf: null, tu: null, waves: null, parts: [], cv: null, ctx: null, w: 0, h: 0, dpr: 1 };
  // what the comet on the circle of fifths plays: real progressions, chord by chord ('o' = the outer ring of major keys, 'm' = the inner ring of minors)
  const C5 = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'D♭', 'A♭', 'E♭', 'B♭', 'F'], C5M = ['Am', 'Em', 'Bm', 'F♯m', 'C♯m', 'G♯m', 'D♯m', 'B♭m', 'Fm', 'Cm', 'Gm', 'Dm'];
  const HFX_PROGS = [
    ['I–V–vi–IV in C', [['o', 0], ['o', 1], ['m', 0], ['o', 11]]],
    ['ii–V–I in G', [['m', 0], ['o', 2], ['o', 1]]],
    ['Falling fifths', [['o', 4], ['o', 3], ['o', 2], ['o', 1], ['o', 0]]],
    ['i–iv–v in A minor', [['m', 0], ['m', 11], ['m', 1], ['m', 0]]],
    ['I–IV–V in E', [['o', 4], ['o', 3], ['o', 5], ['o', 4]]],
    ['vi–IV–I–V in D', [['m', 2], ['o', 1], ['o', 2], ['o', 3]]],
  ];
  function heroFx() {
    const box = $('heroFx');
    if (!box) return;
    if (!HFX.built) {
      HFX.built = true;
      let h = '<div class="hfx-aurora"><i></i><i></i><i></i></div><div class="hfx-spot"></div><canvas class="hfx-parts"></canvas>';
      // six faint strings that ripple across the background, each at its own speed
      const wave = (y, amp, len) => { let d = `M0 ${y}`; for (let x = 0, k = 0; x < 2400; x += len / 2, k++) d += ` q${len / 4} ${k % 2 ? -amp : amp} ${len / 2} 0`; return d; };
      h += '<svg class="hfx-waves" viewBox="0 0 1600 1000" preserveAspectRatio="none">';
      [[200, 10, 400, '#38bdd8', 1.4, 16], [330, 16, 400, '#8b8cf2', 1.1, 22], [470, 8, 200, '#38bdd8', 1, 12], [610, 14, 400, '#f5a524', 1.2, 19], [760, 9, 200, '#38bdd8', 0.9, 26]]
        .forEach(([y, a, l, c, w, sp], k) => { h += `<g style="--sp:${sp}s;animation-direction:${k % 2 ? 'reverse' : 'normal'}"><path d="${wave(y, a, l)}" stroke="${c}" stroke-opacity="0.3" stroke-width="${w}"/></g>`; });
      h += '</svg>';
      // the circle of fifths: a glowing comet travels from chord to chord, and each chord lights up as it lands
      const pol = (i, r) => { const a = (i * 30 - 90) * Math.PI / 180; return [180 + r * Math.cos(a), 180 + r * Math.sin(a)]; };
      let cf = '<svg class="hfx-circle" viewBox="0 0 360 360"><defs><radialGradient id="hfxGlow"><stop offset="0" stop-color="#ffcf5a" stop-opacity="0.95"/><stop offset="0.45" stop-color="#f5a524" stop-opacity="0.45"/><stop offset="1" stop-color="#f5a524" stop-opacity="0"/></radialGradient><radialGradient id="hfxGlowC"><stop offset="0" stop-color="#9be7f5" stop-opacity="0.95"/><stop offset="0.45" stop-color="#38bdd8" stop-opacity="0.45"/><stop offset="1" stop-color="#38bdd8" stop-opacity="0"/></radialGradient></defs>';
      cf += '<circle cx="180" cy="180" r="172" fill="none" stroke="#38bdd8" stroke-opacity="0.55" stroke-width="1.5"/><circle cx="180" cy="180" r="120" fill="none" stroke="#38bdd8" stroke-opacity="0.35"/><circle cx="180" cy="180" r="70" fill="none" stroke="#f5a524" stroke-opacity="0.4"/>';
      for (let i = 0; i < 12; i++) { const [l0, m0] = pol(i + 0.5, 120), [l1, m1] = pol(i + 0.5, 172); cf += `<line x1="${l0.toFixed(1)}" y1="${m0.toFixed(1)}" x2="${l1.toFixed(1)}" y2="${m1.toFixed(1)}" stroke="#38bdd8" stroke-opacity="0.3"/>`; }
      cf += '<path class="cflink" d="" fill="none" stroke="#ffcf5a" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 6"/>';
      C5.forEach((n, i) => {
        const [x, y] = pol(i, 146), [x2, y2] = pol(i, 95);
        cf += `<circle class="cfg" data-cf="o${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="30" fill="url(#hfxGlow)" opacity="0"/><text class="cft" data-cft="o${i}" x="${x.toFixed(1)}" y="${(y + 7).toFixed(1)}" text-anchor="middle" font-size="21" font-weight="700" fill="#cfe9f0">${n}</text>`;
        cf += `<circle class="cfg" data-cf="m${i}" cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="22" fill="url(#hfxGlowC)" opacity="0"/><text class="cft" data-cft="m${i}" x="${x2.toFixed(1)}" y="${(y2 + 5).toFixed(1)}" text-anchor="middle" font-size="13" fill="#97a1aa">${C5M[i]}</text>`;
      });
      for (let k = 7; k >= 0; k--) cf += `<circle class="cfc" data-cfc="${k}" r="${(6.5 - k * 0.65).toFixed(1)}" cx="180" cy="34" fill="${k ? '#ffcf5a' : '#fff4c2'}" opacity="${k ? (0.55 - k * 0.06).toFixed(2) : 1}"/>`;
      cf += '<text class="cfname" x="180" y="176" text-anchor="middle" font-size="22" font-weight="700" fill="#fff4c2"></text><text class="cfprog" x="180" y="198" text-anchor="middle" font-size="11.5" fill="#97a1aa"></text></svg>';
      h += cf;
      // the tuner: the needle searches, wobbles, then settles in the green, string after string
      let tg = '<svg class="hfx-gauge" viewBox="0 0 320 210"><path d="M40 170 A120 120 0 0 1 280 170" fill="none" stroke="#97a1aa" stroke-opacity="0.45" stroke-width="10" stroke-linecap="round"/><path class="ok" d="M146 51 A120 120 0 0 1 174 51" fill="none" stroke="#4ade80" stroke-width="12" opacity="0.25"/>';
      for (let c = -50; c <= 50; c += 10) { const a = (c * 1.6 - 90) * Math.PI / 180, r2 = c % 50 === 0 || c === 0 ? 80 : 88; tg += `<line x1="${(160 + 100 * Math.cos(a)).toFixed(1)}" y1="${(170 + 100 * Math.sin(a)).toFixed(1)}" x2="${(160 + r2 * Math.cos(a)).toFixed(1)}" y2="${(170 + r2 * Math.sin(a)).toFixed(1)}" stroke="#97a1aa" stroke-width="${c === 0 ? 3 : 1.5}"/>`; }
      tg += '<text x="38" y="196" text-anchor="middle" font-size="16" fill="#97a1aa">♭</text><text x="282" y="196" text-anchor="middle" font-size="16" fill="#97a1aa">♯</text>';
      tg += '<circle class="okring" cx="160" cy="118" r="34" fill="none" stroke="#4ade80" stroke-width="3" opacity="0"/><text class="tnote" x="160" y="132" text-anchor="middle" font-size="40" font-weight="700" fill="#cfe9f0">E</text><text class="tcents" x="160" y="196" text-anchor="middle" font-size="14" font-weight="600" fill="#97a1aa"></text>';
      tg += '<g class="needle"><line x1="160" y1="170" x2="160" y2="60" stroke="#f5a524" stroke-width="3.5" stroke-linecap="round"/></g><circle cx="160" cy="170" r="7" fill="#f5a524"/></svg>';
      h += tg;
      // music words rising up the sides
      // on the right only (the circle of fifths has the left), one every 3 seconds, in lanes that take turns so they never pile up
      const W = [['Am7', 0], ['Dorian', 1], ['ii–V–I', 0], ['Mixolydian', 1], ['Cmaj7', 0], ['Blues scale', 1], ['E7♯9', 0], ['Lydian', 1]];
      const LANES = [18, 52, 28, 62, 22, 56, 34, 46];   // pixels in from the edge: they stay in the margin
      W.forEach(([t, amb], k) => {
        h += `<span class="hfx-chip${amb ? ' amb' : ''}" style="right:${LANES[k]}px;--d:24s;--w:${-(k * 3).toFixed(1)}s">${esc(t)}</span>`;
      });
      // sound waves along the bottom: a few voices layered, like a guitar ringing on an oscilloscope
      h += '<svg class="hfx-sound" viewBox="0 0 1600 180" preserveAspectRatio="none"><defs><linearGradient id="hfxWav" x1="0" y1="0" x2="1600" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#38bdd8" stop-opacity="0"/><stop offset="0.18" stop-color="#38bdd8"/><stop offset="0.5" stop-color="#8b8cf2"/><stop offset="0.82" stop-color="#f5a524"/><stop offset="1" stop-color="#f5a524" stop-opacity="0"/></linearGradient></defs>';
      for (let k = 0; k < 4; k++) h += `<path class="sw-glow" data-sw="${k}g" d=""/><path class="sw" data-sw="${k}" d="" style="opacity:${(1 - k * 0.2).toFixed(2)}"/>`;
      h += '</svg>';
      box.innerHTML = h;
      const hero = $('hero');
      if (hero && hero.addEventListener) hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        const sp = box.querySelector('.hfx-spot');
        if (sp) { sp.style.setProperty('--mx', (e.clientX - r.left) + 'px'); sp.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
      });
      const q = (sel) => box.querySelector(sel);
      HFX.cf = { svg: q('.hfx-circle'), comet: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => q('[data-cfc="' + k + '"]')), glows: {}, labels: {}, link: q('.cflink'), name: q('.cfname'), prog: q('.cfprog'), hist: [], glow: {} };
      qsa(box, '[data-cf]').forEach((el) => { HFX.cf.glows[el.getAttribute('data-cf')] = el; });
      qsa(box, '[data-cft]').forEach((el) => { HFX.cf.labels[el.getAttribute('data-cft')] = el; });
      HFX.tu = { needle: q('.hfx-gauge .needle'), ok: q('.hfx-gauge .ok'), ring: q('.hfx-gauge .okring'), note: q('.hfx-gauge .tnote'), cents: q('.hfx-gauge .tcents') };
      // welcome page v2: the circle of fifths and the tuner live in the dial beside the headline (a big dial with a sub-dial), not loose in the background
      { const dial = $('h2Dial'), sub = $('h2Sub'), c = q('.hfx-circle'), g = q('.hfx-gauge'); if (dial && c) dial.insertBefore(c, dial.firstChild); if (sub && g) sub.appendChild(g); }
      HFX.waves = [0, 1, 2, 3].map((k) => ({ p: q('[data-sw="' + k + '"]'), g: q('[data-sw="' + k + 'g"]') }));
      HFX.cv = q('.hfx-parts');
      HFX.ctx = HFX.cv && HFX.cv.getContext ? HFX.cv.getContext('2d') : null;
      let seed = 11; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      HFX.parts = Array.from({ length: 54 }, () => ({ x: rnd(), y: rnd(), v: 0.012 + rnd() * 0.035, r: 0.7 + rnd() * 2.2, s: rnd() * 6.28, c: rnd() > 0.7 ? '245,165,36' : rnd() > 0.5 ? '139,140,242' : '56,189,216' }));
    }
    if (!HFX.raf) { HFX.t0 = HFX.t0 || performance.now(); HFX.raf = requestAnimationFrame(heroFxFrame); }
  }
  function heroFxSize() {
    const cv = HFX.cv, hero = $('hero');
    if (!cv || !hero || !hero.getBoundingClientRect) return;
    const r = hero.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (Math.abs(r.width - HFX.w) < 1 && Math.abs(r.height - HFX.h) < 1 && dpr === HFX.dpr) return;
    HFX.w = r.width; HFX.h = r.height; HFX.dpr = dpr;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px';
  }
  const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  function heroFxFrame(now) {
    HFX.raf = 0;
    if (!HERO.on) return;
    const calm = calmMotion();
    if (!document.hidden) {
      const t = Math.max(0, (now - HFX.t0) / 1000);   // the first frame can be stamped a hair before the loop started
      HERO.energy = (HERO.energy || 0) * 0.97;
      // ----- circle of fifths -----
      const CF = HFX.cf;
      if (CF) {
        const STEP = 1.6, flat = [];
        HFX_PROGS.forEach(([name, seq]) => seq.forEach((c, k) => flat.push({ name, c, first: k === 0 })));
        const n = Math.floor(t / STEP), ph = (t / STEP) % 1;
        const cur = flat[n % flat.length], prev = flat[(n - 1 + flat.length) % flat.length];
        const ang = (c) => c[1];
        let a0 = ang(prev.c), a1 = ang(cur.c);
        let d = a1 - a0; if (d > 6) d -= 12; if (d < -6) d += 12;
        const mv = cur.first ? 1 : easeIO(Math.min(1, ph / 0.55));   // a new progression starts where it is
        const rad = (c) => (c[0] === 'o' ? 146 : 95);
        const ai = a0 + d * mv, ri = rad(prev.c) + (rad(cur.c) - rad(prev.c)) * mv;
        const A = (ai * 30 - 90) * Math.PI / 180;
        const hx = 180 + ri * Math.cos(A), hy = 180 + ri * Math.sin(A);
        CF.hist.unshift([hx, hy]); if (CF.hist.length > 40) CF.hist.length = 40;
        CF.comet.forEach((el, k) => { const pnt = CF.hist[Math.min(CF.hist.length - 1, k * 3)]; if (el && pnt) { el.setAttribute('cx', pnt[0].toFixed(1)); el.setAttribute('cy', pnt[1].toFixed(1)); } });
        // the chord it lands on glows, then fades slowly
        const key = cur.c[0] + cur.c[1];
        Object.keys(CF.glows).forEach((k2) => {
          let g = CF.glow[k2] || 0;
          g = k2 === key && mv >= 1 ? Math.min(1, g + 0.12) : g * 0.965;
          CF.glow[k2] = g;
          CF.glows[k2].setAttribute('opacity', g.toFixed(3));
          const lb = CF.labels[k2];
          if (lb) lb.setAttribute('fill', g > 0.35 ? '#fff4c2' : k2[0] === 'o' ? '#cfe9f0' : '#97a1aa');
        });
        // a dotted thread from the chord before to this one
        if (!cur.first && mv < 1) { const [px, py] = (() => { const a = (a0 * 30 - 90) * Math.PI / 180, r0 = rad(prev.c); return [180 + r0 * Math.cos(a), 180 + r0 * Math.sin(a)]; })(); CF.link.setAttribute('d', `M${px.toFixed(1)} ${py.toFixed(1)} Q180 180 ${hx.toFixed(1)} ${hy.toFixed(1)}`); CF.link.setAttribute('opacity', '0.7'); }
        else CF.link.setAttribute('opacity', Math.max(0, (+CF.link.getAttribute('opacity') || 0) - 0.04).toFixed(2));
        const nm = cur.c[0] === 'o' ? C5[cur.c[1]] : C5M[cur.c[1]];
        if (CF.name.textContent !== nm) CF.name.textContent = nm;
        if (CF.prog.textContent !== cur.name) CF.prog.textContent = cur.name;
      }
      // ----- the tuner -----
      const TUx = HFX.tu;
      if (TUx && TUx.needle) {
        const PER = 5.2, cyc = Math.floor(t / PER), u = t % PER;
        const NOTES = ['E', 'A', 'D', 'G', 'B', 'E'];
        const start = [-42, 36, -30, 44, -26, 32][cyc % 6];
        // a damped swing toward the note, with a little live wobble while the string rings
        let c = u < 3.4 ? start * Math.exp(-u * 1.25) * Math.cos(u * 4.2) + Math.sin(t * 9) * 0.8 * Math.exp(-u * 0.6) : 0.4 * Math.sin(t * 6);
        if (u > 4.6) c = (u - 4.6) / 0.6 * [-42, 36, -30, 44, -26, 32][(cyc + 1) % 6] * 0.6;   // the next string starts out of tune
        TUx.needle.setAttribute('transform', `rotate(${(Math.max(-50, Math.min(50, c)) * 1.6).toFixed(2)} 160 170)`);
        const inTune = Math.abs(c) < 3 && u > 1.2 && u < 4.6;
        TUx.ok.setAttribute('opacity', inTune ? '1' : '0.25');
        TUx.note.textContent = NOTES[cyc % 6];
        TUx.note.setAttribute('fill', inTune ? '#4ade80' : '#cfe9f0');
        TUx.cents.textContent = inTune ? 'In tune ✓' : (c > 0 ? '+' : '−') + Math.abs(Math.round(c)) + ' cents';
        TUx.cents.setAttribute('fill', inTune ? '#4ade80' : '#97a1aa');
        const ringT = inTune ? Math.max(0, Math.min(1, (u - 2.6) / 0.6)) : 0;
        TUx.ring.setAttribute('r', (34 + ringT * 26).toFixed(1));
        TUx.ring.setAttribute('opacity', inTune && ringT > 0 ? (1 - ringT).toFixed(2) : '0');
      }
      // ----- sound waves -----
      if (HFX.waves) {
        const E = 1 + (HERO.energy || 0) * 2.2;
        const V = [[34, 0.0062, 1.5, 0.011, 1.1], [24, 0.0095, -2.1, 0.0041, 0.7], [18, 0.0144, 2.6, 0.0072, 1.6], [12, 0.021, -3.2, 0.013, 2.2]];
        HFX.waves.forEach((w, k) => {
          const [amp, f1, sp, f2, sp2] = V[k];
          let dd = '';
          for (let x = 0; x <= 1600; x += 16) {
            const env = Math.pow(Math.sin(Math.PI * x / 1600), 1.4);
            const y = 100 + env * E * amp * (Math.sin(x * f1 + t * sp) * 0.75 + Math.sin(x * f2 - t * sp2 + k) * 0.45) * (0.8 + 0.2 * Math.sin(t * 0.7 + k));
            dd += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
          }
          if (w.p) w.p.setAttribute('d', dd);
          if (w.g) w.g.setAttribute('d', dd);
        });
      }
      // ----- particles flowing across -----
      heroFxSize();
      const ctx = HFX.ctx;
      if (ctx && HFX.w) {
        const W2 = HFX.w, H2 = HFX.h;
        ctx.setTransform(HFX.dpr, 0, 0, HFX.dpr, 0, 0);
        ctx.clearRect(0, 0, W2, H2);
        ctx.globalCompositeOperation = 'lighter';
        HFX.parts.forEach((p) => {
          if (!calm) {
            p.x += p.v / 60 * (1 + (HERO.energy || 0) * 2);
            p.y += Math.sin(p.x * 7 + t * 0.5 + p.s) * 0.0009;
            if (p.x > 1.05) { p.x = -0.05; }
            if (p.y < -0.05) p.y = 1.05; if (p.y > 1.05) p.y = -0.05;
          }
          const x = p.x * W2, y = p.y * H2, tw = 0.55 + 0.45 * Math.sin(t * 1.8 + p.s * 3);
          ctx.fillStyle = `rgba(${p.c},${(0.08 * tw).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, p.r * 5, 0, 6.283); ctx.fill();
          ctx.fillStyle = `rgba(${p.c},${(0.75 * tw).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283); ctx.fill();
        });
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    if (!calm) HFX.raf = requestAnimationFrame(heroFxFrame);
  }
  // a ripple and a few sparks where a string is struck
  function heroSpark(s, clientX) {
    const svg = $('heroNeck');
    if (!svg || !svg.getBoundingClientRect || calmMotion()) return;
    const r = svg.getBoundingClientRect();
    const x = Math.max(HN.x0, Math.min(HN.x1, (clientX - r.left) / r.width * 1000)), y = hnY(s);
    const ns = 'http://www.w3.org/2000/svg';
    const add = (el) => { svg.appendChild(el); setTimeout(() => { try { el.remove(); } catch (e) {} }, 800); };
    const ring = document.createElementNS(ns, 'circle');
    ring.setAttribute('cx', x.toFixed(1)); ring.setAttribute('cy', y); ring.setAttribute('r', '10'); ring.setAttribute('class', 'hripple');
    add(ring);
    for (let k = 0; k < 5; k++) {
      const c = document.createElementNS(ns, 'circle');
      const a = Math.random() * Math.PI * 2, d = 16 + Math.random() * 22;
      c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y); c.setAttribute('r', (1.5 + Math.random() * 1.8).toFixed(1)); c.setAttribute('class', 'hspark');
      c.style.setProperty('--sx', (Math.cos(a) * d).toFixed(1) + 'px'); c.style.setProperty('--sy', (Math.sin(a) * d).toFixed(1) + 'px');
      add(c);
    }
  }
  function showHero(on) {
    const el = $('hero');
    if (!el) return;
    HERO.on = !!on;
    clearTimeout(HERO.typeT); clearInterval(HERO.dots);
    if (root && root.classList) root.classList.toggle('heroon', HERO.on);
    el.hidden = !HERO.on;
    el.classList.remove('leaving');
    if (HERO.on) {
      heroFx(); heroNeck(); heroType(); heroDots(); heroStats(); heroFsPaint();
      try { const k = $('heroKeep'); if (k) k.checked = localStorage.getItem('fretboard-hero-skip') !== '1'; } catch (e) {}
      try { window.scrollTo(0, 0); } catch (e) {}
      try { if (mayWriteHash() && location.hash !== '#home') history.replaceState(null, '', location.href.split('#')[0] + '#home'); } catch (e) {}
    }
    try { syncDock(); } catch (e) {}
  }
  // the browser's own full screen for the welcome page (and the site after it, until Esc); hidden where the browser has none (iPhone)
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  function heroFsPaint() {
    const b = $('heroFs'); if (!b) return;
    const can = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    b.hidden = !can;
    const on = !!fsEl();
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.title = on ? 'Leave full screen (Esc)' : 'Full screen (Esc to leave)';
    const sp = b.querySelector('span'); if (sp) sp.textContent = on ? 'Exit full screen' : 'Full screen';
    const pth = b.querySelector('path'); if (pth) pth.setAttribute('d', on ? 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5' : 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
  }
  function heroFullscreen() {
    const d = document, r = d.documentElement;
    try {
      if (fsEl()) { const x = d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen && d.webkitExitFullscreen(); if (x && x.catch) x.catch(() => {}); }
      else { const x = r.requestFullscreen ? r.requestFullscreen({ navigationUI: 'hide' }) : r.webkitRequestFullscreen && r.webkitRequestFullscreen(); if (x && x.catch) x.catch(() => flash('This browser did not allow full screen')); }
    } catch (e) {}
  }
  document.addEventListener('fullscreenchange', heroFsPaint);
  document.addEventListener('webkitfullscreenchange', heroFsPaint);
  function leaveHero(then) {
    const el = $('hero');
    try { localStorage.setItem('fretboard-hero-seen', '1'); } catch (e) {}
    const done = () => { showHero(false); then(); };
    if (!el || calmMotion()) { done(); return; }
    el.classList.add('leaving');
    setTimeout(done, 330);
  }
  function heroClick(t) {
    if (t.closest('#heroHear')) {
      HERO.sound = !HERO.sound;
      try { audio(); } catch (e) {}
      heroHearPaint();
      return true;
    }
    if (t.closest('#heroFs')) { heroFullscreen(); return true; }
    if (t.closest('#homeLink') || t.closest('#homeBtn')) { try { if (!$('guidePanel').hidden) openGuide(false); if (!$('sharePanel').hidden) openShare(false); openAcct(false); } catch (e) {} showHero(true); return true; }
    const b = t.closest('[data-hero]');
    if (!b) return false;
    const v = b.getAttribute('data-hero');
    leaveHero(() => {
      if (v === 'tour') { setTab('fretboard'); startTour('welcome'); return; }
      if (PAGES[v]) setPage(v); else setTab(v);
      try { window.scrollTo(0, 0); } catch (e) {}
      // a first visit still gets the Guide (once), now that the welcome page is closed
      if (GUIDE.firstVisit && !GUIDE.heroGuide) { GUIDE.heroGuide = true; setTimeout(() => { const gp = $('guidePanel'); if (gp && gp.hidden && !TOUR.name) { GUIDE.intro = true; openGuide(true); } }, 500); }
    });
    return true;
  }
  ['pointerdown', 'pointermove'].forEach((ev) => document.addEventListener(ev, (e) => { if (HERO.on && e.target && e.target.closest && e.target.closest('#heroNeck')) heroPointer(e); }));
  document.addEventListener('pointerleave', () => { HERO.last = null; });
  /* ==================== Share and export: a link that carries the idea, MIDI for a DAW, a chord chart and tab ==================== */
  const b64u = (s) => { const b = unescape(encodeURIComponent(s)); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64u = (s) => decodeURIComponent(escape(atob(String(s).replace(/-/g, '+').replace(/_/g, '/'))));
  function ideaPack() {
    const used = new Set([P.style].concat(P.slots.map((s) => s.style)));
    const o = { v: 1, p: { b: P.bpm, st: P.style, c: (P.customs || []).filter((r) => used.has(r.id)), s: P.slots.map((s) => [s.name, s.beats, s.frets, Number.isInteger(s.bass) ? s.bass : -1, s.style || '', s.tones.map((t) => [t.name, t.pc, t.label])]) } };
    const packN = (list) => list.map((n) => [n.step, n.len, n.midi, Math.round((n.v || 0.8) * 100)]);
    if (IM.tracks.some((tr) => tr.notes.length)) o.im = { k: IM.key, sc: IM.scale, bk: IM.backing, bpm: IM.bpm, g: IM.grid, sty: IM.style, r: IM.reps, nm: IM.name || '', n: packN(IM.tracks[0].notes), t: IM.tracks.map((tr) => [tr.name, tr.kind, tr.mute ? 1 : 0, packN(tr.notes)]) };
    return b64u(JSON.stringify(o));
  }
  function ideaUnpack(s) {
    try {
      const o = JSON.parse(unb64u(s));
      if (!o || o.v !== 1 || !o.p) return null;
      const prog = cleanProg({ bpm: o.p.b, style: o.p.st, customs: o.p.c || [], slots: (o.p.s || []).map((a) => ({ name: a[0], beats: a[1], frets: a[2], bass: a[3] >= 0 ? a[3] : undefined, style: a[4], tones: (a[5] || []).map((t) => ({ name: t[0], pc: t[1], label: t[2] })) })) });
      let im = null;
      if (o.im && Array.isArray(o.im.n)) {
        im = { key: ((o.im.k | 0) % 12 + 12) % 12, scale: IM_SCALES.some((x) => x[0] === o.im.sc) ? o.im.sc : 'Minor pentatonic', backing: typeof o.im.bk === 'string' ? o.im.bk : 'mine', bpm: Math.max(40, Math.min(220, o.im.bpm | 0 || 92)), grid: o.im.g === 4 ? 4 : 2, style: ['strum', 'hold', 'mine', 'off'].includes(o.im.sty) ? o.im.sty : 'strum', reps: [1, 2, 3, 4].includes(o.im.r) ? o.im.r : 1, name: String(o.im.nm || '').slice(0, 40),
          notes: o.im.n.slice(0, 2000).filter((n) => Array.isArray(n) && n.every((x) => Number.isInteger(x))).map((n) => ({ step: Math.max(0, n[0]), len: Math.max(1, Math.min(64, n[1])), midi: Math.max(24, Math.min(100, n[2])), v: Math.max(0.1, Math.min(1, n[3] / 100)) })) };
        const unN = (a) => (Array.isArray(a) ? a : []).slice(0, 2000).filter((n) => Array.isArray(n) && n.every((x) => Number.isInteger(x))).map((n) => ({ step: Math.max(0, n[0]), len: Math.max(1, Math.min(64, n[1])), midi: Math.max(24, Math.min(100, n[2])), v: Math.max(0.1, Math.min(1, n[3] / 100)) }));
        if (Array.isArray(o.im.t) && o.im.t.length) im.tracks = o.im.t.slice(0, 8).filter((x) => Array.isArray(x)).map((x) => ({ name: String(x[0] || '').slice(0, 24), kind: ['melody', 'bass', 'chords'].includes(x[1]) ? x[1] : 'melody', mute: !!x[2], notes: unN(x[3]) }));
        if (im.tracks && !im.notes.length) im.notes = im.tracks.reduce((a, tr) => a.concat(tr.notes), []);
      }
      return { prog, im };
    } catch (e) { return null; }
  }
  function ideaLink() {
    let base = '';
    try { base = location.href.split('#')[0].split('?')[0]; } catch (e) {}
    return base + '?idea=' + ideaPack() + '#' + (TAB === 'improv' ? 'studio' : 'progression');
  }
  function chordChart() {
    if (!P.slots.length) return '';
    const key = AN && AN.key ? (S.flats ? FLAT_NAMES : SHARP_NAMES)[AN.key.tonic] + ' ' + AN.key.mode : '';
    const lines = [`${P.slots.map((s) => s.name).join(' – ')}`, `${P.bpm} BPM${key ? ' · key of ' + key : ''} · strumming: ${rhythmOf(P.style).name}`, ''];
    P.slots.forEach((s, i) => {
      const sh = s.frets ? shapeOf(s) : null;
      const rn = AN && AN.chords && AN.chords[i] ? AN.chords[i].label : '';
      lines.push(`${String(i + 1).padStart(2)}. ${s.name.padEnd(9)} ${String(rn).padEnd(8)} ${s.beats} beat${s.beats === 1 ? ' ' : 's'}   ${sh ? 'tab ' + tabText(sh) : ''}`);
    });
    lines.push('', 'Made with Fretboard Theory Library');
    return lines.join('\n');
  }
  async function copyText(txt, okMsg) {
    try { await navigator.clipboard.writeText(txt); flash(okMsg); return true; } catch (e) {}
    const out = $('spOut');
    if (out) { out.hidden = false; out.value = txt; out.focus(); out.select(); }
    say('Copying is blocked here: the text is selected below, press Ctrl+C (⌘C on a Mac) to copy it.');
    return false;
  }
  function renderShare() {
    const p = $('sharePanel');
    if (!p) return;
    const n = P.slots.length, nn = IM.notes.length;
    const inClaude = inClaudeView();
    const canShare = !!(navigator.share) && !inClaude;
    p.innerHTML = `<div class="gp-head"><b>Share and export</b><button type="button" class="ib" id="shareClose" aria-label="Close">${ICON.x}</button></div>`
      + `<p class="sp-sum">${n ? `<b>Your progression:</b> ${esc(P.slots.slice(0, 10).map((s) => s.name).join(' '))}${n > 10 ? ' …' : ''} · ${P.bpm} BPM` : 'No progression yet.'}${nn ? `<br><b>Your Studio melody:</b> ${nn} notes over ${esc(IM.backing === 'mine' ? 'your progression' : (COMMON_PROGS.find((d) => d.id === IM.backing) || { name: 'a backing' }).name)}` : ''}</p>`
      + `<div class="sp-sec"><h4>Share the idea</h4><div class="sp-btns"><button type="button" class="tapbtn strong" data-sp="link"${n || nn ? '' : ' disabled'}>Copy a link to it</button>${canShare ? `<button type="button" class="tapbtn" data-sp="native"${n || nn ? '' : ' disabled'}>Share…</button>` : ''}</div>`
      + `<p class="sp-note">${inClaude ? 'Links that carry an idea work on your own hosted site. In this preview, export the MIDI or copy the chord chart instead.' : 'Whoever opens the link sees your chords, tempo, strumming and Studio melody, and can open them in their own copy of the site.'}</p></div>`
      + `<div class="sp-sec"><h4>Take it to your DAW</h4><div class="sp-btns"><button type="button" class="tapbtn" data-sp="midiprog"${n ? '' : ' disabled'}>MIDI: progression</button><button type="button" class="tapbtn" data-sp="midiim"${nn || n ? '' : ' disabled'}>MIDI: Studio melody</button></div><p class="sp-note">Chords, bass${nn ? ', melody' : ''}, tempo, key and chord names as markers. Choose more options with the <b>MIDI for your DAW</b> buttons on the Progression and Studio tabs.</p></div>`
      + `<div class="sp-sec"><h4>Copy as text</h4><div class="sp-btns"><button type="button" class="tapbtn" data-sp="chart"${n ? '' : ' disabled'}>Chord chart</button><button type="button" class="tapbtn" data-sp="tab"${nn ? '' : ' disabled'}>Melody as tab</button></div><p class="sp-note">For a message, a lyric sheet or a lesson: chord names, numbers, beats and shapes, or your melody as guitar tab.</p><textarea class="sp-out" id="spOut" hidden readonly aria-label="Text to copy"></textarea></div>`;
    try { p.insertAdjacentHTML('beforeend', offlineHtml()); } catch (e) {}
  }
  // ---- Offline and as an app (the service worker is sw.js, next to index.html) ----
  const OFF = { prompt: null, sw: false, state: '' };
  const offlineOk = () => { try { return 'serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !inClaudeView() && window.top === window; } catch (e) { return false; } };
  function offlineInit() {
    if (!offlineOk()) return;
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); OFF.prompt = e; try { if (!$('sharePanel').hidden) renderShare(); } catch (err) {} });
    window.addEventListener('appinstalled', () => { OFF.prompt = null; OFF.state = 'installed'; });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then(() => { OFF.sw = true; }).catch(() => {});
      navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.type === 'cache-all-done') { OFF.state = 'sounds'; try { localStorage.setItem('fretboard-offline-all', '1'); } catch (err) {} say('All the guitar sounds are kept on this device now: the site works without internet.'); try { if (!$('sharePanel').hidden) renderShare(); } catch (err) {} } });
    });
  }
  function offlineHtml() {
    if (!offlineOk()) return '';
    const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent || '');
    let all = false;
    try { all = localStorage.getItem('fretboard-offline-all') === '1'; } catch (e) {}
    const inst = standalone ? '<span class="sp-note">Running as an app.</span>' : OFF.prompt ? '<button type="button" class="tapbtn strong" data-sp="install">Install as an app</button>' : '';
    return `<div class="sp-sec"><h4>Use it offline</h4><div class="sp-btns">${inst}<button type="button" class="tapbtn" data-sp="offline"${OFF.state === 'caching' ? ' disabled' : ''}>${all ? 'Update the offline sounds' : 'Keep all guitar sounds offline'}</button></div>`
      + `<p class="sp-note">Once opened, the site keeps working without internet; the guitar sound you use is kept too. ${all ? 'Every guitar sound is kept on this device.' : 'Press the button to keep all the guitar sounds too (about 7 MB).'}${!standalone && !OFF.prompt ? (ios ? ' On an iPhone or iPad: Share, then Add to Home Screen, to open it like an app.' : ' To open it like an app, use your browser’s menu: Install app or Add to Home screen.') : ''}</p></div>`;
  }
  function openShare(open) {
    const p = $('sharePanel');
    if (!p) return;
    p.hidden = !open;
    $('shareBtn').setAttribute('aria-expanded', String(!!open));
    if (open) { closeInfo(); openGuide(false); try { openAcct(false); } catch (e) {} renderShare(); }
  }
  function shareClick(t) {
    if (t.closest('#shareBtn')) { openShare($('sharePanel').hidden); return true; }
    if (t.closest('#shareClose')) { openShare(false); return true; }
    const sp = t.closest('[data-sp]');
    if (sp) {
      const a = sp.getAttribute('data-sp');
      if (a === 'install' && OFF.prompt) { const pr = OFF.prompt; OFF.prompt = null; pr.prompt(); pr.userChoice.then(() => renderShare()).catch(() => {}); return true; }
      if (a === 'offline') {
        if (!navigator.serviceWorker || !navigator.serviceWorker.controller) { say('Offline use starts after the next visit: reload the page once, then press this again.'); return true; }
        OFF.state = 'caching'; sp.disabled = true; say('Keeping the guitar sounds on this device…');
        navigator.serviceWorker.controller.postMessage({ type: 'cache-all', urls: Object.keys(SAMPLED).concat(['muted']).reduce((a, k) => a.concat(['snd/' + k + '.json', 'snd/' + k + '.mp3']), []) });
        return true;
      }
      if (a === 'link') { const url = ideaLink(); copyText(url, 'Link copied'); if (url.length > 7000) say('That link is very long (a big progression or melody); some apps may cut it. The MIDI file always works.'); }
      if (a === 'native') { try { navigator.share({ title: 'My idea · Fretboard Theory Library', text: P.slots.map((s) => s.name).join(' ') + ' · ' + P.bpm + ' BPM', url: ideaLink() }).catch(() => {}); } catch (e) {} }
      if (a === 'midiprog' || a === 'midiim') {
        const s = a === 'midiim' ? studioSong() : progSong();
        if (!s) { say(a === 'midiim' ? 'The Studio has nothing to export yet.' : 'Add some chords first.'); return true; }
        saveMidi(s.file, midiFile(s.song), (m) => say(m));
      }
      if (a === 'chart') copyText(chordChart(), 'Chord chart copied');
      if (a === 'tab') copyText((IM.name ? IM.name + '\n' : '') + imTab(), 'Tab copied');
      return true;
    }
    if (!$('sharePanel').hidden && !t.closest('#sharePanel')) openShare(false);
    return false;
  }
  // an idea that arrives by link: show what it is, and open it only when asked
  let IDEA = null;
  function renderIdeaBar() {
    const bar = $('ideaBar');
    if (!bar) return;
    bar.hidden = !IDEA;
    if (!IDEA) { bar.innerHTML = ''; return; }
    const pr = IDEA.prog, n = pr.slots.length, nn = IDEA.im ? IDEA.im.notes.length : 0;
    bar.innerHTML = `<p><b>Someone shared an idea with you:</b> ${n ? esc(pr.slots.slice(0, 10).map((s) => s.name).join(' ')) + (n > 10 ? ' …' : '') + ' at ' + pr.bpm + ' BPM' : ''}${nn ? (n ? ', and ' : '') + 'a melody of ' + nn + ' notes' : ''}.${P.slots.length ? ' Opening it replaces your current progression (save yours first if you want to keep it).' : ''}</p>`
      + `<button type="button" class="tapbtn strong" data-idea="open">Open it</button><button type="button" class="tapbtn" data-idea="no">No thanks</button>`;
  }
  function ideaClick(t) {
    const b = t.closest('[data-idea]');
    if (!b) return false;
    if (b.getAttribute('data-idea') === 'open' && IDEA) {
      const pr = IDEA.prog;
      if (pr.slots.length) {
        P.slots = pr.slots; P.bpm = pr.bpm; P.style = pr.style;
        (pr.customs || []).forEach((c) => { if (!P.customs.some((x) => x.id === c.id)) P.customs.push(c); });
        try { syncCustoms(); } catch (e) {}
        saveProg(); renderProg();
      }
      if (IDEA.im) { imApply(Object.assign({}, IDEA.im)); }
      say('Opened the shared idea.');
      setTab(IDEA.im && IDEA.im.notes.length && !pr.slots.length ? 'improv' : (location.hash || '').indexOf('studio') >= 0 ? 'improv' : 'progression');
    }
    IDEA = null;
    try { history.replaceState(null, '', location.href.replace(/\?idea=[^#]*/, '')); } catch (e) {}
    renderIdeaBar();
    return true;
  }
  /* ---------- Change a chord's type (triad, 7th, 9th, sus, 6…) without changing its root or bass ---------- */
  const SLOT_TYPES = [
    ['Triads', ['', 'm', '°', '+', 'sus2', 'sus4']],
    ['7ths and 6ths', ['maj7', '7', 'm7', 'm7♭5', '°7', 'm(maj7)', '6', 'm6', '7sus4']],
    ['9ths and altered', ['maj9', '9', 'm9', '7♭9', '7♯9']],
  ];
  const slotRootName = (sl) => sl.tones[0].name;
  function slotTypeHtml(sl, i) {
    if (!sl.tones || !sl.tones.length) return '';
    const root = sl.tones[0].pc;
    const cur = chordSym(root, sl.tones.map((t) => t.pc));
    const rn = slotRootName(sl);
    const opts = SLOT_TYPES.map(([g, list]) => `<optgroup label="${g}">${list.map((s) => `<option value="${esc(s)}"${cur === s ? ' selected' : ''}>${esc(rn + s)}</option>`).join('')}</optgroup>`).join('');
    return `<label class="slot-type"><span class="sr">Chord type for ${esc(sl.name)}</span><select data-slottype="${i}" title="Change the chord type: triad, 7th, 9th…">${cur === null ? `<option value="" selected disabled>${esc(sl.name)}</option>` : ''}${opts}</select></label>`;
  }
  // rebuild the chord with another type, keeping its root, its spelling, its bass note and a shape near the old one
  function slotRetype(sl, sym) {
    const qi = ARP_ENTRIES.findIndex((e) => e.sym === sym);
    if (qi < 0 || !sl.tones || !sl.tones.length) return false;
    const root = sl.tones[0].pc, rn = sl.tones[0].name;
    const forced = rn.indexOf('♭') >= 0 ? true : rn.indexOf('♯') >= 0 ? false : undefined;
    let ch = pickerChord(qi, root, S.flats, forced);
    if (Number.isInteger(sl.bass) && sl.bass !== root) ch = withBass(ch, sl.bass, ch.flats);
    const old = sl.frets ? shapeOf(sl) : null;
    const forms = chordShapes(ch.tones, 4, ch.bass).list;
    let fr = null;
    if (forms.length) {
      const target = old ? old.min : forms[0].min;
      fr = forms.reduce((a, f) => (Math.abs(f.min - target) < Math.abs(a.min - target) ? f : a), forms[0]).frets.slice();
    }
    sl.name = ch.name;
    sl.tones = ch.tones.map((t) => ({ name: t.name, pc: t.pc, label: t.label, semis: t.semis || 0 }));
    sl.frets = fr;
    return true;
  }
  // every chord at once: triads, 7ths or 9ths, the way the key would build them (I → Imaj7 → Imaj9, V → V7 → V9…)
  function progLevel(level) {
    if (!P.slots.length) return;
    const key = AN && AN.key ? { tonic: AN.key.tonic, mode: AN.key.mode } : null;
    let n = 0;
    P.slots.forEach((sl) => {
      const root = sl.tones[0].pc;
      const sym = chordAtLevel(root, sl.tones.map((t) => t.pc), level, key);
      if (sym !== undefined && sym !== null && chordSym(root, sl.tones.map((t) => t.pc)) !== sym && slotRetype(sl, sym)) n++;
    });
    saveProg();
    renderProg();
    const nm = { triad: 'triads', '7th': '7th chords', '9th': '9th chords' }[level];
    say(n ? `Changed ${n} chord${n === 1 ? '' : 's'} to ${nm}${key ? ', built from the notes of ' + (S.flats ? FLAT_NAMES : SHARP_NAMES)[key.tonic] + ' ' + key.mode : ''}: ${P.slots.map((s) => s.name).join(' ')}.` : `Already ${nm}.`);
  }
  function slotHtml(sl, i) {
    const sh = shapeOf(sl);
    const forms = chordShapes(sl.tones, 4, sl.bass).list;
    const fi = sl.frets ? forms.findIndex((f) => f.frets.join(',') === sl.frets.join(',')) : -1;
    const form = sh ? shapeLabel(sh) : 'No simple shape';
    const formTxt = forms.length > 1 && fi >= 0 ? (fi + 1) + '/' + forms.length + ' · ' + form : form;
    const last = i === P.slots.length - 1;
    const ib = (act, icon, label, dis) => `<button type="button" class="ib" data-act="${act}" data-i="${i}" aria-label="${esc(label)}"${dis ? ' disabled' : ''}>${icon}</button>`;
    return `<div class="slot${i === PL.active && PL.on ? ' playing' : ''}" data-slot="${i}" draggable="true" role="group" aria-label="Chord ${i + 1} of ${P.slots.length}: ${esc(slotName(sl))}, ${sl.beats} beats">`
      + `<div class="slot-top"><span class="num">${i + 1}</span><span class="slot-tools">${ib('edit', ICON.edit, 'Edit ' + sl.name)}${ib('del', ICON.x, 'Remove ' + sl.name + ' from the progression')}</span></div>`
      + `<button type="button" class="slot-hear" data-act="hear" data-i="${i}" aria-label="Hear ${esc(sl.name)}"><small>${esc((AN && AN.chords[i] ? AN.chords[i].label : sl.roman) + (AN && AN.chords[i] && Number.isInteger(sl.bass) && sl.name.indexOf('/') > 0 ? '/' + sl.name.split('/')[1] : '')) || '&nbsp;'}</small><b>${esc(sl.name)}</b>`
      + (sh ? `<span class="mini">${shapeSvg(sh, sl.tones, sl.name)}</span><span class="tabtxt">${esc(tabText(sh))}</span>` : '<span class="tabtxt">notes only</span>')
      + `</button>`
      + `<div class="slot-row">${ib('fprev', ICON.prev, 'Previous shape for ' + sl.name, forms.length < 2)}<span class="slot-lbl" title="Shape">${esc(formTxt)}</span>${ib('fnext', ICON.next, 'Next shape for ' + sl.name, forms.length < 2)}</div>`
      + `<div class="slot-row">${ib('bminus', ICON.minus, 'Fewer beats for ' + sl.name, sl.beats <= 1)}<span class="slot-lbl">${sl.beats} ${sl.beats === 1 ? 'beat' : 'beats'}</span>${ib('bplus', ICON.plus, 'More beats for ' + sl.name, sl.beats >= 8)}</div>`
      + `<div class="slot-row">${ib('left', ICON.earlier, 'Move ' + sl.name + ' earlier', i === 0)}${ib('dup', ICON.copy, 'Duplicate ' + sl.name)}${ib('right', ICON.later, 'Move ' + sl.name + ' later', last)}</div>`
      + slotTypeHtml(sl, i)
      + `<label class="slot-style"><span class="sr">Pattern for ${esc(sl.name)}</span><select data-slotstyle="${i}">`
      + `<option value=""${sl.style ? '' : ' selected'}>Default pattern</option>`
      + allRhythms().map((r) => `<option value="${r.id}"${sl.style === r.id ? ' selected' : ''}>${esc(r.name)}</option>`).join('')
      + `</select></label>`
      + `<span class="bar"></span></div>`;
  }

  /* ---------- Analysis of your progression: key, each chord's type, number and job, cadences, and what kind of progression it is ---------- */
  let AN = null;
  const FN_NAME = { T: 'Home', PD: 'Away', D: 'Tension' };
  const KIND_NAME = { diatonic: 'In the key', secondary: 'Secondary dominant', borrowed: 'Borrowed', chromatic: 'Outside the key', blues: 'Blues chord', tritone: 'Tritone sub', neapolitan: 'Neapolitan', modal: 'Dorian' };
  const typeName = (sym, c) => { const e = ARP_ENTRIES.find((x) => x.sym === sym); return (e ? e.name.replace(' triad', '') : 'Custom chord') + (c && Number.isInteger(c.bass) && c.name.indexOf('/') > 0 ? ', ' + c.name.split('/')[1] + ' in the bass' : ''); };
  function renderAnalysis() {
    const box = $('progAna');
    if (!box) return;
    const sum = $('secAnaSum');
    if (!AN || P.slots.length < 2) {
      box.innerHTML = '<p class="hint">Add at least two chords and the analysis appears here: the key, what kind of progression it is (a 2–5–1, a pop loop…), each chord\u2019s job, and what to play next.</p>';
      if (sum) sum.textContent = '';
      return;
    }
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    const k = AN.key;
    const keyName = names[k.tonic] + ' ' + k.mode;
    const formula = AN.chords.map((c) => c.label + (Number.isInteger(c.bass) && c.name.indexOf('/') > 0 ? '/' + c.name.split('/')[1] : '')).join(' – ');
    const norm = (s) => s.replace(/[°ø+]/g, '');
    const types = AN.matches.length
      ? AN.matches.map((m) => `<div class="anmatch"><b>${esc(m.name)}</b> <span class="anf">${esc(m.alt)}</span>${m.sameKey === false ? ` <span class="anf">counted in ${esc((S.flats ? FLAT_NAMES : SHARP_NAMES)[m.tonic])} ${m.mode}</span>` : ''}<p>${esc(m.hint)}</p></div>`).join('')
      : `<div class="anmatch"><b>Your own progression</b><p>It is not one of the well-known loops, so it is all yours. The notes below show how it moves.</p></div>`;
    const has251 = AN.notes.some((x) => x.kind === '251') || AN.matches.some((m) => m.id === '251' || m.id === 'm251');
    const cards = AN.chords.map((c, i) => `<div class="anchord ${c.kind}"><small>${i + 1}</small><b>${esc(c.name)}</b><span class="antype">${esc(typeName(c.sym, c))}</span><span class="anroman">${esc(c.label + (Number.isInteger(c.bass) && c.name.indexOf('/') > 0 ? '/' + c.name.split('/')[1] : ''))}</span>`
      + (c.fn ? `<span class="anfn fn-${c.fn}">${esc(FN_NAME[c.fn])}</span>` : '') + `<span class="ankind">${esc(KIND_NAME[c.kind])}</span></div>`).join('');
    const last = AN.chords[AN.chords.length - 1];
    const nexts = nextMoves(last.base, k.mode).slice(0, 4).map((m) => {
      const r = chordFromRoman(m.to, k.tonic);
      if (!r) return '';
      const qi = ARP_ENTRIES.findIndex((e) => e.sym === r.sym);
      const ch = pickerChord(qi < 0 ? 0 : qi, r.root, S.flats);
      return `<button type="button" class="nxbtn ${m.kind}" data-ana-add="${r.root}:${esc(r.sym)}" title="${esc(m.why)}"><b>${esc(ch.name)}</b><small>${esc(m.to)}</small></button>`;
    }).join('');
    const sc = k.mode === 'major' ? [['e0', 'major scale'], ['e4', 'major pentatonic']] : [['e1', 'natural minor scale'], ['e5', 'minor pentatonic'], ['e6', 'blues scale']];
    box.innerHTML = `<div class="anhead"><div><span class="ankey">Key: <b>${esc(keyName)}</b></span> <span class="hint">${k.fit}% of the chords are in the key${k.alt && k.alt[0] ? ' · could also be ' + esc(names[k.alt[0].tonic] + ' ' + k.alt[0].mode) : ''}</span></div>`
      + `<button type="button" class="tapbtn" data-ana="key">Open ${esc(keyName)} in the Key explorer</button></div>`
      + `<div class="anrow"><h4>What kind of progression</h4>${types}<p class="anformula">In numbers: <b>${esc(formula)}</b>${has251 ? ' · <span class="an251">contains a 2–5–1</span>' : ' · no 2–5–1 in it'}</p></div>`
      + `<div class="anrow"><h4>Each chord</h4><div class="anchords">${cards}</div><p class="hint"><span class="anfn fn-T">Home</span> rests, <span class="anfn fn-PD">Away</span> moves off, <span class="anfn fn-D">Tension</span> wants to resolve.</p></div>`
      + (AN.notes.length ? `<div class="anrow"><h4>What is happening</h4><ul class="annotes">${AN.notes.map((x) => `<li>${esc(x.text)}</li>`).join('')}</ul></div>` : '')
      + (nexts ? `<div class="anrow"><h4>Try next, after ${esc(last.name)}</h4><div class="annext">${nexts}</div><p class="hint">Tap one to add it.</p></div>` : '')
      + `<div class="anrow"><h4>Write a melody with</h4><div class="annext">${sc.map(([id, nm]) => `<button type="button" class="tapbtn" data-ana-scale="${id}:${k.tonic}">${esc(names[k.tonic] + ' ' + nm)}</button>`).join('')}</div></div>`;
    if (sum) sum.textContent = keyName + (AN.matches[0] ? ' · ' + AN.matches[0].name : '') + (has251 ? ' · 2–5–1' : '');
  }
  function anaClick(t) {
    const add = t.closest('[data-ana-add]');
    if (add) {
      const [root, sym] = add.dataset.anaAdd.split(':');
      const qi = ARP_ENTRIES.findIndex((e) => e.sym === sym);
      addToProg(pickerChord(qi < 0 ? 0 : qi, +root, S.flats));
      return true;
    }
    const scb = t.closest('[data-ana-scale]');
    if (scb) {
      const [id, root] = scb.dataset.anaScale.split(':');
      S.key = +root; S.id = id; S.pat = 'all'; S.pos = 'all'; S.chord = 'none'; S.cx = null;
      render();
      if (LAYOUT === 'tabs') setTab('fretboard'); else showBoard();
      return true;
    }
    const kb = t.closest('[data-ana="key"]');
    if (kb && AN) { setHome(AN.key.tonic, AN.key.mode); setTab('keys'); return true; }
    return false;
  }

  function renderProg() {
    // chords saved as "A (custom)" before the site knew names like A13 or A7♯5 get their real name
    P.slots.forEach((sl) => {
      if (!/ \(custom\)$/.test(sl.name || '') || !sl.tones || !sl.tones.length) return;
      const root = sl.tones[0].pc, lab = chordLabel(sl.tones.map((t) => t.pc), root);
      if (lab !== null) sl.name = (S.flats ? FLAT_NAMES : SHARP_NAMES)[root] + lab;
    });
    const n = P.slots.length;
    try { if (IM.backing === 'mine' && !IMP.on) renderImprov(); } catch (e) {}
    try { AN = n ? analyzeProg(P.slots, { hk: S.hk, hm: S.hm }) : null; } catch (e) { AN = null; }
    $('progSlots').innerHTML = n
      ? P.slots.map(slotHtml).join('')
      : '<p class="slots-empty">Nothing here yet. Pick one of the <b>Chord suggestions</b> just below (<b>Use this</b>), or find any chord further down and press <b>Add</b>.</p>';
    const beats = P.slots.reduce((a, s) => a + s.beats, 0);
    const eff = P.bpm * P.speed;
    const secs = Math.round((beats * 60) / eff);
    $('progSum').textContent = n
      ? n + (n === 1 ? ' chord' : ' chords') + ' · ' + beats + ' beats · ' + (beats % 4 === 0 ? beats / 4 + (beats === 4 ? ' bar' : ' bars') : 'about ' + (beats / 4).toFixed(1) + ' bars') + ' · ' + secs + ' s at ' + Math.round(eff) + ' BPM'
      : '';
    paintTempo();
    renderPatterns();
    if (!PL.on) renderRhythm(P.style, -1);
    $('loop').checked = P.loop;
    $('click').checked = P.click;
    $('progClear').disabled = !n;
    qsa(document, '[data-proglevel]').forEach((b) => { b.disabled = !n; });
    $('progClear').textContent = clearArmed ? 'Click again to clear' : 'Clear all';
    // one-line summaries on the folded section headings
    $('secChordsSum').textContent = n ? n + (n === 1 ? ' chord' : ' chords') + ' · ' + P.slots.map((s) => s.name).slice(0, 8).join(' ') + (n > 8 ? ' …' : '') : 'empty';
    try {
      const ps = $('playStyle');
      if (ps) {
        const groups = [];
        allRhythms().forEach((r) => { const g = CUSTOM_RHYTHMS.includes(r) ? 'Your patterns' : r.group || 'Patterns'; let x = groups.find((y) => y[0] === g); if (!x) groups.push(x = [g, []]); x[1].push(r); });
        ps.innerHTML = groups.map(([g, list]) => `<optgroup label="${esc(g)}">${list.map((r) => `<option value="${esc(r.id)}"${r.id === P.style ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</optgroup>`).join('');
      }
    } catch (e) {}
    $('secPlaySum').textContent = P.bpm + ' BPM · ' + SPEED_LABEL[P.speed] + (P.loop ? ' · loop' : '') + (P.click ? ' · click' : '');
    $('secRhythmSum').textContent = rhythmOf(P.style).name;
    if (typeof LIB !== 'undefined' && LIB.mode !== 'loading') renderLib();
    renderAnalysis();
    syncTransport();
  }

  /* ---------- pattern list, your own patterns, and the on/off switches ---------- */
  const VIEW = { sugg: true, chart: true, tips: true };
  try { Object.assign(VIEW, JSON.parse(localStorage.getItem('fretboard-view') || '{}')); } catch (e) {}
  const saveView = () => { try { localStorage.setItem('fretboard-view', JSON.stringify(VIEW)); } catch (e) {} };
  function syncCustoms() {
    CUSTOM_RHYTHMS.length = 0;
    P.customs.forEach((r) => CUSTOM_RHYTHMS.push(r));
  }
  syncCustoms();
  const allRhythms = () => RHYTHMS.concat(CUSTOM_RHYTHMS);
  // a pattern in a few symbols, one group per beat: ↓ ↓↑ ·↑ ↓↑
  function patternMini(r) {
    if (r.picks) {
      const g = r.grid || 2, n = Math.min(r.picks.length, g * 4);
      const out = [];
      for (let i = 0; i < n; i += g) out.push(r.picks.slice(i, i + g).map((m) => (m ? (m & (m - 1) ? '‖' : '•') : '·')).join(''));
      return 'fingers ' + out.join(' ');
    }
    if (r.id === 'hold') return '↓ let it ring';
    if (r.id === 'arp') return 'B 3 2 1 2 3';
    if (!r.steps) return '';
    const g = r.grid || 2, n = Math.min(r.steps.length, g * (r.beats || 4));
    const out = [];
    for (let i = 0; i < n; i += g) out.push(r.steps.slice(i, i + g).split('').map((c) => (c === '.' ? '·' : RSYM[c] || c)).join(''));
    return esc(out.join(' '));
  }
  function renderPatterns() {
    const btn = (r) => `<button type="button" class="qbtn pchip${r.custom ? ' mine' : ''}" data-seg="pstyle" data-v="${r.id}" aria-pressed="${r.id === P.style}" title="${esc(r.hint)}"><b>${esc(r.name)}</b><span class="pmini" aria-hidden="true">${patternMini(r)}</span></button>`;
    const groups = [];
    if (CUSTOM_RHYTHMS.length) groups.push({ name: 'My patterns', items: CUSTOM_RHYTHMS.slice() });
    if (VIEW.sugg) RHYTHMS.forEach((r) => { let g = groups.find((x) => x.name === r.group); if (!g) groups.push(g = { name: r.group, items: [] }); g.items.push(r); });
    else {
      const cur = RHYTHMS.find((r) => r.id === P.style);
      if (cur) groups.push({ name: 'Current', items: [cur] });
    }
    let h = groups.map((g) => `<div class="rgroup"><small>${esc(g.name)}</small><div class="qbtns">${g.items.map(btn).join('')}</div></div>`).join('');
    if (!VIEW.sugg && !CUSTOM_RHYTHMS.length) h += '<p class="hint2">Suggested patterns are hidden. Press New pattern to make your own.</p>';
    $('styleSeg').innerHTML = h;
    qsa($('progPanel'), '[data-view]').forEach((c) => { c.checked = !!VIEW[c.getAttribute('data-view')]; });
    const pp = $('progPanel');
    if (pp && pp.classList) pp.classList.toggle('notips', !VIEW.tips);
    $('rhythmView').hidden = !VIEW.chart;
    renderEditor();
  }

  /* pattern editor: pick a stroke, tap the boxes */
  const TOOLS = [['D', '↓', 'Down'], ['U', '↑', 'Up'], ['d', '↓', 'Soft down'], ['u', '↑', 'Soft up'], ['x', '×', 'Muted'], ['C', '↓', 'Top strings'], ['K', '↑', 'Short chop'],
    ['B', 'B', 'Bass'], ['A', 'b', 'Other bass'], ['P', '•', 'Pluck top 3'], ['T', 'B•', 'Bass + pluck'], ['1', '1', '1st string'], ['2', '2', '2nd string'], ['3', '3', '3rd string'], ['M', 'PM', 'Palm mute'], ['.', '', 'Erase']];
  let ED_MORE = false;
  try { ED_MORE = localStorage.getItem('fretboard-edmore') === '1'; } catch (e) {}
  const ED = { more: ED_MORE, fsCur: 0, fsTogether: false, fsHist: [], open: false, id: null, name: '', grid: 2, beats: 4, steps: [], picks: [], mode: 'strum', swing: false, short: false, tool: 'D', armedDel: null, tx: null, txDir: 'beat', txAuto: true, txMsg: '', metro: false, take: null, takeGrid: 0, takeX: 1, fit: 0, padSlot: 0 };
  const STR_NAMES = ['E', 'A', 'D', 'G', 'B', 'e'];
  const COUNT_NAMES = { 2: ['', '&'], 3: ['', 'trip', 'let'], 4: ['', 'e', '&', 'a'] };
  function openEditor(from, quiet) {
    if (!quiet) { try { localStorage.removeItem('fretboard-ed-closed'); } catch (e) {} }
    const r = from ? rhythmOf(from) : null;
    let steps = '', grid = 2, beats = 4;
    if (r && r.steps) { steps = r.steps; grid = r.grid; beats = r.beats || Math.round(r.steps.length / r.grid); }
    else if (r && r.id === 'hold') steps = 'D.......';
    else if (r && r.id === 'arp') steps = 'B321A123';
    else steps = '........';
    if (beats > GROOVE_MAX_BEATS) { steps = steps.slice(0, grid * GROOVE_MAX_BEATS); beats = GROOVE_MAX_BEATS; }
    const picks = r && r.picks ? r.picks.slice(0, grid * beats) : new Array(grid * beats).fill(0);
    Object.assign(ED, { open: true, id: r && r.custom ? r.id : null, name: r ? (r.custom ? r.name : 'My ' + r.name) : 'My pattern', grid, beats, steps: steps.split(''), picks, mode: r && r.picks ? 'pick' : 'strum', swing: !!(r && r.swing), short: !!(r && r.short), tool: 'D' });
    renderEditor();
    const box = $('rhythmEdit');
    if (!quiet && box && box.scrollIntoView) { wantJump = true; box.scrollIntoView({ block: 'nearest', behavior: calmMotion() ? 'auto' : 'smooth' }); }
  }
  function focusIn(sel) {
    const el = document.querySelector && document.querySelector(sel);
    try { revealPage(el); } catch (e) {}
    if (el && el.scrollIntoView) { wantJump = true; el.scrollIntoView({ block: 'center', behavior: calmMotion() ? 'auto' : 'smooth' }); }
  }
  const draftOf = (id) => cleanRhythm(Object.assign({ id, name: ED.name, grid: ED.grid, beats: ED.beats, steps: ED.steps.join(''), swing: ED.swing, short: ED.short }, ED.mode === 'pick' ? { picks: ED.picks } : {}));
  const draft = () => draftOf(ED.id || 'cdraft');
  const edEmpty = () => (ED.mode === 'pick' ? ED.picks.every((m) => !m) : ED.steps.every((c) => c === '.'));
  function renderEditor() {
    const box = $('rhythmEdit');
    if (!box) return;
    box.hidden = !ED.open;
    if (!ED.open) { box.innerHTML = ''; return; }
    const segb = (key, v, label, on) => `<button type="button" data-ed="${key}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
    const names = COUNT_NAMES[ED.grid];
    const cnt = (i) => (i % ED.grid === 0 ? String((Math.floor(i / ED.grid) % 4) + 1) : names[i % ED.grid]);
    const barc = (i) => (i && i % (ED.grid * 4) === 0 ? ' bar' : '');
    const pick = ED.mode === 'pick';
    let h = `<div class="rv-head"><b>${ED.id ? 'Edit pattern' : 'New pattern'}</b><span>${pick ? 'Tap the strings in the order you pick them, or tap the neck: each column is one step, and strings in the same column sound together.' : 'Pick a stroke below, then tap the boxes. Tap a box again to clear it.'}</span></div>`
      + `<div class="edtype" role="group" aria-label="Type of pattern">`
      + `<button type="button" class="edtypeb" data-ed="mode" data-v="strum" aria-pressed="${!pick}"><span class="edtype-ic" aria-hidden="true">↓↑</span><span class="edtype-t"><b>Strumming</b><small>Down and up strokes across the strings</small></span></button>`
      + `<button type="button" class="edtypeb" data-ed="mode" data-v="pick" aria-pressed="${pick}"><span class="edtype-ic" aria-hidden="true">p i m</span><span class="edtype-t"><b>Fingerstyle</b><small>Pick single strings, some at the same time</small></span></button></div>`
      + `<div class="row ed-row">`
      + `<label class="field"><span>Name</span><input type="text" id="edName" maxlength="40" value="${esc(ED.name).replace(/"/g, '&quot;')}" autocomplete="off"></label>`
      + `<label class="field"><span>Length</span><select id="edBeats">${[1, 2, 3, 4, 5, 6, 7, 8, 12, 16].map((b) => `<option value="${b}"${b === ED.beats ? ' selected' : ''}>${b} ${b === 1 ? 'beat' : 'beats'}</option>`).join('')}</select></label>`
      + `<div class="field"><span>Subdivision</span><div class="seg">${segb('grid', 2, '8ths', ED.grid === 2)}${segb('grid', 3, 'Triplets', ED.grid === 3)}${segb('grid', 4, '16ths', ED.grid === 4)}</div></div>`
      + (ED.grid === 2 ? `<div class="field"><span>Feel</span><div class="seg">${segb('swing', 0, 'Straight', !ED.swing)}${segb('swing', 1, 'Swing', ED.swing)}</div></div>` : '')
      + `<div class="field"><span>Notes</span><div class="seg">${segb('short', 0, 'Let ring', !ED.short)}${segb('short', 1, 'Short', ED.short)}</div></div>`
      + `</div>`;
    if (!pick) {
      h += `<div class="field" style="margin:10px 0"><span>Stroke</span><div class="qbtns tools">`
        + TOOLS.map(([c, s, label]) => `<button type="button" class="qbtn tool" data-tool="${c === '.' ? 'erase' : c}" aria-pressed="${ED.tool === c}"><b>${s || '⌫'}</b> ${esc(label)}</button>`).join('')
        + `</div></div><div class="rv-grid edgrid">`
        + ED.steps.map((c, i) => `<button type="button" class="rv-cell${i % ED.grid === 0 ? ' beat' : ''}${barc(i)}${RCLASS[c] ? ' ' + RCLASS[c] : ''}" data-cell="${i}" aria-label="Step ${i + 1}: ${c === '.' ? 'rest' : esc((TOOLS.find((x) => x[0] === c) || ['', '', c])[2])}"><b>${RSYM[c] || ''}</b><small>${cnt(i)}</small></button>`).join('')
        + `</div>`;
    } else {
      // the fingerstyle builder: a neck to tap, high e on top like tab; each column is one step, strings in one column sound together
      const n = ED.picks.length;
      ED.fsCur = Math.max(0, Math.min(n - 1, ED.fsCur || 0));
      const FING = ['p', 'p', 'p', 'i', 'm', 'a'];   // the right hand: thumb on the three bass strings, then index, middle, ring
      const FNAME = { p: 'thumb', i: 'index', m: 'middle', a: 'ring' };
      h += `<div class="fsq" role="group" aria-label="Tap strings in order">`
        + `<span class="fsq-lbl">Tap strings in order:</span>`
        + [5, 4, 3, 2, 1, 0].map((s) => `<button type="button" class="fsstr${s < 3 ? ' bass' : ''}" data-fsstr="${s}" title="Pick the ${STR_NAMES[s]} string (${FNAME[FING[s]]}) at step ${ED.fsCur + 1}"><b>${STR_NAMES[s]}</b><small>${FING[s]}</small></button>`).join('')
        + `<button type="button" class="tapbtn fstog" data-fs="together" aria-pressed="${!!ED.fsTogether}" title="Strings you tap now sound at the same time">${ED.fsTogether ? '✓ Together' : 'Together'}</button>`
        + `<button type="button" class="tapbtn" data-fs="next">Next step →</button>`
        + `<button type="button" class="tapbtn" data-fs="rest">Rest</button>`
        + `<button type="button" class="tapbtn" data-fs="undo"${ED.fsHist.length ? '' : ' disabled'}>↶ Undo</button></div>`;
      h += `<div class="fsb" role="group" aria-label="Fingerstyle pattern on the neck">${fsGrain()}<div class="fslbls" aria-hidden="true">`
        + [5, 4, 3, 2, 1, 0].map((s) => `<span><b>${STR_NAMES[s]}</b><i>${FING[s]}</i></span>`).join('') + `<span></span></div>`;
      ED.picks.forEach((m, i) => {
        const on = [0, 1, 2, 3, 4, 5].filter((s) => m & (1 << s));
        const rows = on.map((s) => 5 - s);
        const pinch = on.length > 1;
        h += `<div class="fscol${i % ED.grid === 0 ? ' beat' : ''}${barc(i)}${i === ED.fsCur ? ' cur' : ''}${pinch ? ' pinch' : ''}" data-pc="${i}"${pinch ? ` style="--p1:${Math.min.apply(null, rows)};--p2:${Math.max.apply(null, rows)}"` : ''}>`
          + [5, 4, 3, 2, 1, 0].map((s) => `<button type="button" class="fscell${s < 3 ? ' wound' : ''}${m & (1 << s) ? ' on' : ''}${s < 3 ? ' bass' : ''}" data-s="${s}" data-f="${FING[s]}" data-pcell="${s}:${i}" aria-pressed="${!!(m & (1 << s))}" aria-label="${STR_NAMES[s]} string, step ${i + 1} (${cnt(i)})"></button>`).join('')
          + `<span class="fscount">${cnt(i)}</span></div>`;
      });
      h += `</div>`;
      h += `<div class="fsfoot"><span class="fsq-lbl">Start from:</span>`
        + FS_PRESETS.map((p) => `<button type="button" class="tapbtn lssmall" data-fspreset="${p.id}" title="${esc(p.hint)}">${esc(p.name)}</button>`).join('')
        + `<span class="fslegend"><b>p</b> thumb · <b>i</b> index · <b>m</b> middle · <b>a</b> ring. A glowing bar joins strings played together. A bass note on a string the chord does not use plays the chord’s bass.</span></div>`;
    }
    const pc = practiceChord();
    const chordOpts = P.slots.length ? `<label class="field padchord"><span>Chord on the pad</span><select id="padSlot">${P.slots.map((s, i) => `<option value="${i}"${i === Math.min(ED.padSlot, P.slots.length - 1) ? ' selected' : ''}>${i + 1}. ${esc(s.name)}</option>`).join('')}</select></label>` : '';
    const moreOpen = ED.more || REC.on || GTR.on || !!ED.take || !!ED.tx;
    h += `<details class="edmore" id="edMore"${moreOpen ? ' open' : ''}><summary>More ways to make a pattern <small>play it on the strum pad, record a take, or let the site hear your real guitar</small></summary>`;
    h += `<div class="recbox"><div class="recbar"><button type="button" class="tapbtn rec${REC.on ? ' live' : ''}" id="recBtn">${REC.on ? '■ Stop' : '● Record a take'}</button>`
      + `<label class="check"><input type="checkbox" id="recMetro"${ED.metro ? ' checked' : ''}${REC.on ? ' disabled' : ''}> Play to a click (${Math.round(P.bpm * P.speed)} BPM, 4-beat count-in)</label>`
      + `<label class="check"><input type="checkbox" id="txAuto"${ED.txAuto ? ' checked' : ''}> Set the tempo from my playing</label></div>`
      + `<p class="recstate" id="recState" role="status">${REC.on ? '' : esc(REC.msg || 'Record like into a DAW: press Record, then strum the pad below (or use the buttons or keyboard) as long as you like, at your own speed, pauses and all. Stop, or just stop playing for 3 seconds. The site finds the tempo, the beat, the subdivision and the part that repeats, and writes the pattern.')}</p>`
      + `<canvas class="takelane" id="takeLane" height="64"${REC.on || ED.take ? '' : ' hidden'} aria-label="Your take: every hit, with the beats and bars found in it"></canvas>`
      + takeCard() + `</div>`
      + `<div class="padwrap"><div class="padhead"><b>Strum pad</b><span>Drag down or up across the strings to strum, tap one string to pick it. Low E is at the top, as when you look down at your guitar. Plays ${esc(pc.name)}.</span>${chordOpts}</div>`
      + `<div class="strumpad${REC.on ? ' live' : ''}" id="strumPad">${padWood()}${[0, 1, 2, 3, 4, 5].map((s) => `<span class="pstr${s < 3 ? ' wound' : ''}" data-pstr="${s}" style="top:${((s + 0.5) / 6 * 100).toFixed(2)}%"><i>${STR_NAMES[s]}</i></span>`).join('')}</div>`
      + `<div class="padbtns">${[['D', '↓ Down'], ['U', '↑ Up'], ['d', '↓ Soft'], ['u', '↑ Soft'], ['x', '× Mute']].map(([k, l]) => `<button type="button" class="tapbtn" data-padhit="${k}">${l}</button>`).join('')}</div>`
      + `<p class="hint2">Keyboard: ↓ and ↑ arrows strum (hold Shift for soft), X mutes, keys 1–6 pick strings (1 = high e, 6 = low E).</p></div>`
      + `<div class="padwrap txwrap" id="txBlock"><div class="padhead"><b>From your guitar</b><span>Play the pattern on your real guitar and the site writes it down. Press <b>Listen to my guitar</b> and strum it live, or choose a recording. Start on beat 1 and play it once or twice. Each hit becomes a box: muted hits become ×, quieter ones become soft strums, and the tempo follows your playing. In Picking mode it works out which string each note was on, from the shape of ${esc(pc.name)}.</span></div>`
      + `<div class="txrow"><button type="button" class="tapbtn strong gtrbtn${GTR.on ? ' live' : ''}" id="gtrBtn" aria-pressed="${GTR.on}">${GTR.on ? ICON.stopf + ' Stop and write it down' : ICON.mic + ' Listen to my guitar'}</button>`
      + `<label class="tapbtn filebtn">Choose a recording<input type="file" id="txFile" accept="audio/*,video/*,.m4a,.mp3,.wav,.aac,.ogg,.webm,.caf"></label>`
      + `<div class="field"><span>Up or down strokes</span><div class="seg">${segb('txdir', 'beat', 'By beat (down on the beat)', ED.txDir === 'beat')}${segb('txdir', 'sound', 'From the sound', ED.txDir === 'sound')}</div></div>`
      + (ED.tx ? `<button type="button" class="tapbtn" id="txAgain">Read it again with these settings</button>` : '') + `</div>`
      + (ED.tx ? `<canvas class="txwave" id="txWave" height="90" aria-label="The recording, with each hit marked"></canvas><p class="txkey"><i class="k hit"></i> strum or note <i class="k ghost"></i> soft <i class="k mute"></i> muted</p>` : '')
      + `<div class="gtrlive" id="gtrLive"${GTR.on ? '' : ' hidden'}><div class="gtrmain"><div class="gtrmeter"><i id="gtrLevel"></i></div><div class="gtrdots" id="gtrDots"></div><p class="gtrinfo" id="gtrInfo">Listening… start strumming on beat 1.</p><p class="gtrchord" id="gtrChord"></p></div><button type="button" class="lsmini gtrmini" id="gtrMini" data-ls="circle" title="Open in the Key explorer"></button></div>`
      + `<p class="recstate" id="txState" role="status">${esc(ED.txMsg)}</p>`
      + `<p class="hint2">The sound never leaves your device. Allow the microphone when your browser asks, or choose a recording instead.</p></div></details>`
      + songTempoHtml('full')
      + `<div class="ed-actions"><button type="button" class="tapbtn key" id="edHear">Hear it</button><button type="button" class="tapbtn" id="edClear">Clear boxes</button>`
      + `<button type="button" class="tapbtn strong" id="edSave">${ED.id ? 'Save changes' : 'Save pattern'}</button><button type="button" class="tapbtn" id="edCancel">Close</button></div>`;
    box.innerHTML = h;
    const more = $('edMore');
    if (more && more.addEventListener) more.addEventListener('toggle', () => { ED.more = more.open; try { localStorage.setItem('fretboard-edmore', more.open ? '1' : '0'); } catch (e) {} });
    drawTx();
    drawTake();
  }

  /* ---------- reading a recording of a real guitar ---------- */
  function drawTx() {
    const cv = $('txWave');
    if (!cv || !ED.tx || !cv.getContext) return;
    const w = Math.max(200, Math.round(cv.clientWidth || 600));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = w * dpr;
    cv.height = 90 * dpr;
    const g = cv.getContext('2d');
    g.scale(dpr, dpr);
    const cs = getComputedStyle(document.documentElement);
    const col = (n) => cs.getPropertyValue(n).trim() || '#888';
    const wave = ED.tx.wave;
    g.fillStyle = col('--muted');
    g.globalAlpha = 0.45;
    for (let i = 0; i < w; i++) { const v = wave[Math.floor((i / w) * wave.length)] || 0; const hgt = Math.max(1, v * 80); g.fillRect(i, 45 - hgt / 2, 1, hgt); }
    g.globalAlpha = 1;
    ED.tx.hits.forEach((h) => {
      const x = (h.t / ED.tx.dur) * w;
      g.fillStyle = h.kind === 'mute' ? col('--muted') : h.kind === 'ghost' ? col('--dot') : col('--root-dot');
      g.fillRect(x - 1, 4, 3, 82);
    });
  }
  const txSay = (m) => { ED.txMsg = m; const st = $('txState'); if (st) st.textContent = m; };
  // turn a recording (mono samples) into hits, and the hits into a pattern
  function transcribeSamples(x, sr, name) {
    const len = x.length;
    let mx = 0;
    for (let i = 0; i < len; i++) mx = Math.max(mx, Math.abs(x[i]));
    if (mx > 0) for (let i = 0; i < len; i++) x[i] /= mx;
    const hits = classifyHits(analyzeHits(x, sr).hits);
    if (!hits.length) { txSay('No clear hits were found. Play a little closer to the microphone, with less background noise, and try again.'); return false; }
    const sl = practiceChord();
    hits.forEach((h) => { h.string = stringForHit(x, sr, h.t, sl); });
    const wave = new Float32Array(600);
    const per = Math.max(1, Math.floor(len / 600));
    for (let i = 0; i < 600; i++) { let m = 0; for (let k = i * per; k < Math.min(len, (i + 1) * per); k++) m = Math.max(m, Math.abs(x[k])); wave[i] = m; }
    ED.tx = { hits, dur: len / sr, wave, step: estimateStep(hits), name };
    applyTx();
    return true;
  }

  /* live: listen to the guitar through the microphone while you strum, then write the pattern down */
  const GTR = { on: false, stream: null, src: null, node: null, sink: null, chunks: [], n: 0, sr: 44100, t0: 0, hits: [], avg: 0, floor: 0, last: -1, quiet: 0, peak: 0, timer: 0, ui: 0 };
  const GTR_MAX_SEC = 30;
  async function gtrStart() {
    if (!(window.AudioContext || window.webkitAudioContext) || GTR.on) return;
    if (REC.on) stopRec();
    if (IREC.on) irStop(false);
    if (PL.on) stopProg();
    if (LS.live) lsStop();
    if (SL.live) slStop();
    if (TU.live) tuStop();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { gtrBlocked(); return; }
    txSay('Asking to use the microphone…');
    let stream;
    try {
      stream = await micStream();
    } catch (e) { gtrBlocked(e); return; }
    const c = micTake();
    if (!c) { stream.getTracks().forEach((t) => t.stop()); gtrBlocked(); return; }
    GTR.mc = c;
    await micWake(c);
    const src = c.createMediaStreamSource(stream);
    const node = c.createScriptProcessor ? c.createScriptProcessor(2048, 1, 1) : null;
    if (!node) { stream.getTracks().forEach((t) => t.stop()); txSay('This browser cannot record from the microphone here. Choose a recording instead.'); return; }
    const sink = c.createGain();
    sink.gain.value = 0;                     // runs the recorder without sending the guitar back out of the speakers
    src.connect(node); node.connect(sink); sink.connect(c.destination);
    Object.assign(GTR, { on: true, stream, src, node, sink, chunks: [], n: 0, sr: c.sampleRate, hits: [], avg: 0, floor: 0.002, bfloor: 0.001, last: -1, peak: 0, lastLoud: 0, heard: false, autoStop: false, prevSample: 0, level: 0 });
    node.onaudioprocess = (ev) => gtrBlock(ev.inputBuffer.getChannelData(0));
    GTR.tail = new Float32Array(16384);
    LS.ema = null; LS.cand = null; LS.candN = 0; LS.quietN = 0;
    txSay('');
    renderEditor();
    miniCircle();
    GTR.ui = setInterval(gtrUi, 120);
  }
  function gtrBlocked(e) {
    txSay(micMsg(e, 'Meanwhile, you can record yourself and choose the file.'));
  }
  // every ~45 ms of sound: keep it, and spot new strums (a sudden jump in loudness) for the live view
  function gtrBlock(d) {
    if (!GTR.on) return;
    GTR.chunks.push(new Float32Array(d));
    const F = 256;
    for (let i = 0; i + F <= d.length; i += F) {
      // loudness, and the loudness of the bright part of the sound (a pick or strum attack is bright, a ringing chord is not)
      let e = 0, b = 0, prev = i ? d[i - 1] : GTR.prevSample || 0;
      for (let k = i; k < i + F; k++) { e += d[k] * d[k]; const df = d[k] - prev; b += df * df; prev = d[k]; }
      e = Math.sqrt(e / F); b = Math.sqrt(b / F);
      const t = (GTR.n + i) / GTR.sr;
      if (t < 0.3) { GTR.floor = Math.max(GTR.floor, e * 2.5); GTR.bfloor = Math.max(GTR.bfloor || 0.001, b * 2.5); GTR.avg = b; continue; }   // the first moment sets the room's noise level
      if (e > GTR.peak) GTR.peak = e;
      if (e > Math.max(GTR.floor, GTR.peak * 0.08)) { GTR.lastLoud = t; GTR.heard = true; }
      if (b > GTR.bfloor && b > GTR.avg * 1.7 && t - GTR.last > 0.09) {
        GTR.last = t;
        GTR.hits.push({ t, e });
      }
      GTR.avg = 0.7 * GTR.avg + 0.3 * b;
      GTR.level = e;
    }
    GTR.prevSample = d[d.length - 1];
    // the last ~0.35 s, for naming the chord you are strumming
    if (GTR.tail) { const T = GTR.tail; if (d.length >= T.length) T.set(d.subarray(d.length - T.length)); else { T.copyWithin(0, d.length); T.set(d, T.length - d.length); } }
    GTR.n += d.length;
    const now = GTR.n / GTR.sr;
    if (GTR.heard && now - GTR.lastLoud > 2.2) GTR.autoStop = true;   // you stopped playing
    if (now > GTR_MAX_SEC) GTR.autoStop = true;
  }
  function gtrUi() {
    if (!GTR.on) return;
    if (GTR.autoStop) { gtrStop(true); return; }
    if (GTR.tail) lsHear(GTR.tail, GTR.sr);   // name the chord too: it lights up on the circles
    const lv = $('gtrLevel');
    if (lv && lv.style) lv.style.width = Math.min(100, Math.round(((GTR.level || 0) / Math.max(0.02, GTR.peak || 0.02)) * 100)) + '%';
    const dots = $('gtrDots');
    if (dots && dots.children && dots.children.length !== GTR.hits.length) {
      const span = Math.max(4, GTR.n / GTR.sr);
      dots.innerHTML = GTR.hits.slice(-64).map((h) => `<i style="left:${((h.t / span) * 100).toFixed(1)}%"></i>`).join('');
    }
    const info = $('gtrInfo');
    if (info) {
      const secs = (GTR.n / GTR.sr).toFixed(1);
      const step = GTR.hits.length >= 4 ? estimateStep(GTR.hits) : null;
      const bpm = step ? Math.round(60 / (step * ED.grid)) : 0;
      info.textContent = GTR.hits.length
        ? GTR.hits.length + ' hits · ' + secs + ' s' + (bpm >= 40 && bpm <= 240 ? ' · about ' + bpm + ' BPM' : '') + ' · stop playing for a moment, or press Stop, to write it down'
        : 'Listening… start strumming on beat 1. (' + secs + ' s)';
    }
  }
  function gtrStop(write) {
    if (!GTR.on) return;
    GTR.on = false;
    GTR.autoStop = false;
    clearInterval(GTR.ui);
    try { GTR.node.onaudioprocess = null; GTR.src.disconnect(); GTR.node.disconnect(); GTR.sink.disconnect(); } catch (e) {}
    try { GTR.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
    closeMic(GTR.mc); GTR.mc = null;
    const total = GTR.chunks.reduce((a, b) => a + b.length, 0);
    const x = new Float32Array(total);
    let o = 0;
    GTR.chunks.forEach((ch) => { x.set(ch, o); o += ch.length; });
    GTR.chunks = [];
    renderEditor();
    if (write === false) { txSay('Stopped.'); return; }
    if (total < GTR.sr * 0.5) { txSay('That was too short. Press Listen to my guitar and play the pattern once or twice.'); return; }
    txSay('Writing down what you played…');
    setTimeout(() => transcribeSamples(x, GTR.sr, 'live recording'), 20);
  }

  async function transcribeFile(file) {
    const say2 = txSay;
    const c = audio();
    if (!c || !file) return;
    if (REC.on) stopRec();
    say2('Reading the recording…');
    try {
      const buf = file.arrayBuffer ? await file.arrayBuffer() : await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsArrayBuffer(file); });
      const ab = await new Promise((res, rej) => { const p = c.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); });
      const sr = ab.sampleRate, len = Math.min(ab.length, Math.floor(sr * 40));
      const x = new Float32Array(len);
      for (let ch = 0; ch < ab.numberOfChannels; ch++) { const d = ab.getChannelData(ch); for (let i = 0; i < len; i++) x[i] += d[i] / ab.numberOfChannels; }
      transcribeSamples(x, sr, file.name || 'recording');
    } catch (e) {
      say2('This file could not be read. Try a different format (m4a, mp3 or wav) or record it again.');
    }
  }
  function applyTx() {
    const tx = ED.tx;
    if (!tx) return;
    ED.take = { src: 'mic', hits: tx.hits.map((h) => Object.assign({}, h)), clicked: null };
    ED.takeGrid = 0; ED.takeX = 1;
    applyTake();
  }

  /* ---------- playing it yourself: the strum pad, buttons, keyboard, and recording ---------- */
  const C_MAJOR = { name: 'C', tones: [{ name: 'C', pc: 0, label: '1' }, { name: 'E', pc: 4, label: '3' }, { name: 'G', pc: 7, label: '5' }], frets: [-1, 3, 2, 0, 1, 0], beats: 4 };
  const practiceChord = () => P.slots[Math.min(ED.padSlot, P.slots.length - 1)] || C_MAJOR;
  function padString(s, vol, when) {
    const c = audio();
    if (!c) return;
    const sl = practiceChord();
    const midis = slotMidis(sl);
    const bass = midis.find((m) => m % 12 === sl.tones[0].pc) || midis[0];
    // like a real guitar: a string the shape mutes just thunks
    const m = sl.frets && sl.frets[s] < 0 ? null : stringNote(sl, s, midis, bass);
    if (m === null) pluckAt(OPEN[s], when || c.currentTime, 0.05, { vol: 0.08, cut: 500 }); // muted string: a dead thunk
    else pluckAt(m, when || c.currentTime, 2.2, { vol: vol || 0.17, sustain: true });
    const el = document.querySelector && document.querySelector('[data-pstr="' + s + '"]');
    if (el && el.classList) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
  }
  // one stroke of any kind on the practice chord, now
  function strike(kind) {
    const c = audio();
    if (!c || kind === '.') return;
    const plan = slotPlan(Object.assign({}, practiceChord(), { beats: 1 }), { grid: 2, beats: 1, steps: kind + '.', short: ED.short }, beatSec(), 0);
    const t0 = c.currentTime + 0.005;
    plan.notes.forEach((n) => pluckAt(n.midi, t0 + n.t, n.dur, { vol: n.vol, sustain: true, cut: n.cut }));
  }
  /* recording a take, like recording into a DAW: no fixed length, no snapping while you play.
     Every hit is kept with its exact time; when you stop, the groove engine finds the tempo, beat, subdivision,
     bar and repeating part (rests included) and writes the pattern. */
  const REC = { on: false, t0: 0, metro: false, hits: [], timer: 0, nextClick: 0, bs: 0, last: 0, msg: '' };
  const REC_IDLE = 3, REC_MAX = 120;
  function startRec() {
    const c = audio();
    if (!c || REC.on) return;
    if (PL.on) stopProg();
    if (GTR.on) gtrStop(false);
    const bs = beatSec();
    const now = c.currentTime + 0.15;
    Object.assign(REC, { on: true, hits: [], metro: ED.metro, bs, last: 0, msg: '', started: now });
    if (REC.metro) {
      for (let b = 0; b < 4; b++) clickAt(now + b * bs, b === 0);
      REC.t0 = now + 4 * bs;
      REC.nextClick = REC.t0;
    } else REC.t0 = null;
    renderEditor();
    REC.timer = setInterval(recTick, 50);
    recTick();
  }
  function stopRec(msg) {
    if (!REC.on) return;
    clearInterval(REC.timer);
    REC.on = false;
    const hits = REC.hits.slice();
    if (hits.length < 3) { REC.msg = msg || 'Only ' + hits.length + (hits.length === 1 ? ' hit was' : ' hits were') + ' recorded. Press Record a take and play a few bars.'; renderEditor(); say(REC.msg); return; }
    ED.take = { src: 'pad', hits, clicked: REC.metro ? { bpm: 60 / REC.bs, t0: REC.t0 } : null };
    ED.tx = null;
    ED.takeGrid = 0; ED.takeX = 1;
    applyTake();
  }
  function recTick() {
    const c = ac;
    if (!c || !REC.on) return;
    const now = c.currentTime;
    if (REC.metro) { let k = Math.round((REC.nextClick - REC.t0) / REC.bs); while (REC.nextClick < now + 0.25) { clickAt(REC.nextClick, k % 4 === 0); REC.nextClick += REC.bs; k++; } }
    const st = $('recState');
    if (REC.metro && now < REC.t0) {
      const left = Math.ceil((REC.t0 - now) / REC.bs);
      if (st) st.textContent = 'Count-in… ' + Math.min(4, Math.max(1, 5 - left)) + ' of 4. Start on the next "1".';
      drawTake();
      return;
    }
    const from = REC.metro ? REC.t0 : REC.started;
    const secs = Math.max(0, now - from);
    if (REC.hits.length >= 3 && now - REC.last > REC_IDLE) { stopRec(); return; }
    if (secs > REC_MAX) { stopRec(); return; }
    if (st) st.textContent = REC.hits.length
      ? '● Recording · ' + REC.hits.length + ' hits · ' + secs.toFixed(1) + ' s. Keep playing, or stop for 3 seconds to finish.'
      : '● Recording. Start whenever you are ready' + (REC.metro ? ', on the beat.' : ': your first strum is where the take begins.');
    drawTake();
  }
  // every hit you play while recording: the exact time, which way, how hard, and (for picking) which strings
  const STROKE_DIR = { D: 'down', d: 'down', C: 'down', M: 'down', U: 'up', u: 'up', K: 'up' };
  function recPush(h) {
    if (!REC.on || !ac) return;
    const t = h.t || ac.currentTime;
    if (REC.metro && t < REC.t0 - REC.bs * 0.5) return;   // still counting in
    REC.hits.push(Object.assign(h, { t }));
    REC.last = t;
  }
  function recordStroke(kind, when, vel) {
    if (kind === '.') return;
    const sl = practiceChord();
    let mask = 0;
    for (let s = 0; s < 6; s++) if (!sl.frets || sl.frets[s] >= 0) mask |= 1 << s;
    const soft = kind === 'd' || kind === 'u';
    recPush({ t: when, ch: kind, dir: STROKE_DIR[kind], kind: kind === 'x' ? 'mute' : soft ? 'ghost' : 'hit', peak: vel || (soft ? 0.5 : kind === 'x' ? 0.6 : 1), mask: kind === 'x' ? 0 : mask });
  }
  // one string on its own: in picking it is that string, in strumming a bass note or one of the top strings
  function recordString(s, when) {
    recPush({ t: when, mask: 1 << s, ch: s >= 3 ? ['3', '2', '1'][s - 3] : 'B', kind: 'hit', peak: 0.8 });
  }
  function paintPickCell(s, i) {
    const el = document.querySelector('[data-pcell="' + s + ':' + i + '"]');
    if (el) { const on = !!(ED.picks[i] & (1 << s)); el.classList.toggle('on', on); el.setAttribute('aria-pressed', String(on)); }
  }
  // turn the take into a pattern (again, when a setting changes)
  function applyTake() {
    const tk = ED.take;
    if (!tk) return;
    const o = { mode: ED.mode, dirMode: ED.txDir, grid: ED.takeGrid || 0, tempoX: ED.takeX || 1 };
    if (tk.clicked) Object.assign(o, tk.clicked);
    const hits = tk.src === 'mic' && ED.txDir !== 'sound' ? tk.hits.map((h) => Object.assign({}, h, { dir: undefined })) : tk.hits;
    const g = grooveFromHits(hits, o);
    tk.res = g;
    if (!g) { REC.msg = 'The hits did not line up into a steady groove. Try again with a few more bars, or play to a click.'; renderEditor(); return; }
    ED.grid = g.grid; ED.beats = g.beats; ED.swing = g.swing;
    const n = g.grid * g.beats;
    if (ED.mode === 'pick') { ED.picks = g.picks ? g.picks.slice(0, n) : new Array(n).fill(0); ED.steps = new Array(n).fill('.'); }
    else { ED.steps = g.steps.split(''); ED.picks = new Array(n).fill(0); }
    let tempoNote = '';
    if (ED.txAuto && !tk.clicked) {
      P.bpm = Math.max(40, Math.min(220, Math.round(g.bpm / P.speed)));
      saveProg();
      tempoNote = ' Tempo set to ' + g.bpm + ' BPM.';
    }
    const gridName = g.grid === 4 ? '16ths' : g.grid === 3 ? 'triplets' : g.swing ? 'swung 8ths' : '8ths';
    REC.msg = 'Found ' + tk.hits.length + ' hits at about ' + g.bpm + ' BPM, in ' + gridName + '. '
      + (g.reps > 1 ? 'The ' + g.beats + '-beat groove repeats ' + g.reps + ' times; each box is what you played most often there.' : 'Kept all ' + g.beats + ' beats as one pattern.')
      + (g.truncated ? ' The take was long and did not repeat, so the first ' + g.beats + ' beats were kept.' : '')
      + (g.restBeats.length ? ' Rests on beat' + (g.restBeats.length > 1 ? 's ' : ' ') + g.restBeats.join(', ') + '.' : '')
      + tempoNote;
    ED.txMsg = tk.src === 'mic' ? REC.msg : '';
    if (tk.src === 'mic') REC.msg = '';
    if (tempoNote) renderProg(); else renderEditor();
    say(ED.txMsg || REC.msg);
  }
  function takeCard() {
    const tk = ED.take, g = tk && tk.res;
    if (!g || REC.on) return '';
    const b = (k, v, label, on) => `<button type="button" data-take="${k}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
    const fits = [[0, 'Keep as they are'], [4, '1 bar each'], [8, '2 bars each']];
    return `<div class="takecard"><div class="takerow"><div class="field"><span>Tempo</span><div class="seg">${b('x', 0.5, '½ ×', ED.takeX === 0.5)}${b('x', 1, 'As found (' + g.bpm + ')', ED.takeX === 1)}${b('x', 2, '2 ×', ED.takeX === 2)}</div></div>`
      + `<div class="field"><span>Grid</span><div class="seg">${b('g', 0, 'Auto', !ED.takeGrid)}${b('g', 2, '8ths', ED.takeGrid === 2)}${b('g', 3, 'Triplets', ED.takeGrid === 3)}${b('g', 4, '16ths', ED.takeGrid === 4)}</div></div></div>`
      + `<div class="takerow"><div class="field"><span>Then each chord lasts</span><div class="seg">${fits.map(([v, l]) => b('fit', v, l, ED.fit === v)).join('')}</div></div>`
      + `<button type="button" class="tapbtn strong" id="takeApply">Use for my whole progression</button></div>`
      + `<p class="hint2">That saves the pattern, plays it on every chord at ${Math.round(P.bpm * P.speed)} BPM, with your rests. Patterns longer than a chord keep going across the chord changes.</p></div>`;
  }
  // the take on a timeline: hits (down, up, soft, muted) over the beats and bars that were found
  function drawTake() {
    const cv = $('takeLane');
    if (!cv || !cv.getContext) return;
    const live = REC.on;
    const hits = live ? REC.hits : ED.take ? ED.take.hits : [];
    cv.hidden = !live && !ED.take;
    if (cv.hidden) return;
    const w = Math.max(200, Math.round(cv.clientWidth || 600)), H = 64;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = H * dpr;
    const gx = cv.getContext('2d');
    gx.scale(dpr, dpr);
    const cs = getComputedStyle(document.documentElement);
    const col = (n) => cs.getPropertyValue(n).trim() || '#888';
    const now = ac ? ac.currentTime : 0;
    const g = !live && ED.take && ED.take.res;
    let a, z;
    if (live) { a = REC.metro ? REC.t0 - REC.bs : (hits.length ? hits[0].t - 0.3 : REC.started); z = Math.max(a + 6, now + 0.5); }
    else { a = Math.min(hits[0].t, g ? g.startT : hits[0].t) - 0.3; z = hits[hits.length - 1].t + 0.5; }
    const X = (t) => ((t - a) / (z - a)) * w;
    const beatT = live ? (REC.metro ? REC.bs : 0) : g ? g.beatT : 0;
    const t0 = live ? REC.t0 : g ? g.startT : 0;
    if (beatT) {
      if (g) { gx.fillStyle = col('--accent'); gx.globalAlpha = 0.1; gx.fillRect(X(t0), 0, X(t0 + g.beats * beatT) - X(t0), H); gx.globalAlpha = 1; }
      for (let k = Math.ceil((a - t0) / beatT); t0 + k * beatT < z; k++) {
        const x = X(t0 + k * beatT);
        gx.fillStyle = k % 4 === 0 ? col('--fg') : col('--line');
        gx.globalAlpha = k % 4 === 0 ? 0.55 : 0.9;
        gx.fillRect(Math.round(x), 0, k % 4 === 0 ? 2 : 1, H);
        if (k % 4 === 0 && k >= 0) { gx.globalAlpha = 0.7; gx.fillStyle = col('--muted'); gx.font = '10px system-ui, sans-serif'; gx.fillText(String(k / 4 + 1), x + 3, 10); }
      }
      gx.globalAlpha = 1;
    }
    hits.forEach((h) => {
      const x = X(h.t);
      const up = h.dir === 'up';
      gx.fillStyle = h.kind === 'mute' ? col('--muted') : h.kind === 'ghost' ? col('--dot') : col('--root-dot');
      const s = h.kind === 'ghost' ? 5 : 7;
      gx.beginPath();
      if (h.dir) { const y = 36; gx.moveTo(x - s, up ? y + s : y - s); gx.lineTo(x + s, up ? y + s : y - s); gx.lineTo(x, up ? y - s : y + s); }
      else gx.rect(x - 1.5, 22, 3, 28);
      gx.fill();
    });
    if (live) { gx.fillStyle = col('--live'); gx.fillRect(Math.round(X(now)), 0, 2, H); }
  }
  // the pad: crossing string lines while dragging plays them in order
  let PAD = null;
  // the strum pad drawn like the real necks on the site: rosewood with grain, binding, a bone nut, metal frets and pearl inlays
  let PADWOOD = '';
  function padWood() {
    if (PADWOOD) return PADWOOD;
    const at = (n) => `calc(34px + (100% - 46px) * ${((1 - Math.pow(2, -n / 12)) / (1 - Math.pow(2, -1))).toFixed(4)})`;
    let seed = 5; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    let grain = '';
    for (let k = 0; k < 22; k++) {
      const y = 4 + rnd() * 182, len = 200 + rnd() * 420, x = rnd() * (1000 - len), a = 0.6 + rnd() * 1.6;
      grain += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${(len / 4).toFixed(1)} ${(-a).toFixed(1)} ${(len / 2).toFixed(1)} 0 t${(len / 2).toFixed(1)} 0" stroke="${rnd() > 0.5 ? '#000' : '#6b4a35'}" stroke-opacity="${(0.1 + rnd() * 0.12).toFixed(2)}" stroke-width="${(0.8 + rnd() * 1.6).toFixed(1)}" fill="none" vector-effect="non-scaling-stroke"/>`;
    }
    let h = `<div class="padwood" aria-hidden="true"><svg class="padgrain" viewBox="0 0 1000 190" preserveAspectRatio="none">${grain}</svg><i class="padnut"></i>`;
    for (let n = 1; n <= 12; n++) h += `<i class="padfret" style="left:${at(n)}"></i>`;
    const mid = (n) => `calc((${at(n - 1)} + ${at(n)}) / 2)`;
    [3, 5, 7, 9].forEach((n) => { h += `<i class="padinlay" style="left:${n === 1 ? '0' : mid(n)};top:50%"></i>`; });
    [33.33, 66.67].forEach((y) => { h += `<i class="padinlay" style="left:${mid(12)};top:${y}%"></i>`; });
    PADWOOD = h + '</div>';
    return PADWOOD;
  }
  let FSGRAIN = '';
  function fsGrain() {
    if (FSGRAIN) return FSGRAIN;
    let seed = 11; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    let g = '';
    for (let k = 0; k < 20; k++) {
      const y = 4 + rnd() * 202, len = 220 + rnd() * 420, x = rnd() * (1000 - len), a = 0.6 + rnd() * 1.6;
      g += `<path class="fbq-grain" d="M${x.toFixed(1)} ${y.toFixed(1)} q${(len / 4).toFixed(1)} ${(-a).toFixed(1)} ${(len / 2).toFixed(1)} 0 t${(len / 2).toFixed(1)} 0" stroke="${rnd() > 0.5 ? '#000' : '#6b4a35'}" stroke-opacity="${(0.12 + rnd() * 0.12).toFixed(2)}" stroke-width="${(0.8 + rnd() * 1.4).toFixed(1)}" fill="none" vector-effect="non-scaling-stroke"/>`;
    }
    FSGRAIN = `<svg class="fsgrain" viewBox="0 0 1000 210" preserveAspectRatio="none" aria-hidden="true">${g}</svg>`;
    return FSGRAIN;
  }
  function padY(e) { const r = $('strumPad').getBoundingClientRect(); return { y: e.clientY - r.top, h: r.height }; }
  const lineY = (s, h) => ((s + 0.5) / 6) * h;
  document.addEventListener('pointerdown', (e) => {
    const pad = e.target && e.target.closest ? e.target.closest('#strumPad') : null;
    if (!pad) return;
    e.preventDefault();
    try { pad.setPointerCapture(e.pointerId); } catch (err) {}
    const { y, h } = padY(e);
    PAD = { y0: y, lastY: y, crossed: [], times: [], tapped: null, h };
    let near = 0;
    for (let s = 1; s < 6; s++) if (Math.abs(lineY(s, h) - y) < Math.abs(lineY(near, h) - y)) near = s;
    if (Math.abs(lineY(near, h) - y) < h / 14) {
      PAD.tapped = near;
      PAD.tapT = ac ? ac.currentTime : 0;
      padString(near, 0.18);
      if (ED.mode === 'pick') recordString(near, PAD.tapT);
    }
  });
  document.addEventListener('pointermove', (e) => {
    if (!PAD) return;
    const { y, h } = padY(e);
    const lo = Math.min(PAD.lastY, y), hi = Math.max(PAD.lastY, y);
    const list = [];
    for (let s = 0; s < 6; s++) { const ly = lineY(s, h); if (ly > lo && ly <= hi) list.push(s); }
    if (y < PAD.lastY) list.reverse();
    list.forEach((s) => {
      if (s === PAD.tapped && !PAD.crossed.length) return;
      const now = ac ? ac.currentTime : 0;
      const dt = PAD.times.length ? (now - PAD.times[PAD.times.length - 1]) * 1000 : 10;
      padString(s, dt < 15 ? 0.19 : dt < 40 ? 0.15 : 0.09);
      PAD.crossed.push(s);
      PAD.times.push(now);
      if (ED.mode === 'pick') recordString(s, now);
    });
    PAD.lastY = y;
  });
  document.addEventListener('pointerup', () => {
    if (!PAD) return;
    const p = PAD;
    PAD = null;
    if (ED.mode === 'pick') return;
    if (p.crossed.length >= 2 || (p.crossed.length === 1 && p.tapped === null)) {
      // a quick flick over even one string is a stroke; slow, spread-out strums are soft ones
      const down = p.crossed.length >= 2 ? p.crossed[p.crossed.length - 1] > p.crossed[0] : p.lastY > p.y0;
      const per = p.crossed.length >= 2 ? ((p.times[p.times.length - 1] - p.times[0]) * 1000) / (p.crossed.length - 1) : 0;
      const soft = per > 30;
      recordStroke(down ? (soft ? 'd' : 'D') : (soft ? 'u' : 'U'), p.times[0], soft ? 0.5 : Math.min(1.3, 1 + (12 - Math.min(12, per)) / 30));
    } else if (p.tapped !== null) recordString(p.tapped, p.tapT);
  });
  document.addEventListener('pointercancel', () => { PAD = null; });
  document.addEventListener('keydown', (e) => {
    if (TOUR.name) {
      if (e.key === 'Escape') endTour();
      else if (e.key === 'ArrowRight') showStep(TOUR.i + 1, 1);
      else if (e.key === 'ArrowLeft') showStep(TOUR.i - 1, -1);
      else return;
      e.preventDefault();
      return;
    }
    if (e.key === 'Escape') { if (infoOpen) closeInfo(); const gp = $('guidePanel'); if (gp && !gp.hidden) openGuide(false); const sp = $('sharePanel'); if (sp && !sp.hidden) openShare(false); const ap = $('acctPanel'); if (ap && !ap.hidden) openAcct(false); if (authOpen()) closeAuth(); }
    if (!ED.open || e.ctrlKey || e.metaKey || e.altKey || (LAYOUT === "tabs" && TAB !== "progression")) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    let kind = null;
    if (e.key === 'ArrowDown') kind = e.shiftKey ? 'd' : 'D';
    else if (e.key === 'ArrowUp') kind = e.shiftKey ? 'u' : 'U';
    else if (e.key === 'x' || e.key === 'X') kind = 'x';
    if (kind) {
      e.preventDefault();
      strike(kind);
      recordStroke(kind);
      return;
    }
    if (/^[1-6]$/.test(e.key)) {
      e.preventDefault();
      const s = 6 - +e.key;
      padString(s, 0.18);
      recordString(s);
    }
  });

  function savePattern(all) {
    if (REC.on) stopRec();
    if (edEmpty()) { say('Put at least one stroke in the pattern first.'); return false; }
    const id = ED.id || 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const r = draftOf(id);
    const at = P.customs.findIndex((x) => x.id === id);
    if (at >= 0) P.customs[at] = r;
    else if (P.customs.length >= 40) { say('You have 40 patterns already. Delete one to make room.'); return false; }
    else P.customs.push(r);
    P.style = id;
    ED.id = id;
    if (all) {
      P.slots.forEach((s) => { s.style = ''; if (ED.fit) s.beats = ED.fit; });
    }
    syncCustoms();
    ED.open = false;
    saveProg();
    renderProg();
    say(all
      ? 'Your progression now plays “' + r.name + '” on every chord at ' + Math.round(P.bpm * P.speed) + ' BPM' + (ED.fit ? ', ' + (ED.fit / 4) + (ED.fit === 4 ? ' bar' : ' bars') + ' per chord' : '') + '. Press Play to hear it.'
      : 'Saved the pattern “' + r.name + '”. It is selected for the whole progression.');
    return true;
  }
  function takeToProgression() {
    if (!ED.name || /^My pattern$/.test(ED.name)) ED.name = 'My take ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (savePattern(true)) flash('Applied to your progression');
  }
  function edPlayStroke(c) {
    if (c === '.') return;
    const r = cleanRhythm({ id: 'cstroke', grid: 2, beats: 1, steps: c + '.', short: ED.short });
    previewRhythm(r, () => {});
  }
  // ----- the fingerstyle builder: tap strings in order, play some together, start from a classic pattern -----
  // starting points, one bar of 8ths: each step lists its strings (0 = low E / the chord's bass ... 5 = high e)
  const FS_PRESETS = [
    { id: 'travis', name: 'Travis picking', hint: 'Thumb alternates the bass on every beat, fingers pick in between.', steps: [[0], [3], [2], [4], [0], [3], [2], [5]] },
    { id: 'roll', name: 'Ballad roll', hint: 'Bass, then the fingers roll up the top strings and back down.', steps: [[0], [3], [4], [5], [2], [5], [4], [3]] },
    { id: 'pinch', name: 'Pinch pattern', hint: 'Thumb and ring finger together on the beat, then the middle strings.', steps: [[0, 5], [3], [4], [3], [1, 5], [3], [4], [3]] },
    { id: 'arp', name: 'Arpeggio', hint: 'Every string from the bass up, then back down.', steps: [[0], [2], [3], [4], [5], [4], [3], [2]] },
  ];
  function fsAdvance() { ED.fsCur = Math.min(ED.picks.length - 1, (ED.fsCur || 0) + 1); }
  function fsClick(t) {
    const st = t.closest('[data-fsstr]');
    if (st) {
      const s = +st.getAttribute('data-fsstr'), i = Math.max(0, Math.min(ED.picks.length - 1, ED.fsCur || 0));
      ED.fsHist.push([i, ED.picks[i]]);
      ED.picks[i] |= 1 << s;
      padString(s, 0.17);
      const full = i === ED.picks.length - 1;
      if (!ED.fsTogether) fsAdvance();
      renderEditor();
      if (full && !ED.fsTogether) say('That was the last step. Make the pattern longer (Length), or tap a step on the neck to change it.');
      return true;
    }
    const b = t.closest('[data-fs]');
    if (b) {
      const a = b.getAttribute('data-fs');
      if (a === 'together') { ED.fsTogether = !ED.fsTogether; if (!ED.fsTogether && ED.picks[ED.fsCur]) fsAdvance(); }
      else if (a === 'next' || a === 'rest') { if (a === 'rest') { ED.fsHist.push([ED.fsCur, ED.picks[ED.fsCur]]); ED.picks[ED.fsCur] = 0; } fsAdvance(); }
      else if (a === 'undo') { const u = ED.fsHist.pop(); if (u) { ED.picks[u[0]] = u[1]; ED.fsCur = u[0]; } }
      renderEditor();
      return true;
    }
    const pr = t.closest('[data-fspreset]');
    if (pr) {
      const P0 = FS_PRESETS.find((x) => x.id === pr.getAttribute('data-fspreset'));
      if (!P0) return true;
      ED.fsHist = [];
      ED.grid = 2; ED.beats = 4;
      ED.steps = new Array(8).fill('.');
      ED.picks = P0.steps.map((list) => list.reduce((m, s) => m | (1 << s), 0));
      if (!ED.name || /^my (pattern|chord)/i.test(ED.name)) ED.name = P0.name;
      ED.fsCur = 0;
      renderEditor();
      try { previewRhythm(draft(), (pos) => qsa($('rhythmEdit'), '[data-pc]').forEach((el) => el.classList.toggle('stepon', +el.getAttribute('data-pc') === pos))); } catch (e) {}
      return true;
    }
    return false;
  }
  function edClick(t) {
    const tool = t.closest('[data-tool]');
    if (tool) { const v = tool.getAttribute('data-tool'); ED.tool = v === 'erase' ? '.' : v; renderEditor(); edPlayStroke(ED.tool); return true; }
    const cell = t.closest('[data-cell]');
    if (cell) {
      const i = +cell.getAttribute('data-cell');
      ED.steps[i] = ED.steps[i] === ED.tool ? '.' : ED.tool;
      renderEditor();
      edPlayStroke(ED.steps[i]);
      return true;
    }
    const pcell = t.closest('[data-pcell]');
    if (pcell) {
      const [s, i] = pcell.getAttribute('data-pcell').split(':').map(Number);
      ED.fsHist.push([i, ED.picks[i]]);
      ED.picks[i] ^= 1 << s;
      ED.fsCur = i;
      renderEditor();
      if (ED.picks[i] & (1 << s)) padString(s, 0.17);
      return true;
    }
    if (fsClick(t)) return true;
    const ph = t.closest('[data-padhit]');
    if (ph) {
      const k = ph.getAttribute('data-padhit');
      strike(k);
      recordStroke(k);
      return true;
    }
    if (t.closest('#txAgain')) { applyTx(); return true; }
    if (t.closest('#gtrBtn')) { if (GTR.on) gtrStop(true); else gtrStart(); return true; }
    if (t.closest('#rPad')) { if (!ED.open) openEditor(null); focusIn('#strumPad'); return true; }
    if (t.closest('#rFile')) { if (!ED.open) openEditor(null); focusIn('#txBlock'); return true; }
    if (t.closest('#recBtn')) { if (REC.on) stopRec(); else startRec(); return true; }
    const tb = t.closest('[data-take]');
    if (tb) {
      const k = tb.getAttribute('data-take'), v = +tb.getAttribute('data-v');
      if (k === 'x') ED.takeX = v;
      if (k === 'g') ED.takeGrid = v;
      if (k === 'fit') { ED.fit = v; renderEditor(); return true; }
      applyTake();
      return true;
    }
    if (t.closest('#takeApply')) { takeToProgression(); return true; }
    const e = t.closest('[data-ed]');
    if (e) {
      const k = e.getAttribute('data-ed'), v = +e.getAttribute('data-v');
      if (REC.on) stopRec();
      if (k === 'mode') ED.mode = e.getAttribute('data-v') === 'pick' ? 'pick' : 'strum';
      if (k === 'txdir') { ED.txDir = e.getAttribute('data-v') === 'sound' ? 'sound' : 'beat'; if (ED.tx) { applyTx(); return true; } }
      if (k === 'grid' && v !== ED.grid) { ED.steps = regridSteps(ED.steps.join(''), ED.grid, ED.beats, v, ED.beats).split(''); ED.picks = regridPicks(ED.picks, ED.grid, ED.beats, v, ED.beats); ED.grid = v; if (v !== 2) ED.swing = false; }
      if (k === 'swing') ED.swing = !!v;
      if (k === 'short') ED.short = !!v;
      renderEditor();
      return true;
    }
    if (t.closest('#edHear')) {
      if (REC.on) stopRec();
      previewRhythm(draft(), (pos) => qsa($('rhythmEdit'), '[data-cell],[data-pc]').forEach((el) => el.classList.toggle('stepon', +(el.getAttribute('data-cell') || el.getAttribute('data-pc')) === pos)));
      return true;
    }
    if (t.closest('#edClear')) { if (REC.on) stopRec(); if (ED.mode === 'pick') ED.picks = ED.picks.map(() => 0); else ED.steps = ED.steps.map(() => '.'); renderEditor(); return true; }
    if (t.closest('#edCancel')) { if (REC.on) stopRec(); if (GTR.on) gtrStop(false); ED.open = false; try { localStorage.setItem('fretboard-ed-closed', '1'); } catch (e) {} renderEditor(); return true; }
    if (t.closest('#edSave')) { savePattern(false); return true; }
    if (t.closest('#rNew')) { openEditor(null); return true; }
    if (t.closest('#rvCopy') || t.closest('#rvEdit')) { openEditor(rhythmShown || P.style); return true; }
    const del = t.closest('#rvDel');
    if (del) {
      const id = rhythmShown;
      if (ED.armedDel !== id) { ED.armedDel = id; del.textContent = 'Delete?'; del.classList.add('danger'); setTimeout(() => { if (ED.armedDel === id) { ED.armedDel = null; renderRhythm(rhythmShown, -1); } }, 3000); return true; }
      ED.armedDel = null;
      P.customs = P.customs.filter((x) => x.id !== id);
      P.slots.forEach((s) => { if (s.style === id) s.style = ''; });
      if (P.style === id) P.style = 'hold';
      if (ED.id === id) ED.open = false;
      syncCustoms();
      saveProg();
      renderProg();
      say('Deleted the pattern.');
      return true;
    }
    return false;
  }

  /* strum chart: one cell per step, arrows for strums, letters for picked notes; the sounding step lights up */
  const RSYM = { D: '↓', d: '↓', U: '↑', u: '↑', x: '×', C: '↓', K: '↑', B: 'B', A: 'b', P: '•', T: 'B•', 1: '1', 2: '2', 3: '3', M: 'PM', '.': '' };
  const RCLASS = { d: 'ghost', u: 'ghost', x: 'mute', C: 'chick', K: 'chop', B: 'bass', A: 'bass', T: 'bass', P: 'pluck', 1: 'pluck', 2: 'pluck', 3: 'pluck', M: 'mute' };
  let rhythmShown = '';
  function renderRhythm(id, onPos) {
    const r = rhythmOf(id);
    const box = $('rhythmView');
    if (!box) return;
    rhythmShown = id;
    const own = r.custom
      ? `<button type="button" class="tapbtn" id="rvEdit">Edit</button><button type="button" class="tapbtn" id="rvDel">Delete</button>`
      : `<button type="button" class="tapbtn" id="rvCopy" title="Open this pattern in the editor as your own copy">Make my own from this</button>`;
    let h = `<div class="rv-head"><b>${esc(r.name)}</b><span>${esc(r.hint)}</span><button type="button" class="tapbtn" id="rvHear" ${PL.on ? 'disabled' : ''}>Hear 1 bar</button>${own}</div>`;
    if (r.picks) {
      const names = COUNT_NAMES[r.grid] || ['', '&'];
      h += '<div class="pgrid view" role="img" aria-label="' + esc(r.name) + ' picking pattern">';
      for (let s = 5; s >= 0; s--) h += `<div class="prow"><span class="plbl">${STR_NAMES[s]}</span>` + r.picks.map((m, i) => `<span class="pcell${i % r.grid === 0 ? ' beat' : ''}${m & (1 << s) ? ' on' : ''}" data-rv="${i}"></span>`).join('') + '</div>';
      h += `<div class="prow counts"><span class="plbl"></span>${r.picks.map((m, i) => `<span class="pcount${i % r.grid === 0 ? ' beat' : ''}" data-rv="${i}">${i % r.grid === 0 ? Math.floor(i / r.grid) % (r.beats || 4) + 1 : names[i % r.grid]}</span>`).join('')}</div></div>`;
    } else if (r.steps) {
      const names = COUNT_NAMES[r.grid] || ['', '&'];
      h += '<div class="rv-grid" role="img" aria-label="' + esc(r.name + ' pattern: ' + r.steps.split('').map((c) => c === '.' ? 'rest' : c).join(' ')) + '">';
      r.steps.split('').forEach((c, i) => {
        const beat = Math.floor(i / r.grid) % (r.beats || 4) + 1;
        const cnt = i % r.grid === 0 ? String(beat) : names[i % r.grid];
        h += `<span class="rv-cell${i % r.grid === 0 ? ' beat' : ''}${RCLASS[c] ? ' ' + RCLASS[c] : ''}${i === onPos ? ' on' : ''}" data-rv="${i}"><b>${RSYM[c] || ''}</b><small>${cnt}</small></span>`;
      });
      h += '</div><p class="rv-key">↓ down · ↑ up · faint = soft · × muted · B bass · b other bass · • pluck · 1–3 top strings · PM palm mute</p>';
    }
    box.innerHTML = h;
  }
  function lightStep(style, pos) {
    if (rhythmShown !== style) renderRhythm(style, pos);
    const box = $('rhythmView');
    if (!box || !box.querySelectorAll) return;
    Array.prototype.forEach.call(box.querySelectorAll('[data-rv]'), (el) => el.classList.toggle('stepon', +el.getAttribute('data-rv') === pos));
  }
  // hear one bar of a pattern on the first chord of the progression (or C major)
  let preview = null;
  function previewRhythm(id, onStep) {
    const c = audio();
    if (!c || PL.on) return;
    if (preview) { try { preview.gain.setTargetAtTime(0.0001, c.currentTime, 0.02); } catch (e) {} }
    const out = c.createGain();
    out.connect(busNode(c));
    preview = out;
    const C = { name: 'C', tones: [{ name: 'C', pc: 0, label: '1' }, { name: 'E', pc: 4, label: '3' }, { name: 'G', pc: 7, label: '5' }], frets: [-1, 3, 2, 0, 1, 0] };
    const base = P.slots[0] || C;
    const r = rhythmOf(id);
    const sl = Object.assign({}, base, { beats: r.beats || (r.steps ? Math.round(r.steps.length / r.grid) : 4) });
    const bs = beatSec();
    const plan = slotPlan(sl, id, bs, 0);
    const t0 = c.currentTime + 0.05;
    plan.notes.forEach((n) => pluckAt(n.midi, t0 + n.t, n.dur, { vol: n.vol, sustain: true, dest: out, cut: n.cut }));
    const step = onStep || ((pos) => lightStep(id, pos));
    if (!onStep) renderRhythm(id, -1);
    (plan.hits || []).forEach((h) => setTimeout(() => { if (!PL.on && preview === out) step(h.pos); }, (h.t + 0.05) * 1000));
    setTimeout(() => { if (!PL.on && preview === out) step(-1); }, (plan.dur + 0.1) * 1000);
  }

  function addToProg(ch, sh, opts) {
    if (P.slots.length >= PROG_MAX) {
      say('The progression is full (' + PROG_MAX + ' chords). Remove one to add another.');
      flash('Progression is full');
      return false;
    }
    const slash = Number.isInteger(ch.bass) && ch.bass !== ch.tones[0].pc ? ch.bass : undefined;
    const shape = sh || chordShapes(ch.tones, 4, slash).best;
    const slot = {
      name: ch.name,
      roman: ch.roman || '',
      tones: ch.tones.map((t) => ({ name: t.name, pc: t.pc, label: t.label, semis: t.semis || 0 })),
      frets: shape ? shape.frets.slice() : null,
      beats: 4,
    };
    if (slash !== undefined) slot.bass = slash;
    P.slots.push(slot);
    saveProg();
    renderProg();
    if (opts && opts.quiet) return true;
    say('Added ' + ch.name + ' as chord ' + P.slots.length + '.');
    flash('Added ' + ch.name + ' · ' + P.slots.length + (P.slots.length === 1 ? ' chord' : ' chords'));
    auditionSlot(P.slots[P.slots.length - 1]);
    return true;
  }
  /* ---------- Chord listener: play a chord on a real guitar, see its name and where it sits in the key, add it ---------- */
  // which chord types to listen for: all, or just the simple ones (fewer look-alikes to confuse)
  let LS_TYPES = 'all';
  try { LS_TYPES = localStorage.getItem('fretboard-ls-types') === 'simple' ? 'simple' : 'all'; } catch (e) {}
  const LS_SIMPLE = new Set(['', 'm', '7', 'm7']);
  const lsAllow = () => (LS_TYPES === 'simple' ? LS_SIMPLE : null);
  const LS = { follow: true, live: false, stream: null, src: null, an: null, timer: 0, ema: null, emaB: null, cand: null, candN: 0, quietN: 0, cur: null, auto: false, cap: [], held: 0, track: null, buf: null, sel: -1, player: null, raf: 0, name: '' };
  const LS_MAX_SEC = 360;
  const lsSay = (m) => { const el = $('lsMsg'); if (el) el.textContent = m || ''; };
  const pcName = (pc) => (S.flats ? FLAT_NAMES : SHARP_NAMES)[((pc % 12) + 12) % 12];
  // a heard chord ({root, sym}) as a chord the rest of the site understands, named and numbered as in the current key when it belongs there
  const INT_LABELS = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♯5', '6', '♭7', '7'];
  // a chord made of any notes you picked, when it has no standard name
  function customChord(root, pcs, label) {
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    const list = Array.from(new Set(pcs.map((p) => ((p % 12) + 12) % 12))).sort((a, b) => ((a - root + 12) % 12) - ((b - root + 12) % 12));
    const tones = list.map((pc) => { const s = (pc - root + 12) % 12; return { name: names[pc], pc, label: INT_LABELS[s], semis: s }; });
    if (label === undefined) label = chordLabel(list, root);
    return { name: names[root] + (label !== null ? label : ' (custom)'), roman: '', tones, custom: true };
  }
  // names for chords that are not in the arpeggio list, and for the very common guitar habit of leaving out the 5th
  const CHORD_EXTRA = [['5', [0, 7]], ['add9', [0, 2, 4, 7]], ['m(add9)', [0, 2, 3, 7]], ['add11', [0, 4, 5, 7]], ['6/9', [0, 2, 4, 7, 9]], ['m6/9', [0, 2, 3, 7, 9]],
    ['7♯5', [0, 4, 8, 10]], ['7♭5', [0, 4, 6, 10]], ['maj7♯5', [0, 4, 8, 11]], ['maj7♯11', [0, 4, 6, 7, 11]], ['7♯11', [0, 4, 6, 7, 10]], ['9♯11', [0, 2, 4, 6, 7, 10]],
    ['11', [0, 4, 5, 7, 10]], ['11', [0, 2, 4, 5, 7, 10]], ['m11', [0, 3, 5, 7, 10]], ['m11', [0, 2, 3, 5, 7, 10]], ['maj7(add11)', [0, 4, 5, 7, 11]],
    ['13', [0, 4, 7, 9, 10]], ['13', [0, 2, 4, 7, 9, 10]], ['m13', [0, 3, 7, 9, 10]], ['m13', [0, 2, 3, 7, 9, 10]], ['maj13', [0, 4, 7, 9, 11]], ['maj13', [0, 2, 4, 7, 9, 11]],
    ['9sus4', [0, 2, 5, 7, 10]], ['7♭9♯5', [0, 1, 4, 8, 10]], ['7♯9♯5', [0, 3, 4, 8, 10]], ['7♭13', [0, 4, 7, 8, 10]], ['m(maj9)', [0, 2, 3, 7, 11]], ['dim(maj7)', [0, 3, 6, 11]]];
  // the name (symbol after the root) of a set of notes on that root, or null; first exact, then with the 5th left out
  function chordLabel(pcs, root) {
    const rel = Array.from(new Set(pcs.map((p) => (((p - root) % 12) + 12) % 12))).sort((a, b) => a - b);
    const key = rel.join();
    const tables = ARP_ENTRIES.map((e) => [e.sym, Array.from(new Set(e.f.split(' ').map((l) => (spell('C', l).pc)))).sort((a, b) => a - b)]).concat(CHORD_EXTRA);
    for (const [sym, set] of tables) if (set.join() === key) return sym;
    if (rel.indexOf(7) < 0) for (const [sym, set] of tables) if (set.indexOf(7) >= 0 && set.length > 3 && set.filter((x) => x !== 7).join() === key) return sym;
    return null;
  }
  // which standard chord a set of notes makes (the chosen root first, then any other note as the root)
  function nameNotes(pcs, root) {
    const set = Array.from(new Set(pcs)).sort((a, b) => a - b).join();
    const tryRoot = (r) => {
      for (let qi = 0; qi < ARP_ENTRIES.length; qi++) {
        const t = buildPattern(ARP_ENTRIES[qi], r, S.flats).notes.map((n) => n.pc);
        if (Array.from(new Set(t)).sort((a, b) => a - b).join() === set) return { root: r, sym: ARP_ENTRIES[qi].sym };
      }
      return null;
    };
    if (root !== undefined && pcs.indexOf(root) >= 0) { const hit = tryRoot(root); if (hit) return hit; }
    for (const r of pcs) { const hit = tryRoot(r); if (hit) return hit; }
    // not a plain arpeggio: a richer chord (A13, C7♯5…) or one with its 5th left out, named but kept as the notes you chose
    const roots = (root !== undefined && pcs.indexOf(root) >= 0 ? [root] : []).concat(pcs);
    for (const r0 of roots) { const lab = chordLabel(pcs, r0); if (lab !== null) return { root: r0, pcs: pcs.slice(), custom: true, label: lab }; }
    const r = root !== undefined && pcs.indexOf(root) >= 0 ? root : pcs[0];
    return { root: r, pcs: pcs.slice(), custom: true, label: null };
  }
  const chordPcs = (h) => { const c = lsChord(h); return c ? c.tones.map((t) => t.pc) : []; };
  const chordMinor = (h) => { const p = chordPcs(h); return p.indexOf((h.root + 3) % 12) >= 0 && p.indexOf((h.root + 4) % 12) < 0; };
  function lsChord(h) {
    if (!h) return null;
    if (h.custom) {
      const ch = customChord(h.root, h.pcs || [h.root], h.label);
      const key = ch.tones.map((t) => t.pc).sort((a, b) => a - b).join();
      const hub = hubList.find((c) => c.tones.map((t) => t.pc).sort((a, b) => a - b).join() === key);
      return Object.assign(ch, hub ? { inKey: true, roman: hub.roman } : { inKey: false });
    }
    const qi = ARP_ENTRIES.findIndex((e) => e.sym === h.sym);
    if (qi < 0) return null;
    const ch = pickerChord(qi, h.root, S.flats);
    const key = ch.tones.map((t) => t.pc).sort((a, b) => a - b).join();
    const hub = hubList.find((c) => c.tones.map((t) => t.pc).sort((a, b) => a - b).join() === key);
    if (hub) return Object.assign({}, hub, { inKey: true });
    // a richer or plainer version of a chord in the key (G7 when the key shows G, or G when it shows Gmaj7) still belongs: same root, one set of notes inside the other
    const pcs = new Set(ch.tones.map((t) => t.pc));
    const near = hubList.find((c) => c.tones[0].pc === h.root && (c.tones.every((t) => pcs.has(t.pc)) || ch.tones.every((t) => c.tones.some((u) => u.pc === t.pc))));
    // ...but only when its extra notes are in the key too (G7 in C is V7; C7 in C is not I7), or it is the V7 of a minor key
    const scale = (S.hm === 'minor' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map((s) => (S.hk + s) % 12);
    const fits = near && (ch.tones.every((t) => scale.indexOf(t.pc) >= 0) || (h.sym === '7' && romanBase(near.roman) === 'V'));
    if (near && fits) {
      const extra = h.sym === 'maj7' ? 'maj7' : /7/.test(h.sym) ? '7' : '';
      const base = romanBase(near.roman);
      return Object.assign(ch, { inKey: true, roman: extra && !/7/.test(near.roman) ? base + extra : (extra ? near.roman : base), hub: near });
    }
    return Object.assign(ch, { inKey: false });
  }
  const lsFresh = (h) => {
    let c = h && lsChord(h);
    if (!c) return null;
    if (Number.isInteger(h.bass) && h.bass >= 0 && h.bass !== h.root) c = withBass(c, h.bass, S.flats);
    return Object.assign(c, { root: h.root, sym: h.sym, custom: !!h.custom, pcs: h.pcs });
  };
  const chordRef = (h) => { if (!h) return null; const r = h.custom ? { root: h.root, custom: true, pcs: (h.pcs || []).slice() } : { root: h.root, sym: h.sym }; if (Number.isInteger(h.bass) && h.bass >= 0 && h.bass !== h.root) r.bass = h.bass; return r; };
  const refId = (h) => (h ? h.root + ':' + (h.custom ? 'c' + (h.pcs || []).slice().sort((a, b) => a - b).join('.') : h.sym) + (Number.isInteger(h.bass) ? '/' + h.bass : '') : '');
  const homeName = () => pcName(S.hk) + ' ' + (S.hm === 'minor' ? 'minor' : 'major');
  function lsWhere(ch) {
    if (!ch) return '';
    return ch.inKey ? `<b>${esc(ch.roman)}</b> in ${esc(homeName())}` : `Not in ${esc(homeName())}`;
  }
  function renderListen() {
    const now = $('lsNow');
    if (!now) return;
    $('lsLive').innerHTML = (LS.live ? ICON.stopf : ICON.mic) + (LS.live ? ' Stop listening' : ' Listen live');
    $('lsLive').setAttribute('aria-pressed', String(LS.live));
    if ($('lsTypes')) seg('lsTypes', 'lstypes', [['all', 'All chord types'], ['simple', 'Simple: major, minor, 7']], LS_TYPES);
    const upi = document.querySelector && document.querySelector('.lsupi');
    if (upi && !upi.firstChild) upi.innerHTML = ICON.upload;
    const show = true;
    now.hidden = !show;
    if (show) {
      const ch = lsFresh(LS.cur);
      $('lsName').textContent = ch ? ch.name : (LS.live || GTR.on ? 'Listening…' : 'Ready');
      $('lsSub').innerHTML = ch ? esc(ch.tones.map((t) => t.name).join(' ')) + ' · ' + lsWhere(ch) : (LS.live || GTR.on ? 'Listening… strum a chord and let it ring.' : 'Press <b>Listen live</b> and play a chord. It lights up on the circle.');
      $('lsCircle').hidden = !ch;
      $('lsCircle').textContent = ch && !ch.inKey ? 'Show in its own key' : 'Show on the circle';
      $('lsAdd').hidden = !ch;
      $('lsEditBtn').hidden = !ch;
      lsSure();
      $('lsAuto').setAttribute('aria-pressed', String(LS.auto));
      $('lsAuto').hidden = !LS.live;
      $('lsFollow').setAttribute('aria-pressed', String(LS.follow));
      $('lsCapBox').hidden = !LS.cap.length;
      $('lsCap').innerHTML = LS.cap.map(lsFresh).map((c, i) => `<span class="lsw"><button type="button" class="lscap" data-lscap="${i}"><b>${esc(c.name)}</b><small>${esc(c.inKey ? c.roman : '·')}</small></button><button type="button" class="lsx" data-lscapdel="${i}" aria-label="Remove ${esc(c.name)}" title="Remove this chord">${ICON.x}</button></span>`).join('');
    }
    const tr = $('lsTrack');
    tr.hidden = !LS.track;
    if (LS.track) {
      const t = LS.track;
      const total = Math.max(0.1, t.dur);
      $('lsTrackHead').innerHTML = `<b>${t.segs.length} chord${t.segs.length === 1 ? '' : 's'}</b> in ${esc(LS.name || 'your clip')} (${Math.round(t.dur)} s)`
        + (t.key ? ` · sounds like <b>${esc(pcName(t.key.root) + ' ' + t.key.mode)}</b> <button type="button" class="tapbtn lssmall" data-ls="key">Use this key</button>` : '')
        + (Math.abs(t.tune || 0) > 0.12 ? `<span class="hint"> · the guitar is about ${Math.round(Math.abs(t.tune) * 100)} cents ${t.tune > 0 ? 'sharp' : 'flat'} (allowed for)</span>` : '')
        + (t.segs.some((g) => g.confidence !== undefined && g.confidence < 0.8) ? `<span class="hint"> · chords marked <b>?</b> were hard to hear: tap one to check it, then ✎ Edit chord</span>` : '');
      $('lsStrip').innerHTML = t.segs.map((g, i) => {
        const w = Math.max(4, ((g.end - g.start) / total) * 100);
        const ch = lsFresh(g) || g.ch;
        const unsure = g.confidence !== undefined && g.confidence < 0.8;
        return `<span class="lsw lssegw" style="flex-grow:${w.toFixed(2)}"><button type="button" class="lsseg${i === LS.sel ? ' on' : ''}${ch.inKey ? '' : ' out'}${unsure ? ' unsure' : ''}" data-lseg="${i}" title="${esc(ch.name)} at ${g.start.toFixed(1)} s${unsure ? ' (not sure: check it)' : ''}"><b>${esc(ch.name)}${unsure ? '?' : ''}</b><small>${esc(ch.inKey ? ch.roman : 'out of key')}</small></button><button type="button" class="lsx" data-lsegdel="${i}" aria-label="Remove ${esc(ch.name)} at ${g.start.toFixed(1)} seconds" title="Remove this chord">${ICON.x}</button></span>`;
      }).join('');
      $('lsPlay').innerHTML = (LS.player ? ICON.stopf : ICON.playf) + (LS.player ? ' Stop' : ' Play clip');
    }
    heardMark();
    if (LE.open) renderLsEdit();
    // the note bars are always there, flat until sound comes in
    const bb = $('lsBars');
    if (bb && (!bb.firstChild || bb.dataset.flats !== String(S.flats))) lsBars(LS.ema || new Float64Array(12), LS.ema ? 1 : 0);
  }
  // mark the chord being heard on the circle of fifths (a green outline on its spot, major or minor ring)
  // a small circle of fifths inside the listener, so the chord you play shows on it wherever you are on the page
  function miniCircleSvg(h) {
    const mode = S.hm === 'minor' ? 'minor' : 'major';
    const p = mode === 'major' ? (S.hk * 7) % 12 : (((S.hk + 3) % 12) * 7) % 12;   // the key's spot (its relative major's index)
    let hi = -1, hMinor = false;
    if (h) {
      hMinor = chordMinor(h);
      hi = hMinor ? ((h.root + 3) * 7) % 12 : (h.root * 7) % 12;
    }
    let s = '';
    for (let ring = 0; ring < 2; ring++) {
      const maj = ring === 0;
      for (let i = 0; i < 12; i++) {
        const dd = (i - p + 12) % 12;
        const near = dd === 0 || dd === 1 || dd === 11;
        const home = dd === 0 && maj === (mode === 'major');
        const heard = i === hi && maj === !hMinor;
        const pt = polar(maj ? 122 : 81, i * 30 - 90);
        const label = maj ? CIRC_MAJ[i] : CIRC_MIN[i];
        s += `<path class="mseg${near ? ' near' : ''}${home ? ' home' : ''}${heard ? ' heard' : ''}" d="${arcPath(i, maj ? 100 : 64, maj ? 144 : 98)}"/>`;
        s += `<text class="mlab${heard ? ' heard' : ''}" x="${pt[0].toFixed(1)}" y="${(pt[1] + 5).toFixed(1)}" text-anchor="middle" font-size="${label.length > 3 ? (maj ? 15 : 12) : (maj ? 22 : 17)}">${esc(label.split('/')[0])}</text>`;
      }
    }
    const nm = (S.flats ? FLAT_NAMES : SHARP_NAMES)[S.hk];
    s += `<text class="mkey" x="150" y="152" text-anchor="middle" font-size="34">${esc(nm)}</text><text class="mkey2" x="150" y="176" text-anchor="middle" font-size="16">${mode}</text>`;
    return `<svg viewBox="4 4 292 292" role="img" aria-label="Circle of fifths${h ? ', showing the chord you are playing' : ''}">${s}</svg>`;
  }
  // the listener's own circle, and one inside the pattern editor while it listens to your strumming
  function miniCircle() {
    const svg = miniCircleSvg(LS.cur);
    ['lsMini', 'gtrMini'].forEach((id) => { const box = $(id); if (box) { box.hidden = false; box.innerHTML = svg; } });
    const gn = $('gtrChord');
    if (gn) { const ch = lsFresh(LS.cur); gn.innerHTML = ch ? `<b>${esc(ch.name)}</b> <small>${ch.inKey ? esc(ch.roman) + ' in ' + esc(homeName()) : 'not in ' + esc(homeName())}</small>` : '<small>Chord: listening…</small>'; }
  }
  function heardMark() {
    miniCircle();
    const svg = $('circle');
    if (!svg || !svg.querySelector) return;
    const old = svg.querySelector('.heard');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    const note = $('circHeard');
    const h = LS.cur;
    if (note) note.hidden = !h;
    if (!h) return;
    const minor = chordMinor(h);
    const i = minor ? ((h.root + 3) * 7) % 12 : (h.root * 7) % 12;
    const tip = polar(minor ? 98 : 144, i * 30 - 90);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'heard');
    g.innerHTML = `<path d="${arcPath(i, minor ? 64 : 100, minor ? 98 : 144)}"/><circle cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="7"/><text x="${tip[0].toFixed(1)}" y="${(tip[1] + 3.2).toFixed(1)}" text-anchor="middle">♪</text>`;
    const host = svg.querySelector('.hfocus') || svg;
    host.appendChild(g);
    // when the heard chord is also the chosen one, let the green mark speak alone
    const d = arcPath(i, minor ? 64 : 100, minor ? 98 : 144);
    (svg.querySelectorAll ? Array.prototype.slice.call(svg.querySelectorAll('.hring.hsrc')) : []).forEach((r) => { if (r.getAttribute('d') === d) r.setAttribute('class', 'hring hsrc undercover'); });
  }
  // follow mode: the chord you play becomes the chosen chord in the Key explorer, so "what comes next" follows your playing (silently: no sound back into the microphone)
  function lsFollow() {
    if (!LS.follow || !LS.cur) return;
    const ch = lsFresh(LS.cur);
    const hc = ch && ch.inKey ? ch.hub || ch : null;
    const want = hc ? { name: hc.name, roman: hc.roman, tones: hc.tones } : null;
    const same = (a, b) => (!a && !b) || (a && b && a.name === b.name && a.roman === b.roman);
    if (same(S.cx, want)) return;
    S.cx = want;
    S.chord = 'none';
    render();
  }
  // how sure the listener is, what else it could be, and a way to compare by ear
  function lsSure() {
    const box = $('lsSure');
    if (!box) return;
    const ch = lsFresh(LS.cur);
    if (!ch || LS.focus && LS.focus.kind !== 'cur' || !(LS.conf > 0)) {
      box.innerHTML = ch ? `<button type="button" class="tapbtn lssmall" data-ls="compare">Hear ${esc(ch.name)} to compare</button>` : '';
      return;
    }
    const c = Math.round((LS.conf || 0) * 100);
    const word = c >= 70 ? 'Sure' : c >= 40 ? 'Fairly sure' : 'Not sure';
    const alts = (LS.alts || []).map(lsFresh).filter(Boolean);
    const tune = LS.tune || 0;
    box.innerHTML = `<div class="sure ${c >= 70 ? 'hi' : c >= 40 ? 'mid' : 'lo'}"><span class="surebar"><i style="width:${Math.max(6, c)}%"></i></span><b>${word}</b> <small>${c}%</small></div>`
      + (alts.length && c < 85 ? `<div class="alts"><span>Could also be:</span>${alts.map((a, i) => `<button type="button" class="tapbtn lssmall" data-lsalt="${i}">${esc(a.name)}</button>`).join('')}<span class="hint">Tap the right one if it is wrong.</span></div>` : '')
      + `<div class="alts"><button type="button" class="tapbtn lssmall" data-ls="compare">Hear ${esc(ch.name)} to compare</button>`
      + (Math.abs(tune) > 0.12 ? `<span class="hint">Your guitar sounds about ${Math.round(Math.abs(tune) * 100)} cents ${tune > 0 ? 'sharp' : 'flat'}. The listener allows for it, but tuning up helps.</span>` : '') + `</div>`;
  }
  function lsShowNow(h, quiet) {
    LS.cur = chordRef(h);
    renderListen();
    lsFollow();
    const ch = lsFresh(LS.cur);
    if (!quiet && ch) audition(ch);
  }
  // live listening (only where the page is allowed to use the microphone)
  async function lsStart() {
    if (!(window.AudioContext || window.webkitAudioContext)) { lsSay('This browser cannot listen to sound.'); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { lsBlocked(); return; }
    if (GTR.on) gtrStop(false);
    if (SL.live) slStop();
    if (TU.live) tuStop();
    if (IREC.on) irStop(false);
    lsSay('Asking to use the microphone…');
    try {
      const stream = await micStream();
      const c = micTake();
      if (!c) { stream.getTracks().forEach((t) => t.stop()); lsBlocked(); return; }
      LS.mc = c;
      await micWake(c);
      LS.stream = stream;
      LS.src = c.createMediaStreamSource(stream);
      LS.an = c.createAnalyser();
      LS.an.fftSize = 16384;
      LS.src.connect(LS.an);              // not to the speakers: no feedback
      micPull(c, LS.an);
      LS.live = true;
      LS.ema = null; LS.cand = null; LS.candN = 0; LS.quietN = 0; LS.lastSoundAt = Date.now(); LS.tS = 0; LS.tC = 0; LS.tune = 0; LS.conf = 0; LS.alts = [];
      lsSay('Listening. Strum a chord and let it ring for a moment.');
      const buf = new Float32Array(LS.an.fftSize);
      LS.timer = setInterval(() => lsTick(buf, c.sampleRate), 90);
      renderListen();
    } catch (e) {
      lsBlocked(e);
    }
  }
  function lsBlocked(e) {
    LS.live = false;
    lsSay(micMsg(e, 'Meanwhile, “Upload a clip” works: on a phone or tablet it can also take a video, and its sound is used.'));
    renderListen();
  }
  function lsStop() {
    clearInterval(LS.timer);
    try { if (LS.src) LS.src.disconnect(); } catch (e) {}
    try { if (LS.stream) LS.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
    closeMic(LS.mc); LS.mc = null;
    LS.stream = LS.src = LS.an = null;
    LS.live = false;
    lsSay(LS.cap.length ? 'Stopped. Your captured chords are below.' : '');
    renderListen();
  }
  function lsTick(buf, sr) {
    if (!LS.an) return;
    LS.an.getFloatTimeDomainData(buf);
    lsHear(buf, sr);
  }
  // chords that belong to the key in use get a small head start when two chords sound almost alike
  let priorFor = '', priorSet = new Set();
  function keyPrior() {
    const k = S.hk + ':' + S.hm + ':' + hubList.length;
    if (k !== priorFor) {
      priorFor = k;
      priorSet = new Set(hubList.map((c) => { const p = c.tones.map((t) => t.pc); const s = chordSym(p[0], p); return p[0] + ':' + (s === null ? '?' : s); }));
    }
    return (root, sym) => (priorSet.has(root + ':' + sym) ? 0.02 : 0);
  }
  function lsHear(buf, sr) {
    if (LS.live) { LS.lastSoundAt = LS.lastSoundAt || Date.now(); if (Date.now() - LS.lastSoundAt > 90000) { lsStop(); lsSay('Stopped listening after a while without chords. Press Listen live to start again.'); return; } }
    if ((LS.pauseUntil && Date.now() < LS.pauseUntil) || Date.now() < selfSoundUntil) return;   // the site is playing: do not listen to itself
    const d = downTo11k(buf, sr);
    const f = chromaFrame(d.x, d.sr, Math.max(0, d.x.length - CHROMA_N), LS.tune || 0);
    // keep a running estimate of how the guitar is tuned, and read notes relative to it
    if (f.rms > 0.01) { LS.tS = 0.92 * (LS.tS || 0) + f.ts; LS.tC = 0.92 * (LS.tC || 0) + f.tc; LS.tune = tuneFrom(LS.tS, LS.tC); }
    if (!LS.ema) { LS.ema = new Float64Array(12); LS.emaB = new Float64Array(12); }
    for (let i = 0; i < 12; i++) { LS.ema[i] = 0.55 * LS.ema[i] + 0.45 * f.chroma[i]; LS.emaB[i] = 0.55 * LS.emaB[i] + 0.45 * f.bass[i]; }
    lsBars(LS.ema, f.rms);
    // the lowest note, voted over the last few moments: the best hint at the root (C or Am? Gsus4 or Csus2?)
    if (!LS.lowV) LS.lowV = new Float64Array(12);
    for (let i = 0; i < 12; i++) LS.lowV[i] *= 0.6;
    if (f.lowest >= 0 && f.rms > 0.004) LS.lowV[f.lowest] += 0.4;
    let low = -1, lowB = 0;
    for (let i = 0; i < 12; i++) if (LS.lowV[i] > lowB) { lowB = LS.lowV[i]; low = i; }
    let h = hearChord(LS.ema, LS.emaB, f.rms, keyPrior(), lowB > 0.45 ? low : -1, lsAllow(), lowB > 0.9);
    if (h) LS.conf = 0.7 * (LS.conf || 0) + 0.3 * h.conf;
    if (!h || h.score < 0.72) {
      if (++LS.quietN > 8 && LS.cur) { LS.cur = null; LS.held = 0; renderListen(); }
      LS.cand = null; LS.candN = 0;
      return;
    }
    LS.quietN = 0;
    // you corrected this sound before: show your chord instead
    const fix = LS.fixes && LS.fixes[h.root + ':' + h.sym];
    if (fix) { h = Object.assign({}, h, fix, { conf: 1, others: [] }); LS.conf = 1; }
    const id = refId(h.custom ? h : { root: h.root, sym: h.sym, bass: h.bass });
    if (LS.cand === id) LS.candN++; else { LS.cand = id; LS.candN = 1; }
    const curId = refId(LS.cur);
    if (LS.candN >= 3 && id !== curId) {
      const ch = lsChord(h);
      LS.lastSoundAt = Date.now();
      if (ch) {
        LS.cur = chordRef(h.custom ? h : { root: h.root, sym: h.sym, bass: h.bass });
        LS.heardId = h.heard || h.root + ':' + h.sym;
        LS.alts = h.others.filter((o) => !(o.root === h.root && o.sym === h.sym && o.bass === h.bass)).slice(0, 3).map((o) => (o.bass !== undefined ? { root: o.root, sym: o.sym, bass: o.bass } : { root: o.root, sym: o.sym }));
        LS.focus = { kind: 'cur' }; LS.held = 0; renderListen(); lsFollow();
      }
    } else if (id === curId) {
      LS.held++;
      if (LS.held % 4 === 0) lsSure();
      // auto-capture: once a chord has rung for about half a second, add it to the captured row (if it is a new chord)
      const last = LS.cap[LS.cap.length - 1];
      if (LS.auto && LS.held === 5 && (!last || refId(last) !== curId) && LS.cap.length < PROG_MAX) { LS.cap.push(LS.cur); renderListen(); }
    }
  }
  function lsBars(chroma, rms) {
    const box = $('lsBars');
    if (!box) return;
    let mx = 0;
    for (let i = 0; i < 12; i++) mx = Math.max(mx, chroma[i]);
    const cc = lsFresh(LS.cur);
    const on = cc ? cc.tones.map((t) => t.pc) : [];
    if (!box.firstChild || box.dataset.flats !== String(S.flats)) {
      box.dataset.flats = String(S.flats);
      box.innerHTML = Array.from({ length: 12 }, (_, i) => `<span class="lsbar"><i></i><em>${esc(pcName(i))}</em></span>`).join('');
    }
    const bars = box.children || [];
    for (let i = 0; i < 12 && bars[i]; i++) {
      const v = mx > 0 && rms > 0.003 ? chroma[i] / mx : 0;
      const bar = bars[i].firstChild;
      if (bar && bar.style) bar.style.height = Math.round(6 + v * 94) + '%';
      if (bars[i].classList) bars[i].classList.toggle('on', on.indexOf(i) >= 0);
    }
  }
  // a recording: find the chords over time
  async function lsFile(file) {
    const c = audio();
    if (!c || !file) return;
    if (LS.live) lsStop();
    lsStopClip();
    lsSay('Reading the recording…');
    try {
      const raw = file.arrayBuffer ? await file.arrayBuffer() : await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsArrayBuffer(file); });
      const ab = await new Promise((res, rej) => { const p = c.decodeAudioData(raw, res, rej); if (p && p.then) p.then(res, rej); });
      lsSay('Listening for chords…');
      await new Promise((r) => setTimeout(r, 30));
      const sr = ab.sampleRate, len = Math.min(ab.length, Math.floor(sr * LS_MAX_SEC));
      const x = new Float32Array(len);
      for (let ch = 0; ch < ab.numberOfChannels; ch++) { const d = ab.getChannelData(ch); for (let i = 0; i < len; i++) x[i] += d[i] / ab.numberOfChannels; }
      let mx = 0;
      for (let i = 0; i < len; i++) mx = Math.max(mx, Math.abs(x[i]));
      if (mx > 0) for (let i = 0; i < len; i++) x[i] /= mx;
      const tr = chordTrack(x, sr, { allow: lsAllow() });
      LS.buf = ab;
      LS.name = file.name || 'your clip';
      const segs = tr.segments.map((g) => Object.assign({}, g, { ch: Object.assign(lsFresh(g) || {}, { root: g.root, sym: g.sym }) })).filter((g) => g.ch.name);
      LS.track = { segs, dur: len / sr, key: tr.key, tune: tr.tune || 0 };
      LS.sel = -1;
      lsSay(segs.length ? 'Tap a chord in the strip to hear it and see where it sits; add them one by one or all at once.' + (ab.length > len ? ' Only the first ' + Math.round(LS_MAX_SEC / 60) + ' minutes were read.' : '') : 'No clear chords were found. Strum each chord a few times and let it ring, close to the phone, with little background noise.');
      renderListen();
    } catch (e) {
      lsSay('This file could not be read. Try a different format (m4a, mp3, wav or a phone video) or record it again.');
    }
  }
  // play the uploaded clip and light up each chord as it goes past
  function lsPlayClip() {
    const c = audio();
    if (!c || !LS.buf) return;
    if (LS.player) { lsStopClip(); return; }
    const s = c.createBufferSource();
    s.buffer = LS.buf;
    const g = c.createGain();
    g.gain.value = 0.9;
    s.connect(g); g.connect(busNode(c));
    const from = LS.sel >= 0 && LS.track.segs[LS.sel] ? LS.track.segs[LS.sel].start : 0;
    const t0 = c.currentTime - from;
    s.start(0, from);
    s.onended = () => { if (LS.player === s) { LS.player = null; renderListen(); } };
    LS.player = s;
    renderListen();
    const step = () => {
      if (LS.player !== s) return;
      const now = c.currentTime - t0;
      const i = LS.track.segs.findIndex((g2) => now >= g2.start && now < g2.end);
      qsa($('lsStrip'), '[data-lseg]').forEach((b) => b.classList.toggle('playing', +b.getAttribute('data-lseg') === i));
      LS.raf = requestAnimationFrame(step);
    };
    if (window.requestAnimationFrame) LS.raf = requestAnimationFrame(step);
  }
  function lsStopClip() {
    if (LS.player) { try { LS.player.stop(); } catch (e) {} }
    LS.player = null;
    if (window.cancelAnimationFrame) cancelAnimationFrame(LS.raf);
    qsa($('lsStrip'), '.playing').forEach((b) => b.classList.remove('playing'));
  }
  function lsAddAll(list, lengths) {
    let n = 0;
    for (const g of list) {
      const ch = (g.end !== undefined ? lsFresh(g) : g) || g.ch || g;
      if (!addToProg(ch, null, { quiet: true })) break;
      if (lengths && g.end) P.slots[P.slots.length - 1].beats = Math.max(1, Math.min(8, Math.round((g.end - g.start) / beatSec())));
      n++;
    }
    saveProg();
    renderProg();
    if (n) { say('Added ' + n + ' chord' + (n === 1 ? '' : 's') + ' to the progression.'); flash('Added ' + n + (n === 1 ? ' chord' : ' chords')); }
  }
  // show a heard chord in the Key explorer (in this key, or in its own key when it does not belong here)
  function lsToCircle(ch) {
    if (!ch) return;
    if (!ch.inKey) setHome(ch.root, /^m|°/.test(ch.sym) && ch.sym !== 'maj7' ? 'minor' : 'major');
    const fresh = lsChord({ root: ch.root, sym: ch.sym });
    if (fresh && fresh.inKey) { S.cx = { name: fresh.name, roman: fresh.roman, tones: fresh.tones }; S.chord = 'none'; render(); }
    if (LAYOUT === 'one' || TAB !== 'keys') setTab('keys');
  }
  /* ---------- Scale listener: play notes one at a time, it names them and finds the scales that fit ---------- */
  const SL = { live: false, stream: null, src: null, an: null, timer: 0, w: new Array(12).fill(0), seq: [], first: -1, last: -1, low: 999, cand: -1, candN: 0, cur: -1, curF: 0, res: [], dirty: false, lastRender: 0 };
  const slSay = (m) => { const el = $('slMsg'); if (el) el.textContent = m || ''; };
  function slReset() { Object.assign(SL, { w: new Array(12).fill(0), seq: [], first: -1, last: -1, low: 999, cand: -1, candN: 0, cur: -1, res: [], lastCommit: null }); traceClear(); renderScaleListen(); }
  function slNote(midi, dt) {
    const pc = ((midi % 12) + 12) % 12;
    SL.w[pc] += dt;
    if (SL.first < 0) SL.first = pc;
    SL.last = pc;
    if (midi < SL.low) SL.low = midi;
    if (SL.seq[SL.seq.length - 1] !== midi) { SL.seq.push(midi); if (SL.seq.length > 40) SL.seq.shift(); SL.dirty = true; traceAdd(midi); }
    const tl = TR.notes[TR.notes.length - 1];
    if (tl && tl.midi === midi) tl.w = (tl.w || 0) + dt;   // how long each note rang counts toward the scale
  }
  function slLiveReset() { Object.assign(SL, { rec: new Float32Array(0), recPos: 0, fr: [], frDone: -1, lastT: 0, livePeak: 0, ring: slRing() }); }
  function slMatch() {
    const res = scaleMatches(SL.w, { first: SL.first, last: SL.last, lowest: SL.low < 999 ? SL.low % 12 : undefined });
    // a pattern played from its lowest note reads like a mode (C major from E sounds like E Phrygian): when the best guess
    // has the notes of a major scale, list that major key and its relative minor right after it, so either is one tap away
    const top = res[0];
    if (top) {
      const setOf = (id, r) => { const e = ENTRIES.find((x) => x.id === id); return e ? Array.from(new Set(buildPattern(e, r, true).notes.map((n) => n.pc))).sort((a, b) => a - b).join() : ''; };
      const key = setOf(top.id, top.root), add = [];
      [scaleId('Major (Ionian)'), scaleId('Natural minor (Aeolian)')].forEach((id) => {
        for (let r = 0; r < 12; r++) {
          if (setOf(id, r) !== key || (id === top.id && r === top.root)) continue;
          const have = res.find((x) => x.id === id && x.root === r);
          const e = ENTRIES.find((x) => x.id === id);
          add.push(have || Object.assign({}, top, { id, root: r, name: e.name, group: e.group, score: top.score - 0.01 }));
        }
      });
      SL.res = [top].concat(add, res.slice(1).filter((x) => !add.includes(x)));
    } else SL.res = res;
  }
  async function slStart() {
    if (!(window.AudioContext || window.webkitAudioContext)) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { slBlocked(); return; }
    if (LS.live) lsStop();
    if (GTR.on) gtrStop(false);
    if (TU.live) tuStop();
    if (IREC.on) irStop(false);
    slSay('Asking to use the microphone…');
    try {
      const stream = await micStream();
      const c = micTake();
      if (!c) { stream.getTracks().forEach((t) => t.stop()); slBlocked(); return; }
      SL.mc = c;
      await micWake(c);
      SL.stream = stream;
      SL.src = c.createMediaStreamSource(stream);
      SL.an = c.createAnalyser();
      SL.an.fftSize = 4096;
      SL.src.connect(SL.an);
      micPull(c, SL.an);
      SL.live = true;
      SL.floor = undefined; SL.peak = 0; SL.ticks = 0; slLiveReset();
      const buf = new Float32Array(SL.an.fftSize);
      slSay('Listening. Play the notes one at a time and let each one ring a moment.');
      SL.timer = setInterval(() => slTick(buf, c.sampleRate), 40);
      SL.lastNoteAt = Date.now();
      renderScaleListen();
    } catch (e) { slBlocked(e); }
  }
  function slBlocked(e) {
    SL.live = false;
    slSay(micMsg(e, 'Meanwhile, record yourself playing the scale and upload the clip.'));
    renderScaleListen();
  }
  // when listening stops, the notes still waiting to be confirmed (the last one is usually still ringing) are added
  function slFlush() {
    if (!SL.fr || !SL.fr.length) return;
    const hop = SL.hop || 441;
    slSegment(SL.fr, SL.livePeak, hop, SL.sr || 22050).forEach((n) => { if (n.startI > SL.frDone) { slNote(n.midi, n.dur); SL.frDone = n.endI; } });
    slMatch();
  }
  function slStop() {
    try { slFlush(); } catch (e) {}
    clearInterval(SL.timer);
    try { if (SL.src) SL.src.disconnect(); } catch (e) {}
    try { if (SL.stream) SL.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
    closeMic(SL.mc); SL.mc = null;
    SL.stream = SL.src = SL.an = null;
    SL.live = false;
    slSay(SL.seq.length ? 'Stopped. The scales that fit what you played are below.' : '');
    renderScaleListen();
  }
  // one moment of sound: the note being played, if it is clear
  // the sound with some still-ringing notes taken out: each ringing string repeats itself every period, so subtracting
  // the sound one period earlier (a comb filter) cancels it, while any new note keeps its own period
  function combOut(y, sr, ring) {
    let z = y;
    ring.forEach((fq) => {
      const P = sr / fq, ip = Math.floor(P), fr = P - ip, out = new Float32Array(z.length);
      for (let i = ip + 1; i < z.length; i++) out[i] = z[i] - 0.98 * ((1 - fr) * z[i - ip] + fr * z[i - ip - 1]);
      z = out.subarray(ip + 1);
    });
    return z;
  }
  // a reading's harmonics: a "sub-harmonic" reading (an octave or a twelfth too low, which overlapping notes cause) leaves
  // every second (or third) harmonic slot empty, so the slots between the true harmonics are nearly silent
  // (the idea behind Sun's subharmonic-to-harmonic ratio)
  const HANN = new Map();
  function harmSlots(y, sr, f0, comb) {
    const n = y.length;
    let w = HANN.get(n);
    if (!w) { w = new Float32Array(n); for (let i = 0; i < n; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)); HANN.set(n, w); }
    const H = Math.min(16, Math.floor(Math.min(2000, sr / 2 - 100) / f0)), A = [0];
    for (let h = 1; h <= H; h++) {
      const c = 2 * Math.cos((2 * Math.PI * h * f0) / sr);
      let s1 = 0, s2 = 0;
      for (let i = 0; i < n; i++) { const s0 = y[i] * w[i] + c * s1 - s2; s2 = s1; s1 = s0; }
      let a = Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2));
      // undo the comb filters' own colouring (each one's gain at this frequency), so a combed sound reads like the note itself
      if (comb) comb.forEach((r) => { const ph = Math.PI * h * f0 / r; a /= Math.max(0.35, Math.sqrt(1 + 0.98 * 0.98 - 2 * 0.98 * Math.cos(2 * ph))); });
      A.push(a);
    }
    return A;
  }
  function harmFix(y, sr, f, comb) {
    if (!(f > 0)) return f;
    let cur = f;
    for (let it = 0; it < 2; it++) {
      const A = harmSlots(y, sr, cur, comb);
      let moved = false;
      for (const k of [2, 3, 4, 5, 6]) {
        if (cur * k > 1200 || A.length - 1 < 2 * k) continue;
        let on = 0, nOn = 0, off = 0, nOff = 0;
        for (let h = 1; h < A.length; h++) { if (h % k === 0) { on += A[h]; nOn++; } else { off += A[h]; nOff++; } }
        // the low slots between the true harmonics must be close to silent: a real note can lack a harmonic or two
        // (a string picked a third of the way along has no 3rd), but a sub-harmonic reading has nothing at its own fundamental
        const mx = Math.max.apply(null, A);
        let quiet = true;
        for (let h = 1; h <= Math.min(A.length - 1, 2 * k + 1); h++) if (h % k && A[h] > 0.15 * mx) quiet = false;
        // a reading three periods long: the 3rd, 6th, 9th... harmonics sound and nothing above the 2nd slot between them
        // (no real note sounds like that; a body resonance or a ringing string can fill the lowest slots)
        // (the same for four, five or six periods: a high note over a ringing low one)
        let up = 0, nUp = 0, upMax = 0;
        if (k >= 3) for (let h = k + 1; h < A.length; h++) if (h % k) { up += A[h]; nUp++; upMax = Math.max(upMax, A[h]); }
        let onMax = 0;
        for (let h = k; h < A.length; h += k) onMax = Math.max(onMax, A[h]);
        // ...and the strongest harmonic is one of the true note's (a mellow note whose own fundamental is strongest is left alone)
        const third = k >= 3 && nOn >= 2 && nUp >= 4 && onMax >= mx && up / nUp < 0.08 * (on / nOn) && upMax < 0.15 * mx;
        if ((quiet && off / nOff < 0.3 * (on / nOn)) || third) { cur *= k; moved = true; break; }
      }
      if (!moved) break;
    }
    return cur;
  }
  function pitchOf(x, sr, from, len, gate, ring, floor, plucked) {
    let e = 0;
    for (let i = from; i < from + len && i < x.length; i++) e += x[i] * x[i];
    const rms = Math.sqrt(e / len);
    if (rms < (gate || 0.006)) return { rms, midi: null };
    // a quarter-rate copy is plenty for guitar notes and about 16 times less work, so the page (and its sound) stays smooth
    const d = downTo11k(x.subarray ? x.subarray(from, Math.min(x.length, from + len)) : x.slice(from, from + len), sr);
    let pq = pitchQ(d.x, d.sr, 0, d.x.length / d.sr), f = pq.f, combed = false;
    // a new note over strings that are still ringing (legato, open strings): take the ringing notes out and look again.
    // The explanations tried: "a new note" (every recent note taken out), "still the latest note" (the older ones taken out) and,
    // right after a pluck, "an earlier note played again". A new note that carries real sound wins (a fresh pluck is what was
    // just played); otherwise the latest note, still sounding.
    // (also when a clear reading is a whole-number fraction of a ringing note: two notes together repeat at a common, lower period)
    const subOfRing = f > 0 && ring && ring.some((r) => r / f > 1.9 && Math.abs(r / f - Math.round(r / f)) < 0.03);
    if (ring && ring.length && (pq.q > 0.15 || !(f > 70) || subOfRing)) {
      const semis = (a, b) => 12 * Math.log2(a / b);
      let ex = 0;
      for (let i = 0; i < d.x.length; i++) ex += d.x[i] * d.x[i];
      const look = (out, want) => {
        const y = combOut(d.x, d.sr, out);
        if (y.length < 200) return null;
        let ey = 0;
        for (let i = 0; i < y.length; i++) ey += y[i] * y[i];
        const r2 = pitchQ(y, d.sr, 0, y.length / d.sr);
        if (!(r2.f > 70 && r2.f < 1200) || r2.q > (subOfRing ? 0.2 : Math.min(0.2, pq.q))) return null;
        // what is left must be well above the room's own noise and hum
        if (Math.sqrt(ey / y.length) < 3 * (floor || 0)) return null;
        const g = harmFix(y, d.sr, r2.f, out);
        const fits = want ? Math.abs(semis(g, want)) < 0.5 : !ring.some((r) => { const c = Math.abs(semis(r, g)) % 12; return c < 0.5 || c > 11.5; });
        return fits ? { f: g, q: r2.q, y, out, keep: (ey * d.x.length) / (ex * y.length) } : null;
      };
      const fresh = look(ring, null);
      const still = ring.length > 1 ? look(ring.slice(1), ring[0]) : null;
      // right after a pluck, a new note is the likelier story even when it is softer than the one still ringing,
      // and so is an older note played again (scales and licks go back and forth)
      let again = null;
      if (plucked) ring.slice(1).forEach((r) => { const a = look(ring.filter((q) => q !== r), r); if (a && a.keep >= 0.06 && (!again || a.keep > again.keep)) again = a; });
      const newer = [fresh && fresh.keep >= (plucked ? 0.06 : 0.2) ? fresh : null, again].filter(Boolean).sort((a, b) => b.keep - a.keep)[0];
      const pick = newer || still || (fresh && fresh.keep > 0.04 ? fresh : null);
      if (pick) { pq = pick; f = pick.f; combed = pick; }
    }
    // no clear pitch (two notes overlapping, a pick scrape): skip it rather than guess
    if (!(f > 70 && f < 1200) || pq.q > 0.3) return { rms, midi: null };
    if (!combed) f = harmFix(d.x, d.sr, f);
    let midi = Math.round(69 + 12 * Math.log2(f / 440));
    while (midi < OPEN[0]) midi += 12;   // lower than the low E string: a sub-octave misreading
    // high notes are coarse in the quarter-rate copy and easily read an octave low: check the full-rate sound repeats at half the period
    if (f > 180) {
      const n = Math.min(1024, x.length - from - Math.ceil(sr / f) - 4);
      const nd = (tau) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const u = x[from + i], v = x[from + i + tau]; a += (u - v) * (u - v); b += u * u + v * v; } return b ? a / b : 1; };
      if (n > 256) {
        const half = sr / f / 2;
        let bh = 1;
        for (let t = Math.floor(half) - 1; t <= Math.ceil(half) + 1; t++) if (t > 2) bh = Math.min(bh, nd(t));
        if (bh < 0.03) midi += 12;   // a true octave slip repeats almost perfectly at half the period; a strong 2nd harmonic does not
      }
    }
    return { rms, midi, f, q: pq.q, combed: !!combed };
  }
  function slTick(buf, sr) {
    if (!SL.an) return;
    if (Date.now() - (SL.lastNoteAt || Date.now()) > 60000) { slStop(); slSay('Stopped listening after a minute without notes. Press Listen live to start again.'); return; }
    if (Date.now() < selfSoundUntil) return;
    SL.an.getFloatTimeDomainData(buf);
    // quiet microphones: learn the room's noise level and listen to anything clearly above it
    let e = 0;
    for (let i = 0; i < buf.length; i++) e += buf[i] * buf[i];
    const rms = Math.sqrt(e / buf.length);
    SL.floor = SL.floor === undefined ? rms : Math.min(rms, SL.floor * 1.002 + 0.00001);
    SL.peak = Math.max(rms, (SL.peak || 0) * 0.995);
    SL.level = rms;
    SL.ticks = (SL.ticks || 0) + 1;
    const lv = $('slLevel');
    if (lv && lv.style) lv.style.width = Math.min(100, Math.round((rms / Math.max(0.01, SL.peak)) * 100)) + '%';
    if (SL.ticks === 180 && !SL.seq.length && SL.peak < 0.003) slSay('I can hardly hear anything. Check that the right microphone is chosen in your browser, and play closer to it.');
    // keep the last few seconds of sound (the newest part of each reading), read it every 20 ms, and add each note once it has ended
    const nowT = Date.now(), take = SL.lastT ? Math.min(buf.length, Math.round(((nowT - SL.lastT) / 1000) * sr)) : 0;
    SL.lastT = nowT;
    if (take > 0) {
      const add = buf.subarray(buf.length - take);
      const nb = new Float32Array(SL.rec.length + add.length);
      nb.set(SL.rec); nb.set(add, SL.rec.length);
      SL.rec = nb;
    }
    SL.livePeak = Math.max((SL.livePeak || 0) * 0.998, rms);
    const hop = Math.floor(sr * 0.02), gate = Math.max(0.0012, SL.floor * 3, SL.livePeak * 0.04);
    SL.hop = hop; SL.sr = sr;
    while (SL.recPos + SL_WIN <= SL.rec.length) {
      if (!SL.ring) SL.ring = slRing();
      const f = slFrame(SL.rec, sr, SL.recPos, gate, SL.ring, SL.floor);
      SL.fr.push(f);
      if (window.__slDbg) window.__slDbg.push(f);
      SL.recPos += hop;
      if (f.p && f.p.midi !== null) { SL.lastNoteAt = nowT; SL.cur = f.p.midi; SL.curF = f.p.f; }
      else if (f.rms < Math.max(0.001, SL.floor * 2)) SL.cur = -1;
    }
    const notes = slSegment(SL.fr, SL.livePeak, hop, sr), last = SL.fr.length - 1;
    // a note is final once the note after it is clear (so a pluck's thump is known for what it is), or 240 ms after it ended
    for (let k = 0; k < notes.length; k++) {
      const n = notes[k], nx = notes[k + 1];
      if (n.startI <= SL.frDone) continue;
      if (!((nx && n.endI <= last - 3) || n.endI <= last - 12)) continue;
      slNote(n.midi, n.dur);
      SL.frDone = n.endI;
    }
    // forget sound that is done with (keep a little before the next note)
    const cut = Math.min(SL.frDone - 8, last - 150);
    if (cut > 0) {
      SL.fr = SL.fr.slice(cut);
      SL.frDone -= cut;
      SL.rec = SL.rec.slice(cut * hop);
      SL.recPos -= cut * hop;
    }
    const now = Date.now();
    if (SL.dirty || now - SL.lastRender > 400) { SL.dirty = false; SL.lastRender = now; slMatch(); renderScaleListen(); }
  }
  // Notes, one at a time, from sound read every 20 ms (a recording, or the microphone as it goes):
  // steady stretches of one pitch. A pluck starts with a short thump from the guitar's body (often read as a low G or A)
  // before the string's own pitch: a short low stretch right before a higher note that has no pluck of its own is that thump.
  const SL_WIN = 2048;
  // ring: the notes heard clearly in the last second, which may still be sounding under the next one
  function slFrame(x, sr, s, gate, ring, floor) {
    const hop = Math.floor(sr * 0.02);
    let e = 0, eh = 0;
    for (let i = s; i < s + SL_WIN; i++) { const v = x[i] || 0; e += v * v; if (i < s + hop) eh += v * v; }
    const rms = Math.sqrt(e / SL_WIN);
    // the newest 20 ms of the window: a pluck shows up there first
    let en = 0;
    for (let i = s + SL_WIN - hop; i < s + SL_WIN; i++) { const v = x[i] || 0; en += v * v; }
    en = Math.sqrt(en / hop);
    const plucked = ring ? ring.pluck(en, gate) : false;
    const p = rms < gate ? null : pitchOf(x, sr, s, SL_WIN, 1e-9, ring ? ring.list() : null, floor, plucked);
    if (ring) ring.see(p);
    return { rms, eh: Math.sqrt(eh / hop), p };
  }
  // the recent clear notes (up to three, each forgotten 1.2 s after it was last heard clearly)
  function slRing() {
    let items = [], t = 0, ens = [], lastPluck = -99;
    const span = Math.ceil(SL_WIN / 882) + 1;   // how many 20 ms steps a window covers (at 44.1 kHz), plus one
    return {
      list: () => items.map((r) => r.f),
      // was there a pluck (a sudden rise in level) inside the current window?
      pluck(en, gate) {
        if (ens.length >= 2 && en > 1.5 * Math.min(ens[ens.length - 1], ens[ens.length - 2]) && en > gate * 0.5) lastPluck = t;
        ens.push(en);
        if (ens.length > 4) ens.shift();
        return t - lastPluck <= span;
      },
      see(p) {
        t++;
        items = items.filter((r) => t - r.t < 60);
        if (p && p.midi !== null && p.q < 0.15) {
          const old = items.find((r) => Math.abs(12 * Math.log2(r.f / p.f)) < 0.5);
          if (old) { old.t = t; old.f = p.f; } else { items.unshift({ f: p.f, t }); items = items.slice(0, 3); }
        }
      },
    };
  }
  function slSegment(fr, peak, hop, sr) {
    const pluck = fr.map((f, i) => i >= 2 && f.eh > 1.3 * Math.min(fr[i - 1].eh, fr[i - 2].eh) && f.eh > peak * 0.02);
    // runs of one pitch (one unclear reading inside a run is forgiven)
    // readings an octave apart belong to the same note (a reading jumps octaves easily); the note's octave is decided at the end
    const CLEAR = 0.12;
    const runs = [];
    let cur = null;
    fr.forEach((f, i) => {
      const p = f.p, m = p && p.midi !== null ? p.midi : null;
      if (m === null) return;
      const w = Math.max(0.05, 1 - p.q * 3);
      if (cur && (m - cur.pc0) % 12 === 0 && i - cur.end <= 2) { cur.end = i; cur.n++; if (p.q < CLEAR) cur.clear++; if (p.q < 0.22) cur.ok++; cur.votes.set(m, (cur.votes.get(m) || 0) + w); return; }
      cur = { pc0: m, start: i, end: i, n: 1, clear: p.q < CLEAR ? 1 : 0, ok: p.q < 0.22 ? 1 : 0, votes: new Map([[m, w]]) };
      runs.push(cur);
    });
    // the octave: the lowest one that holds at least a third of the readings (the low strings are often read an octave high)
    runs.forEach((r) => {
      let tot = 0;
      r.votes.forEach((v) => { tot += v; });
      const ms = Array.from(r.votes.keys()).sort((a, b) => a - b);
      r.midi = ms.find((m) => r.votes.get(m) >= tot / 3);
      if (r.midi === undefined) r.midi = ms[ms.length - 1];
    });
    // a note: a few clear readings, or a pitch that holds for 160 ms even through a noisy microphone (a thump never lasts that long)
    let keep = runs.filter((r) => (r.n >= 3 && r.clear >= 2) || r.ok >= 8);
    keep = keep.filter((r, k) => {
      const nx = keep[k + 1];
      if (!nx || r.n > 10 || nx.start - r.end > 3) return true;
      // the attack read an octave (or two) off, low or high (low strings often start on their octave), right before the note itself
      if (r.n <= 7 && nx.midi !== r.midi && (nx.midi - r.midi) % 12 === 0 && nx.n >= r.n) return false;
      if (nx.midi - r.midi < 5) return true;
      for (let i = Math.max(0, r.end - 1); i <= Math.min(fr.length - 1, nx.start + 1); i++) if (pluck[i]) return true;
      return false;
    });
    // the same pitch again with nothing between: one note, unless the sound clearly starts again
    const notes = [];
    keep.forEach((r) => {
      const last = notes[notes.length - 1];
      if (last && last.midi === r.midi) {
        let again = false;
        for (let i = last.endI + 1; i <= r.start + 1 && i < fr.length; i++) if (fr[i].rms > fr[i - 1].rms * 1.4) again = true;
        if (!again) { last.endI = r.end; last.dur = (last.endI - last.startI + 1) * hop / sr; return; }
      }
      notes.push({ midi: r.midi, startI: r.start, endI: r.end, dur: (r.end - r.start + 1) * hop / sr });
    });
    return notes;
  }
  function slNotesOf(x, sr) {
    const hop = Math.floor(sr * 0.02);
    let peak = 0;
    for (let s0 = 0; s0 + SL_WIN < x.length; s0 += hop) { let e = 0; for (let i = s0; i < s0 + SL_WIN; i += 4) e += x[i] * x[i]; peak = Math.max(peak, Math.sqrt(e / (SL_WIN / 4))); }
    // the recording's own noise (room, hiss, mains hum): its quietest moments (a recording may have hardly any silence)
    const lv = [];
    for (let s0 = 0; s0 + SL_WIN < x.length; s0 += hop * 4) { let e = 0; for (let i = s0; i < s0 + SL_WIN; i += 4) e += x[i] * x[i]; lv.push(Math.sqrt(e / (SL_WIN / 4))); }
    lv.sort((a, b) => a - b);
    const floor = lv.length ? Math.min(lv[Math.floor(lv.length * 0.05)], peak * 0.03) : 0;
    const fr = [], ring = slRing();
    for (let s0 = 0; s0 + SL_WIN < x.length; s0 += hop) fr.push(slFrame(x, sr, s0, Math.max(peak * 0.04, floor * 2.5), ring, floor));
    return slSegment(fr, peak, hop, sr);
  }
  async function slFile(file) {
    const c = audio();
    if (!c || !file) return;
    if (SL.live) slStop();
    slSay('Reading the recording…');
    try {
      const raw = file.arrayBuffer ? await file.arrayBuffer() : await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsArrayBuffer(file); });
      const ab = await new Promise((res, rej) => { const p = c.decodeAudioData(raw, res, rej); if (p && p.then) p.then(res, rej); });
      const sr = ab.sampleRate, len = Math.min(ab.length, Math.floor(sr * 120));
      const x = new Float32Array(len);
      for (let ch = 0; ch < ab.numberOfChannels; ch++) { const d = ab.getChannelData(ch); for (let i = 0; i < len; i++) x[i] += d[i] / ab.numberOfChannels; }
      let mx = 0;
      for (let i = 0; i < len; i++) mx = Math.max(mx, Math.abs(x[i]));
      if (mx > 0) for (let i = 0; i < len; i++) x[i] = (x[i] / mx) * 0.5;
      slReset();
      slNotesOf(x, sr).forEach((n) => slNote(n.midi, n.dur));
      slMatch();
      slSay(SL.seq.length ? 'Read ' + (file.name || 'the clip') + '. The scales that fit it are below.' : 'No clear single notes were found. Play one note at a time, close to the microphone.');
      renderScaleListen();
    } catch (e) {
      slSay('This file could not be read. Try a different format (m4a, mp3, wav or a phone video) or record it again.');
    }
  }
  function renderScaleListen() {
    const box = $('slBody');
    if (!box) return;
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    $('slLive').innerHTML = (SL.live ? ICON.stopf : ICON.mic) + (SL.live ? ' Stop listening' : ' Listen live');
    $('slLive').setAttribute('aria-pressed', String(SL.live));
    const mx = Math.max.apply(null, SL.w) || 1;
    const nowNote = SL.cur >= 0 ? names[SL.cur % 12] + (Math.floor(SL.cur / 12) - 1) : (SL.live ? '…' : '');
    $('slNow').innerHTML = SL.cur >= 0 ? `<b>${esc(names[SL.cur % 12])}</b><small>${esc(nowNote)}${SL.curF ? ' · ' + Math.round(SL.curF) + ' Hz' : ''}</small>` : `<b>${SL.live ? 'Listening…' : 'Ready'}</b><small>${SL.live ? 'play a note' : SL.seq.length ? SL.seq.length + ' notes heard' : 'press Listen live and play'}</small>`;
    $('slNotes').innerHTML = names.map((n, pc) => { const v = SL.w[pc] / mx; const on = v > 0.08; return `<span class="slnote${on ? ' on' : ''}${pc === (SL.cur % 12) && SL.cur >= 0 ? ' now' : ''}"><i style="height:${Math.round(on ? 20 + v * 80 : 6)}%"></i><em>${esc(n)}</em></span>`; }).join('');
    $('slTrail').textContent = SL.seq.length ? 'Played: ' + SL.seq.slice(-24).map((m) => names[m % 12]).join(' ') : '';
    const res = SL.res.slice(0, 5);
    $('slResults').innerHTML = res.length
      ? `<h4>Scales that fit</h4>` + res.map((r, i) => {
        const fits = r.extra.length ? 'misses ' + r.extra.map((p) => names[p]).join(', ') : r.missing.length ? 'fits every note you played · not played yet: ' + r.missing.map((p) => names[p]).join(', ') : 'fits every note, and you played all of them';
        return `<div class="slres${i === 0 ? ' best' : ''}"><div><b>${esc(names[r.root] + ' ' + r.name)} <button type="button" class="info" data-info="scale:${r.id}" aria-label="About the ${esc(r.name)} scale">i</button></b><small>${esc(fits)}</small></div><button type="button" class="tapbtn" data-sl-show="${r.id}:${r.root}">Show the scale</button><button type="button" class="tapbtn" data-sl-mine="${r.id}:${r.root}"${TR.notes.length ? '' : ' disabled'} title="Open the Fretboard on the pattern where you played, with your notes ringed">Show my pattern</button><button type="button" class="tapbtn" data-sl-hear="${r.id}:${r.root}">Hear it</button></div>`;
      }).join('') + `<p class="hint">The first one is the best guess. The home note matters: the same notes make C major and A minor, so play the note you hear as "home" first and last.</p>`
      : `<p class="hint">Play a scale or a melody, one note at a time. The notes light up here and the scales that fit appear.</p>`;
    renderTrace();
  }
  /* ---------- the scale listener on the neck: every note you play appears where you (most likely) played it ---------- */
  const TR = { notes: [], hand: 5, labels: 'note', cmp: '', fill: true, saveT: 0, lastKey: '', tap: 'remove', undo: [], show: false };
  const TR_MAX = 400;
  if (location.protocol === 'file:') window.__fbSl = { TR, SL, S, cur: () => current(), tick: (b, sr) => slTick(b, sr), liveReset: () => slLiveReset(), progMerge: (a, b) => progMerge(a, b), rec: (x, sr, plain) => { const W = 2048, hop = Math.max(256, Math.round(sr / 100)), ring = slRing(), fr = []; for (let at = 0; at + W <= x.length; at += hop) { const seg = x.subarray(at, at + W), p = tunerPitch(seg, sr); let f = p.f, clarity = p.clarity; if (plain === 'po') { if (p.rms > 0.004) { let en = 0; for (let i = W - hop; i < W; i++) en += seg[i] * seg[i]; const q = pitchOf(seg, sr, 0, W, 0.004, ring.list(), 0, ring.pluck(Math.sqrt(en / hop), 0.004)); ring.see(q); if (q && q.midi !== null) { f = q.f; clarity = 1 - q.q; } else { f = 0; clarity = 0; } } } else if (!plain) { if (f > 0 && clarity > 0.86) ring.see({ midi: 0, f, q: 0 }); else if (p.rms > 0.004) { let en = 0; for (let i = W - hop; i < W; i++) en += seg[i] * seg[i]; const q = pitchOf(seg, sr, 0, W, 0.004, ring.list(), 0, ring.pluck(Math.sqrt(en / hop), 0.004)); ring.see(q); if (q && q.midi !== null && q.q < 0.15) { f = q.f; clarity = 1 - q.q; } } } fr.push({ t: (at + W * 0.5) / sr, f, rms: p.rms, clarity }); } return notesFromPitch(fr, { a4: 440 }).map((n) => n.midi).filter((m) => m >= 38 && m <= 88); }, flush: () => slFlush(), pitch: (x, sr, ring) => pitchOf(x, sr, 0, x.length, 1e-9, ring), slots: (x, sr, f) => { const d = downTo11k(x, sr); return harmSlots(d.x, d.sr, f); }, note: (m, d) => slNote(m, d), reset: () => slReset(), match: () => { slMatch(); renderScaleListen(); }, notes: (x, sr) => slNotesOf(x, sr), frames: (x, sr) => { const hop = Math.floor(sr * 0.02); let peak = 0; for (let s0 = 0; s0 + SL_WIN < x.length; s0 += hop) { let e = 0; for (let i = s0; i < s0 + SL_WIN; i += 4) e += x[i] * x[i]; peak = Math.max(peak, Math.sqrt(e / (SL_WIN / 4))); } const fr = [], ring = slRing(); for (let s0 = 0; s0 + SL_WIN < x.length; s0 += hop) fr.push(slFrame(x, sr, s0, peak * 0.04, ring)); return fr; } };
  // where on the neck a note was played: the place closest to where your hand has been, on or next to the last string
  function tracePlace(midi) {
    const prev = TR.notes[TR.notes.length - 1];
    let best = null, bs = Infinity;
    for (let s = 0; s < 6; s++) {
      const f = midi - OPEN[s];
      if (f < 0 || f > MAX_FRET) continue;
      // an open string is easy from low positions, a long reach from high ones
      const dist = f === 0 ? Math.max(0, TR.hand - 3) * 0.8 + 0.4 : Math.abs(f - TR.hand);
      const sc = dist + (prev ? Math.abs(s - prev.s) * 0.35 : 0);
      if (sc < bs) { bs = sc; best = { s, f }; }
    }
    return best;
  }
  function traceAdd(midi) {
    const at = tracePlace(midi);
    if (!at) return;
    TR.notes.push({ midi, s: at.s, f: at.f });
    if (TR.notes.length > TR_MAX) TR.notes.shift();
    traceFit();
    const last = TR.notes[TR.notes.length - 1];
    if (last.f > 0) TR.hand = TR.hand * 0.7 + last.f * 0.3;
    traceSave();
  }
  // where you played every note, worked out for the whole run at once (not note by note): the hand sits in a position
  // about five frets wide and moves as little as it can, strings are not skipped without reason, and going up in pitch
  // goes across to the higher strings. Notes you moved by hand stay where you put them.
  function traceFit() {
    const N = TR.notes.length, from = Math.max(0, N - 160);
    if (N - from < 2) return;
    const W = 5;
    const states = [];
    for (let k = from; k < N; k++) {
      const n = TR.notes[k], list = [];
      for (let s0 = 0; s0 < 6; s0++) {
        const f = n.midi - OPEN[s0];
        if (f < 0 || f > MAX_FRET) continue;
        if (n.fixed && (s0 !== n.s || f !== n.f)) continue;
        // the hand position (lowest fret under the first finger) this note could be played from
        const lo = f === 0 ? 0 : Math.max(1, f - W), hi = f === 0 ? 3 : f;
        // open strings are what you use down by the nut (and scale boxes mostly avoid them); a reach of four or five frets costs a little
        for (let a = lo; a <= hi; a++) list.push({ s: s0, f, a, e: (f === 0 ? (a <= 1 ? 0 : a === 2 ? 0.15 : 0.45) : 0) + (f - a === 4 ? 0.1 : f - a === W ? 0.4 : 0) + (f > 12 ? (f - 12) * 0.02 : 0) });
      }
      if (!list.length) list.push({ s: n.s, f: n.f, a: Math.max(0, n.f - 2), e: 0 });
      // or it was a misreading that fits nowhere near the hand: keep the hand where it is (left where it was first put)
      if (!n.fixed) for (let a = 0; a <= 17; a++) list.push({ skip: true, s: n.s, f: n.f, a, e: 2.6 });
      states.push(list);
    }
    const cost = states.map((l) => new Float64Array(l.length)), back = states.map((l) => new Int32Array(l.length));
    states[0].forEach((c, j) => { cost[0][j] = c.e; });
    for (let k = 1; k < states.length; k++) {
      const up = TR.notes[from + k].midi - TR.notes[from + k - 1].midi;
      states[k].forEach((c, j) => {
        let bc = Infinity, bj = 0;
        states[k - 1].forEach((p, i) => {
          let t = cost[k - 1][i];
          if (c.a !== p.a) t += 1.2 + Math.abs(c.a - p.a) * 0.08;   // moving the hand
          if (!c.skip && !p.skip) {
            const ds = Math.abs(c.s - p.s);
            if (ds > 1) t += (ds - 1) * 0.7;                          // skipping strings
            if ((up > 0 && c.s < p.s) || (up < 0 && c.s > p.s)) t += 1.0; // going up in pitch on a lower string
          }
          if (t < bc) { bc = t; bj = i; }
        });
        cost[k][j] = bc + c.e;
        back[k][j] = bj;
      });
    }
    let j = 0;
    cost[states.length - 1].forEach((v, i) => { if (v < cost[states.length - 1][j]) j = i; });
    for (let k = states.length - 1; k >= 0; k--) {
      const c = states[k][j], n = TR.notes[from + k];
      if (!c.skip) { n.s = c.s; n.f = c.f; }
      if (k) j = back[k][j];
    }
  }
  function traceSave() {
    clearTimeout(TR.saveT);
    TR.saveT = setTimeout(() => {
      try { localStorage.setItem('fretboard-sl-trace', JSON.stringify({ notes: TR.notes, hand: TR.hand, w: SL.w, first: SL.first, last: SL.last, low: SL.low, seq: SL.seq })); } catch (e) {}
    }, 600);
  }
  function traceLoad() {
    try {
      const d = JSON.parse(localStorage.getItem('fretboard-sl-trace') || 'null');
      if (!d || !Array.isArray(d.notes)) return;
      TR.notes = d.notes.filter((n) => n && Number.isInteger(n.midi) && Number.isInteger(n.s) && n.s >= 0 && n.s < 6 && Number.isInteger(n.f) && n.f >= 0 && n.f <= MAX_FRET && OPEN[n.s] + n.f === n.midi).slice(-TR_MAX);
      TR.hand = Number.isFinite(d.hand) ? d.hand : 5;
      if (Array.isArray(d.w) && d.w.length === 12 && d.w.every(Number.isFinite)) SL.w = d.w.slice();
      if (Array.isArray(d.seq)) SL.seq = d.seq.filter(Number.isInteger).slice(-40);
      if (Number.isInteger(d.first)) SL.first = d.first;
      if (Number.isInteger(d.last)) SL.last = d.last;
      if (Number.isFinite(d.low)) SL.low = d.low;
      if (SL.seq.length) slMatch();
    } catch (e) {}
  }
  // what the listener knows comes from the notes that are left: a removed wrong note no longer counts toward the scale
  function slFromTrace() {
    const w = new Array(12).fill(0);
    TR.notes.forEach((n) => { w[n.midi % 12] += Number.isFinite(n.w) && n.w > 0 ? n.w : 0.25; });
    SL.w = w;
    SL.seq = TR.notes.slice(-40).map((n) => n.midi);
    SL.first = TR.notes.length ? TR.notes[0].midi % 12 : -1;
    SL.last = TR.notes.length ? TR.notes[TR.notes.length - 1].midi % 12 : -1;
    SL.low = TR.notes.length ? Math.min.apply(null, TR.notes.map((n) => n.midi)) : 999;
    if (TR.notes.length) slMatch(); else SL.res = [];
    traceSave();
    renderScaleListen();
  }
  function traceClear() { TR.notes = []; TR.hand = 5; TR.cmp = ''; try { localStorage.removeItem('fretboard-sl-trace'); } catch (e) {} }
  function renderTrace() {
    const svg = $('traceNeck');
    if (!svg) return;
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    // which scale to compare with: the one picked, else the best guess
    const res = SL.res.slice(0, 5);
    let cmp = res.find((r) => r.id + ':' + r.root === TR.cmp) || res[0] || null;
    if (TR.cmp === 'none') cmp = null;
    const e = cmp ? ENTRIES.find((x) => x.id === cmp.id) : null;
    const scalePcs = e ? buildPattern(e, cmp.root, S.flats).notes : [];
    const inScale = (pc) => scalePcs.some((n) => n.pc === pc);
    const labelOf = (pc) => {
      if (TR.labels === 'interval' && cmp) { const n = scalePcs.find((x) => x.pc === pc); return n ? fmtLabel(n.label) : names[pc]; }
      return TR.labels === 'none' ? '' : names[pc];
    };
    // one dot per place on the neck; how often you played it
    const at = new Map();
    TR.notes.forEach((n, i) => { const k = n.s + ':' + n.f; const o = at.get(k) || { s: n.s, f: n.f, midi: n.midi, n: 0, last: -1 }; o.n++; o.last = i; at.set(k, o); });
    const places = Array.from(at.values());
    const frets = places.map((p) => p.f);
    let rf = frets.length ? Math.max(0, Math.min.apply(null, frets) - 1) : 0;
    let rt = frets.length ? Math.min(MAX_FRET, Math.max.apply(null, frets) + 1) : 12;
    if (rt - rf < 6) { rt = Math.min(MAX_FRET, rf + 6); rf = Math.max(0, rt - 6); }
    const dots = places.map((p) => {
      const pc = p.midi % 12;
      return { s: p.s, f: p.f, note: { pc, name: names[pc], label: labelOf(pc) }, chordRoot: cmp ? pc === cmp.root : false };
    });
    // the rest of the scale, faint, inside the stretch of neck you used
    if (TR.fill && cmp && places.length) {
      for (let s = 0; s < 6; s++) for (let f = rf; f <= rt; f++) {
        const pc = (OPEN[s] + f) % 12;
        if (!inScale(pc) || at.has(s + ':' + f)) continue;
        dots.push({ s, f, dim: true, note: { pc, name: names[pc], label: labelOf(pc) }, chordRoot: pc === cmp.root });
      }
    }
    const x0 = rf <= 0 ? 0 : Math.max(0, fx(rf - 1) - 6);
    const x1 = rt >= MAX_FRET ? VBW : fx(rt) + 8;
    svg.setAttribute('viewBox', x0.toFixed(1) + ' 0 ' + (x1 - x0).toFixed(1) + ' ' + VBH);
    svg.style.minWidth = Math.round((x1 - x0) * 0.62) + 'px';
    const saveLabels = S.labels;
    S.labels = TR.labels === 'none' ? 'none' : 'note';   // boardSvg prints note.name; we pass our own label as the name
    svg.innerHTML = boardSvg(dots.map((d) => Object.assign({}, d, { note: Object.assign({}, d.note, { name: d.note.label }) })), []);
    S.labels = saveLabels;
    // mark: the note sounding now, the last one played, and notes outside the scale
    const last = TR.notes[TR.notes.length - 1];
    qsa(svg, '.dot').forEach((el) => {
      const s = +el.getAttribute('data-s'), f = +el.getAttribute('data-f');
      const p = at.get(s + ':' + f);
      if (!p) return;
      el.classList.add('played');
      if (last && last.s === s && last.f === f) el.classList.add(SL.cur >= 0 && SL.live ? 'lit' : 'lastp');
      if (cmp && !inScale(p.midi % 12)) el.classList.add('out');
      el.setAttribute('data-trace', s + ':' + f);
      const c = el.querySelector('circle');
      if (c && p.n > 1) c.setAttribute('r', String(Math.min(R + 4, R + Math.log2(p.n) * 1.4)));
    });
    // summary and controls
    const outs = cmp ? Array.from(new Set(TR.notes.map((n) => n.midi % 12).filter((pc) => !inScale(pc)))) : [];
    const missing = cmp ? scalePcs.filter((n) => !TR.notes.some((x) => x.midi % 12 === n.pc)).map((n) => n.name) : [];
    $('traceSum').innerHTML = TR.notes.length
      ? `<b>${TR.notes.length}</b> notes · <b>${places.length}</b> places on the neck · frets ${Math.min.apply(null, frets)}–${Math.max.apply(null, frets)}`
        + (cmp ? ` · compared with <b>${esc(names[cmp.root] + ' ' + cmp.name)}</b>: ` + (outs.length ? `<span class="trout">${outs.map((pc) => names[pc]).join(', ')} ${outs.length > 1 ? 'are' : 'is'} not in it</span>` : 'every note you played is in it') + (missing.length ? ` · not played yet: ${esc(missing.join(' '))}` : ' · you played every note of it') : '')
      : 'Nothing yet. Press <b>Listen live</b> above and play a scale or a melody, one note at a time. Each note lands on the neck where you most likely played it.';
    const sel = $('traceCmp');
    if (sel) {
      const opts = [['', 'Best guess' + (res[0] ? ' (' + names[res[0].root] + ' ' + res[0].name + ')' : '')]].concat(res.map((r) => [r.id + ':' + r.root, names[r.root] + ' ' + r.name])).concat([['none', 'No scale (just my notes)']]);
      sel.innerHTML = options(opts, TR.cmp);
    }
    seg('traceLbl', 'trlbl', [['note', 'Notes'], ['interval', 'Intervals'], ['none', 'None']], TR.labels);
    seg('traceTap', 'trtap', [['remove', 'Remove it'], ['move', 'Move it to another string']], TR.tap);
    const ub = $('traceUndo');
    if (ub) ub.disabled = !TR.undo.length;
    const bb = $('traceBoard');
    if (bb) bb.disabled = !TR.notes.length;
    const fl = $('traceFill');
    if (fl) fl.checked = TR.fill;
    const hb = $('traceHear');
    if (hb) hb.disabled = !TR.notes.length;
  }
  // take the scale to the Fretboard page, on the pattern (position) where you played it, with your notes ringed
  function traceToBoard(id, root) {
    const at = new Set(TR.notes.map((n) => n.s + ':' + n.f));
    if (id) {
      const e = ENTRIES.find((x) => x.id === id);
      S.key = root; S.id = id; S.pos = 'all'; S.chord = 'none'; S.cx = null; S.pat = 'all';
      if (e) {
        const pats = patternsFor(e, buildPattern(e, root, S.flats).notes);
        // the pattern (and which copy of it) that holds the most of the notes you played (the same pitches, wherever on the neck:
        // the same notes can be fingered more than one way), then the most of the exact places, with the fewest notes you did not play
        const played = new Set(TR.notes.map((n) => n.midi));
        let best = -1, bestSc = -Infinity, bestOcc = 0;
        pats.forEach((p, i) => p.occurrences.forEach((o, k) => {
          const pitches = new Set(o.dots.map((d) => OPEN[d.s] + d.f));
          const hit = Array.from(played).filter((m) => pitches.has(m)).length;
          const place = o.dots.filter((d) => at.has(d.s + ':' + d.f)).length;
          const sc = hit * 2 + place * 0.5 - 0.4 * (pitches.size - hit);
          if (hit && sc > bestSc) { bestSc = sc; best = i; bestOcc = k; }
        }));
        if (best >= 0) {
          S.pat = String(best); S.patOcc = bestOcc; S.zoom = true;
          // show your notes on that pattern: each note goes to where the pattern has it (notes you moved by hand stay put)
          const o = pats[best].occurrences[bestOcc], where = new Map();
          o.dots.forEach((d) => { const m = OPEN[d.s] + d.f; if (!where.has(m)) where.set(m, d); });
          TR.notes.forEach((n) => { const d = where.get(n.midi); if (d && !n.fixed) { n.s = d.s; n.f = d.f; } });
          traceSave();
        }
      }
      const fr = TR.notes.map((n) => n.f);
      if (S.pat === 'all' && fr.length) { S.from = Math.max(0, Math.min.apply(null, fr) - 1); S.to = Math.min(MAX_FRET, Math.max(Math.max.apply(null, fr) + 1, S.from + 4)); }
    }
    TR.show = true;
    render();
    if (LAYOUT === 'tabs') setTab('fretboard'); else showBoard();
  }
  // your notes, in the order you played them, lit on the main neck where you played them
  function playMine() {
    if (busy || PL.on || !TR.notes.length) return;
    const seq = TR.notes.slice(-64), st = noteStep() * 1.2;
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    seq.forEach((n, k) => {
      pluck(n.midi, k * st, Math.max(0.5, st * 2.5));
      light(k * st * 1000, st * 900, (el) => (attr(el, 'data-s') === n.s && attr(el, 'data-f') === n.f ? 'lit' : ''), names[n.midi % 12], (n.f ? 'fret ' + n.f : 'open') + ' · ' + ['low E', 'A', 'D', 'G', 'B', 'high E'][n.s] + ' string');
    });
    busy = true;
    syncTransport();
    setTimeout(() => { busy = false; clearLit(); syncTransport(); }, (seq.length * st + 0.8) * 1000);
  }
  // on the main fretboard: ring the places you played, and say how they fit
  function minePaint() {
    const bar = $('mineBar');
    const neck = $('neck');
    if (!bar || !neck) return;
    if (!TR.show || !TR.notes.length) { bar.hidden = true; bar.innerHTML = ''; qsa(neck, '.dot.mine').forEach((el) => el.classList.remove('mine')); return; }
    const at = new Map();
    TR.notes.forEach((n) => at.set(n.s + ':' + n.f, (at.get(n.s + ':' + n.f) || 0) + 1));
    let hit = 0;
    qsa(neck, '.dot').forEach((el) => { const on = at.has(el.getAttribute('data-s') + ':' + el.getAttribute('data-f')); el.classList.toggle('mine', on); if (on) hit++; });
    const places = at.size;
    bar.hidden = false;
    bar.innerHTML = `<span><i class="minek"></i><b>Your playing</b>: ${places} place${places === 1 ? '' : 's'} on the neck, ${hit} of them in this ${esc(lastVM && lastVM.sel ? 'pattern' : 'view')}${hit < places ? ' (the rest are outside it: try another pattern, or they were not in this scale)' : ''}.</span><button type="button" class="tapbtn key" data-mine="play">Play what you played</button><button type="button" class="tapbtn" data-mine="back">Back to the listener</button><button type="button" class="tapbtn" data-mine="hide">Hide my notes</button>`;
  }
  function traceClick(t) {
    const mn = t.closest('[data-mine]');
    if (mn) {
      const v = mn.getAttribute('data-mine');
      if (v === 'hide') { TR.show = false; minePaint(); }
      else if (v === 'play') playMine();
      else { if (LAYOUT === 'tabs') setTab('listen', 'hear'); focusIn('#tracePanel'); }
      return true;
    }
    const d = t.closest('[data-trace]');
    if (d && t.closest('#traceNeck')) {
      const [s, f] = d.getAttribute('data-trace').split(':').map(Number);
      const midi = OPEN[s] + f;
      if (TR.tap === 'remove') {
        // a wrong note: take it out (every time it was played there), and the scale is worked out again without it
        const gone = TR.notes.filter((n) => n.s === s && n.f === f);
        TR.undo.push(TR.notes.slice());
        if (TR.undo.length > 20) TR.undo.shift();
        TR.notes = TR.notes.filter((n) => !(n.s === s && n.f === f));
        slSay('Removed ' + (S.flats ? FLAT_NAMES : SHARP_NAMES)[midi % 12] + (gone.length > 1 ? ' (played ' + gone.length + ' times there)' : '') + '. The scales below no longer count it.');
        slFromTrace();
        return true;
      }
      // you played it somewhere else? tap it to move it to the next place that has the same note
      const opts = [];
      for (let k = 0; k < 6; k++) { const ff = midi - OPEN[k]; if (ff >= 0 && ff <= MAX_FRET) opts.push({ s: k, f: ff }); }
      const i = opts.findIndex((o) => o.s === s && o.f === f);
      const nx = opts[(i + 1) % opts.length];
      TR.notes.forEach((n) => { if (n.s === s && n.f === f) { n.s = nx.s; n.f = nx.f; n.fixed = true; } });
      pluck(midi, 0, 1.0);
      traceSave();
      renderTrace();
      return true;
    }
    const tp = t.closest('[data-seg="trtap"]');
    if (tp) { TR.tap = tp.getAttribute('data-v') === 'move' ? 'move' : 'remove'; renderTrace(); return true; }
    if (t.closest('#traceUndo')) { if (TR.undo.length) { TR.notes = TR.undo.pop(); slSay('Put the note back.'); slFromTrace(); } return true; }
    const mine = t.closest('[data-sl-mine]');
    if (mine) { const [id, root] = mine.getAttribute('data-sl-mine').split(':'); traceToBoard(id, +root); return true; }
    if (t.closest('#traceBoard')) {
      const res = SL.res.slice(0, 5);
      const cmp = res.find((r) => r.id + ':' + r.root === TR.cmp) || res[0];
      if (cmp && TR.cmp !== 'none') traceToBoard(cmp.id, cmp.root); else traceToBoard(null, null);
      return true;
    }
    const sg = t.closest('[data-seg="trlbl"]');
    if (sg) { TR.labels = sg.getAttribute('data-v'); renderTrace(); return true; }
    if (t.closest('#traceHear')) {
      const seq = TR.notes.slice(-48);
      seq.forEach((n, k) => setTimeout(() => {
        pluck(n.midi, 0, 0.7);
        const svg = $('traceNeck');
        if (svg) qsa(svg, '.dot').forEach((el) => el.classList.toggle('echo', el.getAttribute('data-trace') === n.s + ':' + n.f));
      }, k * 260));
      setTimeout(() => { const svg = $('traceNeck'); if (svg) qsa(svg, '.dot.echo').forEach((el) => el.classList.remove('echo')); }, seq.length * 260 + 300);
      return true;
    }
    if (t.closest('#traceClear')) { TR.undo = []; traceClear(); slReset(); slSay(''); return true; }
    return false;
  }
  function slClick(t) {
    if (traceClick(t)) return true;
    if (t.closest('#slLive')) { if (SL.live) slStop(); else slStart(); return true; }
    if (t.closest('[data-sl="clear"]')) { slReset(); slSay(''); return true; }
    const sh = t.closest('[data-sl-show]');
    if (sh) {
      const [id, root] = sh.dataset.slShow.split(':');
      S.key = +root; S.id = id; S.pat = 'all'; S.pos = 'all'; S.chord = 'none'; S.cx = null;
      render();
      if (LAYOUT === 'tabs') setTab('fretboard'); else showBoard();
      return true;
    }
    const hr = t.closest('[data-sl-hear]');
    if (hr) {
      const [id, root] = hr.dataset.slHear.split(':');
      const e = ENTRIES.find((x) => x.id === id);
      if (e) {
        const notes = buildPattern(e, +root, S.flats).notes;
        const base = 48 + +root;
        const up = notes.map((n) => base + n.semis).sort((a, b) => a - b).concat([base + 12]);
        const st = noteStep();
        up.concat(up.slice(0, -1).reverse()).forEach((m, k) => pluck(m, k * st, Math.max(0.5, st * 2.5)));
      }
      return true;
    }
    return false;
  }

  /* ---------- Guitar tuner ---------- */
  const TU = { ding: true, live: false, stream: null, src: null, an: null, timer: 0, mc: null, tuning: 'std', a4: 440, lock: -1, fs: [], cents: null, read: null, good: 0, done: {}, floor: undefined, lastAt: 0 };
  try { const sv = JSON.parse(localStorage.getItem('fretboard-tuner') || 'null'); if (sv) { if (TUNINGS.some((x) => x.id === sv.tuning)) TU.tuning = sv.tuning; if (sv.a4 >= 425 && sv.a4 <= 450) TU.a4 = sv.a4; if (sv.ding === false) TU.ding = false; } } catch (e) {}
  const tuSave = () => { try { localStorage.setItem('fretboard-tuner', JSON.stringify({ tuning: TU.tuning, a4: TU.a4, ding: TU.ding })); } catch (e) {} };
  const tuTuning = () => TUNINGS.find((x) => x.id === TU.tuning) || TUNINGS[0];
  const tuSay = (m) => { const el = $('tuMsg'); if (el) el.textContent = m || ''; };
  const noteName = (m) => { const names = S.flats ? FLAT_NAMES : SHARP_NAMES; return names[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1); };
  async function tuStart() {
    if (!(window.AudioContext || window.webkitAudioContext)) return;
    try { audio(); } catch (e) {}   // wake the speakers now, inside the click, so the ding can be heard later
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { tuBlocked(); return; }
    if (LS.live) lsStop();
    if (SL.live) slStop();
    if (GTR.on) gtrStop(false);
    if (IREC.on) irStop(false);
    if (PL.on) stopProg();
    tuSay('Asking to use the microphone…');
    try {
      const stream = await micStream();
      const c = micTake();
      if (!c) { stream.getTracks().forEach((t) => t.stop()); tuBlocked(); return; }
      TU.mc = c;
      await micWake(c);
      TU.stream = stream;
      TU.src = c.createMediaStreamSource(stream);
      TU.an = c.createAnalyser();
      TU.an.fftSize = 8192;
      TU.src.connect(TU.an);
      micPull(c, TU.an);
      Object.assign(TU, { live: true, fs: [], cents: null, read: null, good: 0, floor: undefined, lastAt: Date.now() });
      const buf = new Float32Array(TU.an.fftSize);
      TU.timer = setInterval(() => tuTick(buf, c.sampleRate), 60);
      tuSay('Listening. Play one open string and let it ring.');
      renderTuner();
    } catch (e) { tuBlocked(e); }
  }
  function tuBlocked(e) {
    TU.live = false;
    tuSay(micMsg(e, 'The tuner needs it to hear your strings.'));
    renderTuner();
  }
  function tuStop(msg) {
    clearInterval(TU.timer);
    try { if (TU.src) TU.src.disconnect(); } catch (e) {}
    try { if (TU.stream) TU.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
    closeMic(TU.mc); TU.mc = null;
    TU.stream = TU.src = TU.an = null;
    TU.live = false;
    TU.read = null;
    tuSay(msg || '');
    renderTuner();
  }
  function tuTick(buf, sr) {
    if (!TU.an) return;
    if (Date.now() - TU.lastAt > 120000) { tuStop('The tuner stopped after two minutes without a note. Press Start tuner to tune again.'); return; }
    if (Date.now() < selfSoundUntil) return;   // the site is playing the reference note: do not tune to it
    TU.an.getFloatTimeDomainData(buf);
    const p = tunerPitch(buf, sr);
    TU.floor = TU.floor === undefined ? p.rms : Math.min(p.rms, TU.floor * 1.003 + 0.00001);
    const heard = p.f > 0 && p.rms > Math.max(0.002, TU.floor * 3) && p.clarity > 0.8;
    if (!heard) {
      TU.fs.length = 0;
      TU.quiet = (TU.quiet || 0) + 1;
      if (TU.read && TU.quiet > 12) { TU.read = null; TU.cents = null; tuPaint(); }   // the note died away
      return;
    }
    TU.quiet = 0;
    TU.lastAt = Date.now();
    // steady reading: the middle of the last few, then a little smoothing
    TU.fs.push(p.f); if (TU.fs.length > 5) TU.fs.shift();
    const med = TU.fs.slice().sort((a, b) => a - b)[Math.floor(TU.fs.length / 2)];
    const r = tunerRead(med, tuTuning(), TU.a4, TU.lock);
    if (!r) return;
    const jump = !TU.read || TU.read.string !== r.string || Math.abs(r.toTarget - (TU.cents || 0)) > 40;
    TU.cents = jump ? r.toTarget : 0.6 * TU.cents + 0.4 * r.toTarget;
    TU.read = Object.assign(r, { f: med });
    // in tune: within 4 cents for about a third of a second (a small wobble as the string rings does not start the count again)
    if (TU.chimeStr !== r.string) { TU.chimeStr = r.string; TU.chimed = false; TU.good = 0; }
    const ac2 = Math.abs(TU.cents);
    if (ac2 <= 4) TU.good++;
    else if (ac2 <= 9) TU.good = Math.max(0, TU.good - 2);
    else { TU.good = 0; TU.chimed = false; }
    if (ac2 <= 4) {
      if (TU.good >= 6 && !TU.chimed) {
        TU.chimed = true;
        TU.done[r.string] = true; renderTunerStrings();
        const allDone = tuTuning().notes.every((_, i) => TU.done[i]);
        tuChime(allDone);
        // a burst of light on the string that is now in tune
        try { const b = document.querySelector('[data-tus="' + r.string + '"]'); if (b && b.getBoundingClientRect) { const q = b.getBoundingClientRect(); fxBurst(q.left + q.width / 2, q.top + q.height / 2, { n: allDone ? 26 : 12 }); b.classList.remove('tujust'); void b.offsetWidth; b.classList.add('tujust'); } } catch (e) {}
        if (allDone) { tuSay('All six strings are in tune. Time to play!'); flash('Guitar in tune'); }
        else tuSay('String ' + (6 - r.string) + ' (' + noteName(tuTuning().notes[r.string]).replace(/-?\d+$/, '') + ') is in tune. Next string!');
      }
    }
    tuPaint();
  }
  // the gauge: -50 to +50 cents, green in the middle
  function tuGauge() {
    const cx = 150, cy = 150, R = 120;
    const pt = (deg, r) => { const a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    const arc = (d0, d1, r) => { const [x0, y0] = pt(d0, r), [x1, y1] = pt(d1, r); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
    let g = `<path d="${arc(-60, 60, R)}" style="fill:none;stroke:var(--line);stroke-width:14;stroke-linecap:round"/>`;
    g += `<path d="${arc(-6, 6, R)}" style="fill:none;stroke:var(--live);stroke-width:14"/>`;
    for (let c = -50; c <= 50; c += 10) {
      const [x0, y0] = pt(c * 1.2, R - 16), [x1, y1] = pt(c * 1.2, R - (c % 50 === 0 || c === 0 ? 34 : 26));
      g += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" style="stroke:var(--muted);stroke-width:${c === 0 ? 3 : 1.5}"/>`;
    }
    const [lx, ly] = pt(-60, R + 20), [rx, ry] = pt(60, R + 20);
    g += `<text x="${lx}" y="${ly + 4}" text-anchor="middle" style="fill:var(--muted);font:600 12px sans-serif">♭</text><text x="${rx}" y="${ry + 4}" text-anchor="middle" style="fill:var(--muted);font:600 12px sans-serif">♯</text>`;
    g += `<g id="tuNeedle" style="transform-origin:${cx}px ${cy}px;transition:transform 0.12s ease-out"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R + 6}" style="stroke:var(--fg);stroke-width:3.5;stroke-linecap:round"/></g>`;
    g += `<circle cx="${cx}" cy="${cy}" r="8" style="fill:var(--fg)"/>`;
    return `<svg id="tuGauge" viewBox="0 10 300 150" role="img" aria-label="Tuning needle">${g}</svg>`;
  }
  function tuPaint() {
    const nd = $('tuNeedle'), big = $('tuNote'), sub = $('tuSub'), body = $('tuBody');
    if (!nd || !big) return;
    const r = TU.read, c = TU.cents;
    const shown = c === null || !r ? 0 : Math.max(-50, Math.min(50, c));
    nd.style.transform = `rotate(${(shown * 1.2).toFixed(1)}deg)`;
    const ok = r && Math.abs(c) <= 4;
    if (body && body.classList) { body.classList.toggle('intune', !!ok); body.classList.toggle('heard', !!r); }
    if (!r) { big.textContent = TU.live ? '…' : '–'; sub.textContent = TU.live ? 'Play one string' : 'Press Start tuner'; return; }
    const t = noteName(r.target);
    big.textContent = t.replace(/-?\d+$/, '');
    const off = Math.round(c);
    const way = off < 0 ? 'too low: tighten (tune up)' : 'too high: loosen (tune down)';
    sub.textContent = ok ? 'In tune ✓ ' + r.f.toFixed(1) + ' Hz'
      : Math.abs(off) > 50 ? 'Heard ' + noteName(r.near) + ', ' + Math.abs(Math.round(off / 100 * 10) / 10) + ' frets ' + (off < 0 ? 'low: tighten a lot' : 'high: loosen a lot')
      : Math.abs(off) + ' cents ' + way + ' · ' + r.f.toFixed(1) + ' Hz';
    qsa(document, '[data-tus]').forEach((b) => b.classList.toggle('on', +b.getAttribute('data-tus') === r.string));
  }
  function renderTunerStrings() {
    const box = $('tuStrings');
    if (!box) return;
    const tn = tuTuning();
    box.innerHTML = `<button type="button" class="tus auto" data-tulock="-1" aria-pressed="${TU.lock < 0}">Auto</button>`
      + tn.notes.map((m, i) => `<button type="button" class="tus${TU.read && TU.read.string === i ? ' on' : ''}${TU.done[i] ? ' done' : ''}" data-tus="${i}" aria-pressed="${TU.lock === i}" title="String ${6 - i}: ${noteName(m)}"><b>${esc(noteName(m).replace(/-?\d+$/, ''))}</b><small>${6 - i}${TU.done[i] ? ' ✓' : ''}</small></button>`).join('');
  }
  function renderTuner() {
    const btn = $('tuLive');
    if (!btn) return;
    btn.innerHTML = (TU.live ? ICON.stopf : ICON.mic) + (TU.live ? ' Stop tuner' : ' Start tuner');
    btn.setAttribute('aria-pressed', String(TU.live));
    const sel = $('tuTuning');
    if (sel && !(sel.options && sel.options.length)) sel.innerHTML = options(TUNINGS.map((x) => [x.id, x.name]), TU.tuning);
    if (sel) sel.value = TU.tuning;
    const a4 = $('tuA4');
    if (a4 && !(a4.options && a4.options.length)) a4.innerHTML = options([432, 435, 438, 439, 440, 441, 442, 443, 444, 446].map((v) => [v, 'A = ' + v + ' Hz' + (v === 440 ? ' (standard)' : '')]), TU.a4);
    if (a4) a4.value = String(TU.a4);
    const dg = $('tuDing');
    if (dg) dg.checked = TU.ding;
    const g = $('tuGaugeBox');
    if (g && !g.firstChild) g.innerHTML = tuGauge();
    renderTunerStrings();
    tuPaint();
  }
  // a short bright 'ding' when a string reaches the note (high bell tones, far above any guitar string, so the tuner does not hear them)
  // a bright two-note bell, like the "correct answer" sound of a quiz: a ding, then a higher ding
  function tuBell(c, out, f, t0, vol, len) {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(vol * 0.35, t0 + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    g.connect(out);
    // a bell: the note, its octave, a twelfth and a slightly sharp upper partial for the shimmer
    [[1, 1], [2, 0.32], [3, 0.12], [4.17, 0.07]].forEach(([m, a]) => {
      const o = c.createOscillator(), og = c.createGain();
      o.type = 'sine'; o.frequency.value = f * m;
      og.gain.value = a;
      o.connect(og); og.connect(g);
      o.start(t0); o.stop(t0 + len + 0.05);
    });
  }
  function tuChime(all, force) {
    if (!TU.ding && !force) return;
    const c = audio();
    if (!c) return;
    const notes = all ? [[1318.5, 0], [1568, 0.11], [2093, 0.22], [2637, 0.36]] : [[1318.5, 0], [1760, 0.13]];   // E6 → A6; all six strings: E6 G6 C7 E7
    selfSoundUntil = Math.max(selfSoundUntil, Date.now() + (all ? 1400 : 900));   // the tuner does not tune to its own ding
    const out = busNode(c);
    const at = c.currentTime + (c.state === 'running' ? 0.01 : 0.06);
    notes.forEach(([f, d], k) => tuBell(c, out, f, at + d, all && k === notes.length - 1 ? 0.3 : 0.26, all && k === notes.length - 1 ? 1.3 : 0.8));
  }
  function tuClick(t) {
    if (t.closest('#tuLive')) { if (TU.live) tuStop('Stopped.'); else tuStart(); return true; }
    const lk = t.closest('[data-tulock]');
    if (lk) { TU.lock = -1; TU.read = null; TU.cents = null; renderTuner(); return true; }
    const s = t.closest('[data-tus]');
    if (s) { const i = +s.getAttribute('data-tus'); TU.lock = TU.lock === i ? -1 : i; TU.read = null; TU.cents = null; renderTuner(); return true; }
    if (t.closest('#tuHear')) {
      // the note to tune to (the string you chose, or the one you are tuning)
      const i = TU.lock >= 0 ? TU.lock : TU.read ? TU.read.string : 0;
      keepListening = true;
      try { pluck(tuTuning().notes[i], 0, 2.4); } finally { keepListening = false; }
      tuSay('That is ' + noteName(tuTuning().notes[i]) + (TU.a4 !== 440 ? ' (played at A = 440)' : '') + '. The tuner waits until it fades.');
      return true;
    }
    if (t.closest('#tuReset')) { TU.done = {}; renderTunerStrings(); return true; }
    if (t.closest('#tuDingTest')) { tuChime(false, true); setTimeout(() => tuChime(true, true), 1100); tuSay(TU.ding ? 'This is the ding for one string, then the one for all six. You hear it when a string stays in tune for a moment.' : 'This is the ding. Tick “Ding when a string is in tune” to hear it while tuning.'); return true; }
    return false;
  }

  /* ==================== Studio: Studio (a small melody DAW), lessons and example melodies ==================== */
  // Backings: your progression, or a familiar one in any key. Notes: a list of {step, len, midi} on an 8th or 16th grid.
  const IM_SCALES = [['Minor pentatonic', 'Scales'], ['Blues', 'Scales'], ['Major pentatonic', 'Scales'], ['Major (Ionian)', 'Scales'], ['Natural minor (Aeolian)', 'Scales'], ['Dorian', 'Modes'], ['Mixolydian', 'Modes'], ['Lydian', 'Modes'], ['Phrygian', 'Modes'], ['Harmonic minor', 'Scales'], ['Melodic minor', 'Scales'], ['Phrygian dominant', 'Dominant scales'], ['Bebop dominant', 'Dominant scales']];
  const imScaleEntry = (name) => { const p = IM_SCALES.find((x) => x[0] === name) || IM_SCALES[0]; return byName(p[1], p[0]) || ENTRIES[0]; };
  const IM = { reps: 1, key: 9, scale: 'Minor pentatonic', backing: 'blues', seventh: true, style: 'strum', grid: 2, len: 2, tool: 'draw', snap: true, chromatic: false, loop: true, limit: null, lesson: null, name: '', sel: -1, labels: 'note', map: {}, myBlock: [], mapBlock: 'all', mapDir: 'up', mapAll: false, mapLabels: 'note', mapView: 'close' };
  try { if (localStorage.getItem('fretboard-mapview') === 'whole') IM.mapView = 'whole'; } catch (e) {}
  /* ----- Studio tracks: a melody, a bass line, chords… each on its own tab, all playing together over the backing ----- */
  const IM_KINDS = {
    melody: { name: 'Melody', lo: 52, hi: 79, hint: 'a lead line, a riff or a sung line' },
    bass: { name: 'Bass', lo: 28, hi: 55, hint: 'the low part: roots, fifths and walks' },
    chords: { name: 'Chords', lo: 48, hi: 74, hint: 'notes stacked into chords or a second guitar' },
  };
  const IM_TRACK_MAX = 8;
  const IM_TRK_ICON = {
    melody: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.6" fill="currentColor"/><circle cx="16.5" cy="16" r="2.6" fill="currentColor"/></svg>',
    bass: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20c3-1 5-3 6-6m0 0 8-8m-8 8 2 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M15 4l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="7" cy="17" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    chords: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 3v18M15 3v18M4 9h16M4 15h16" stroke="currentColor" stroke-width="1.2" opacity="0.6"/><circle cx="9" cy="9" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="15" r="2" fill="currentColor"/></svg>',
  };
  const IM_SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a4.5 4.5 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const IM_MUTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  let imTid = 1;
  function imNewTrack(kind, name, notes) {
    const k = IM_KINDS[kind] ? kind : 'melody';
    return { id: imTid++, kind: k, name: String(name || IM_KINDS[k].name).slice(0, 24), notes: notes || [], mute: false, vol: 1, undo: [], redo: [] };
  }
  const imCleanNotes = (a) => (Array.isArray(a) ? a : []).filter((n) => n && Number.isInteger(n.step) && Number.isInteger(n.len) && Number.isInteger(n.midi)).map((n) => Object.assign({}, n));
  function imTracksFrom(list, notes) {
    const out = [];
    if (Array.isArray(list)) list.slice(0, IM_TRACK_MAX).forEach((t) => {
      if (!t || typeof t !== 'object') return;
      const tr = imNewTrack(t.kind, t.name, imCleanNotes(t.notes));
      tr.mute = !!t.mute;
      tr.vol = Number.isFinite(+t.vol) ? Math.max(0, Math.min(1.5, +t.vol)) : 1;
      out.push(tr);
    });
    if (!out.length) out.push(imNewTrack('melody', 'Melody', imCleanNotes(notes)));
    return out;
  }
  const imTracksOut = () => IM.tracks.map((t) => ({ name: t.name, kind: t.kind, mute: t.mute, vol: t.vol, notes: t.notes }));
  IM.tracks = [imNewTrack('melody', 'Melody')];
  IM.cur = 0;
  const imTrack = () => IM.tracks[Math.max(0, Math.min(IM.tracks.length - 1, IM.cur | 0))];
  // IM.notes, IM.undo and IM.redo always mean the track you are editing; IM.bpm is the song tempo
  Object.defineProperty(IM, 'notes', { configurable: true, enumerable: true, get: () => imTrack().notes, set: (v) => { imTrack().notes = Array.isArray(v) ? v : []; } });
  Object.defineProperty(IM, 'undo', { configurable: true, enumerable: true, get: () => imTrack().undo, set: (v) => { imTrack().undo = Array.isArray(v) ? v : []; } });
  Object.defineProperty(IM, 'redo', { configurable: true, enumerable: true, get: () => imTrack().redo, set: (v) => { imTrack().redo = Array.isArray(v) ? v : []; } });
  Object.defineProperty(IM, 'bpm', { configurable: true, enumerable: true, get: () => P.bpm, set: (v) => { const n = Math.max(40, Math.min(220, Math.round(+v || P.bpm))); if (n !== P.bpm) { P.bpm = n; saveProg(); tempoSoon(); } } });
  // the first melody track (made if there is none): lessons and examples write there
  function imMelodyTrack() {
    let i = IM.tracks.findIndex((t) => t.kind === 'melody');
    if (i < 0) { IM.tracks.unshift(imNewTrack('melody', 'Melody')); i = 0; }
    IM.cur = i;
  }
  const IMP = { on: false, out: null, timer: 0, raf: 0, start: 0, next: 0, loopDur: 0, lastNote: -1 };
  const IREC = { on: false, mc: null, stream: null, src: null, proc: null, sink: null, data: null, n: 0, sr: 48000, frames: [], hopAt: 0, timer: 0, raf: 0, mcAt: null, songMc: 0, from: 0, endStep: 0, take: [], out: null, count: 1, hear: 'click', replace: true, noise: null };
  try { const sv = JSON.parse(localStorage.getItem('fretboard-irec') || 'null'); if (sv) { IREC.count = [0, 1, 2].includes(sv.count) ? sv.count : 1; IREC.hear = ['click', 'backing', 'none'].includes(sv.hear) ? sv.hear : 'click'; IREC.replace = sv.replace !== false; } } catch (e) {}
  try {
    const sv = JSON.parse(localStorage.getItem('fretboard-improv') || 'null');
    if (sv && (Array.isArray(sv.notes) || Array.isArray(sv.tracks))) {
      // (the tempo is the song's, kept with the progression)
      Object.assign(IM, { key: sv.key | 0, scale: sv.scale || IM.scale, backing: sv.backing || IM.backing, seventh: sv.seventh !== false, style: sv.style || 'strum', grid: sv.grid === 4 ? 4 : 2, name: sv.name || '', reps: sv.reps || 1, map: sv.map && typeof sv.map === 'object' ? sv.map : {} });
      IM.tracks = imTracksFrom(sv.tracks, sv.notes);
      if (Array.isArray(sv.aiChords)) { IM.aiChords = sv.aiChords.filter((c) => c && c.name && Array.isArray(c.tones)).slice(0, 16); IM.aiMode = sv.aiMode === 'minor' ? 'minor' : 'major'; }
      if (IM.backing === 'ai' && !(IM.aiChords && IM.aiChords.length)) IM.backing = 'blues';
      IM.cur = Math.max(0, Math.min(IM.tracks.length - 1, sv.cur | 0));
    }
  } catch (e) {}
  const IM_FRESH = (() => { try { return !localStorage.getItem('fretboard-improv'); } catch (e) { return false; } })();
  const imSave = () => { try { localStorage.setItem('fretboard-improv', JSON.stringify({ key: IM.key, scale: IM.scale, backing: IM.backing, seventh: IM.seventh, style: IM.style, grid: IM.grid, bpm: IM.bpm, notes: IM.notes, name: IM.name, reps: IM.reps, map: IM.map || {}, tracks: imTracksOut(), cur: IM.cur, aiChords: IM.aiChords || null, aiMode: IM.aiMode || null })); } catch (e) {} };
  // note names spelled for the Studio's key (A major: C♯, not D♭; F major: B♭, not A♯)
  const IM_MINORISH = ['Minor pentatonic', 'Blues', 'Natural minor (Aeolian)', 'Dorian', 'Harmonic minor', 'Melodic minor', 'Phrygian'];
  const imNames = () => {
    const minor = IM.backing !== 'blues' && IM_MINORISH.includes(IM.scale);
    const flat = minor ? [0, 2, 3, 5, 7, 10].includes(IM.key) : [1, 3, 5, 6, 8, 10].includes(IM.key);
    return flat ? FLAT_NAMES : SHARP_NAMES;
  };
  const IM_KEYNAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const imNoteName = (m) => imNames()[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);

  // the 12-bar blues needs 7th chords; the other backings come from the common progressions, in the key you pick
  function imChords() {
    const times = (list) => { let out = []; for (let k = 0; k < Math.max(1, IM.reps || 1); k++) out = out.concat(list); return out; };
    if (IM.backing === 'mine') {
      return times(P.slots.map((s) => ({ name: s.name, tones: s.tones, beats: s.beats || 4, frets: s.frets, bass: s.bass, style: s.style || P.style })));
    }
    if (IM.backing === 'ai' && IM.aiChords && IM.aiChords.length) return times(IM.aiChords.map((c) => Object.assign({}, c)));
    const d = COMMON_PROGS.find((x) => x.id === IM.backing) || COMMON_PROGS.find((x) => x.id === 'blues');
    const list = progChords(d, imNames()[IM.key], IM.seventh || d.id === 'blues');
    const out = list.map((c) => { let sh = null; try { sh = chordShapes(c.tones, 4).best; } catch (e) {} return { name: c.name, roman: c.roman, tones: c.tones, beats: 4, frets: sh ? sh.frets.slice() : null }; });
    return times(out);
  }
  function imBars() {
    const ch = imChords();
    let at = 0;
    return ch.map((c) => { const b = Object.assign({}, c, { start: at * IM.grid, steps: c.beats * IM.grid }); at += c.beats; return b; });
  }
  const imTotal = (bars) => bars.reduce((s, b) => s + b.steps, 0);
  const imChordAt = (bars, step) => bars.find((b) => step >= b.start && step < b.start + b.steps) || bars[bars.length - 1];
  function imScalePcs() {
    const e = imScaleEntry(IM.scale);
    return buildPattern(e, IM.key, S.flats).notes;
  }
  // the rows of the piano roll: every note of the scale over two octaves (plus any other note already used), high at the top
  function imRows() {
    const sp = imScalePcs();
    const pcs = new Set(sp.map((n) => n.pc));
    imBarScales().forEach((x) => x && x.forEach((pc) => pcs.add(pc)));
    const used = new Set(IM.notes.map((n) => n.midi));
    (IREC.take || []).forEach((n) => used.add(n.midi));
    const K = IM_KINDS[imTrack().kind] || IM_KINDS.melody;
    let lo = K.lo, hi = K.hi;
    IM.notes.forEach((n) => { lo = Math.min(lo, n.midi); hi = Math.max(hi, n.midi); });
    const rows = [];
    for (let m = hi; m >= lo; m--) {
      const pc = m % 12;
      const inScale = pcs.has(pc);
      if (IM.limit && !IM.limit.includes(pc) && !used.has(m)) continue;
      if (inScale || IM.chromatic || used.has(m)) {
        const n = sp.find((x) => x.pc === pc);
        rows.push({ midi: m, pc, inScale, label: n ? fmtLabel(n.label) : '' });
      }
    }
    return rows;
  }
  // the scale picked on the scale map for each bar (null where nothing was picked)
  function imBarScales(bars) {
    bars = bars || imBars();
    return bars.map((b, i) => { const c = IM.map && IM.map[i] && IM.map[i].n === b.name ? IM.map[i] : null; return c ? scalePcsOf(c.s, c.r) : null; });
  }
  /* ----- the roll, DAW style: pencil and pointer tools, drag to draw, move, resize, select, velocity lane ----- */
  const IM_CW = { 2: 26, 4: 18 }, IM_RH = 18, IM_LW = 64, IM_TOP = 24, IM_VEL = 46;
  let imUid = 1;
  const imId = (n) => { if (!n.id) n.id = imUid++; else imUid = Math.max(imUid, n.id + 1); return n.id; };
  const imCw = () => IM_CW[IM.grid] * (IM.zoom || 1);
  function renderImRoll() {
    const box = $('imRoll');
    if (!box) return;
    const bars = imBars();
    if (!bars.length) { box.innerHTML = '<p class="hint">Add chords to your progression first, or pick a backing above.</p>'; return; }
    IM.notes.forEach(imId);
    const rows = imRows();
    const total = imTotal(bars);
    const cw = imCw(), W = IM_LW + total * cw, RH = IM_TOP + rows.length * IM_RH, H = RH + IM_VEL + 6;
    let g = '';
    // ruler with the chords: tap it to set where Play starts
    bars.forEach((b, i) => {
      const x = IM_LW + b.start * cw;
      g += `<rect class="imbar${i % 2 ? ' alt' : ''}" x="${x}" y="0" width="${b.steps * cw}" height="${RH}"/>`;
      g += `<text class="imch" x="${x + 6}" y="16">${esc(b.name)}</text>`;
    });
    g += `<rect class="imruler" x="${IM_LW}" y="0" width="${total * cw}" height="${IM_TOP}"/>`;
    rows.forEach((r, ri) => {
      const y = IM_TOP + ri * IM_RH;
      g += `<rect class="imrow${r.inScale ? '' : ' out'}${r.pc === IM.key ? ' tonic' : ''}" x="${IM_LW}" y="${y}" width="${total * cw}" height="${IM_RH}"/>`;
      bars.forEach((b) => {
        const k = b.tones.findIndex((t) => t.pc === r.pc);
        if (k >= 0) g += `<rect class="imtone${k === 0 ? ' root' : ''}" x="${IM_LW + b.start * cw}" y="${y + 1}" width="${b.steps * cw}" height="${IM_RH - 2}"/>`;
      });
      g += `<rect class="imkey" data-imkey="${r.midi}" x="0" y="${y}" width="${IM_LW}" height="${IM_RH}"/><text class="imlab${r.inScale ? '' : ' out'}" x="6" y="${y + 13}">${esc(imNoteName(r.midi))}</text><text class="imdeg" x="${IM_LW - 6}" y="${y + 13}" text-anchor="end">${esc(r.label)}</text>`;
    });
    // bars with their own scale (from the scale map): dim the rows that are not in it
    const bsc = imBarScales(bars);
    bars.forEach((b, i) => { if (!bsc[i]) return; rows.forEach((r, ri) => { if (!bsc[i].includes(r.pc)) g += `<rect class="imoff" x="${IM_LW + b.start * cw}" y="${IM_TOP + ri * IM_RH}" width="${b.steps * cw}" height="${IM_RH}"/>`; }); });
    for (let s = 0; s <= total; s++) {
      const x = IM_LW + s * cw;
      const bar = bars.some((b) => b.start === s) || s === total;
      g += `<line class="imgl${bar ? ' bar' : s % IM.grid === 0 ? ' beat' : ''}" x1="${x}" y1="${bar ? 0 : IM_TOP}" x2="${x}" y2="${RH}"/>`;
    }
    // velocity lane
    g += `<rect class="imvlane" x="${IM_LW}" y="${RH + 4}" width="${total * cw}" height="${IM_VEL}"/><text class="imdeg" x="${IM_LW - 6}" y="${RH + 28}" text-anchor="end">Velocity</text>`;
    const rowOf = new Map(rows.map((r, i) => [r.midi, i]));
    const sel = IM.selIds || new Set();
    g += imGhosts(rowOf, cw);
    IM.notes.forEach((n, i) => {
      const ri = rowOf.get(n.midi);
      if (ri === undefined) return;
      const b = imChordAt(bars, n.step);
      const tone = b && b.tones.some((t) => t.pc === n.midi % 12);
      const v = n.v || 0.8;
      const x = IM_LW + n.step * cw, w = Math.max(6, n.len * cw - 2);
      g += `<g class="imnote${tone ? ' tone' : ''}${sel.has(n.id) ? ' sel' : ''}" data-imn="${i}" data-id="${n.id}"><rect x="${x + 1}" y="${IM_TOP + ri * IM_RH + 2}" width="${w}" height="${IM_RH - 4}" rx="4" style="opacity:${(0.45 + 0.55 * v).toFixed(2)}"/><rect class="imedge" x="${x + w - 5}" y="${IM_TOP + ri * IM_RH + 2}" width="6" height="${IM_RH - 4}"/></g>`;
      const vh = Math.round((IM_VEL - 6) * v);
      g += `<line class="imvel${sel.has(n.id) ? ' sel' : ''}" x1="${x + 3}" y1="${RH + 4 + IM_VEL - 2}" x2="${x + 3}" y2="${RH + 4 + IM_VEL - 2 - vh}"/><circle class="imvel${sel.has(n.id) ? ' sel' : ''}" cx="${x + 3}" cy="${RH + 4 + IM_VEL - 2 - vh}" r="3.5"/>`;
    });
    (IREC.take || []).forEach((n) => { const ri = rowOf.get(n.midi); if (ri === undefined) return; g += `<rect class="imtake" x="${IM_LW + n.step * cw + 1}" y="${IM_TOP + ri * IM_RH + 2}" width="${Math.max(6, n.len * cw - 2)}" height="${IM_RH - 4}" rx="4"/>`; });
    const cx = IM_LW + (IM.cursor || 0) * cw;
    g += `<path class="imcursor" d="M${cx - 6} 0 L${cx + 6} 0 L${cx} 9 Z"/><line class="imcursorl" x1="${cx}" y1="0" x2="${cx}" y2="${RH}"/>`;
    g += `<rect class="immarq" id="imMarq" x="0" y="0" width="0" height="0" style="display:none"/>`;
    g += `<line class="imhead" id="imHead" x1="${IM_LW}" y1="0" x2="${IM_LW}" y2="${RH}" style="display:none"/>`;
    box.innerHTML = `<svg id="imSvg" class="tool-${IM.tool === 'draw' ? 'pencil' : IM.tool} k-${imTrack().kind}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="application" aria-label="Piano roll: ${rows.length} notes high by ${total} steps. Pencil draws, pointer selects; drag notes to move, drag their right edge to resize.">${g}</svg>`;
    IM.view = { rows: rows.map((r) => r.midi), total, cw, RH };
    if (!IMP.on && !IREC.on) imFormsMark();
    // the scale map follows the bar the cursor is in
    const cb = bars.findIndex((b) => (IM.cursor || 0) >= b.start && (IM.cursor || 0) < b.start + b.steps);
    if (cb !== IM.mapI && $('mapBars')) { try { renderMap(); } catch (e) {} }
  }
  function imPush() { IM.undo.push(JSON.stringify(IM.notes)); if (IM.undo.length > 60) IM.undo.shift(); IM.redo = []; }
  function imHit(e) {
    const svg = $('imSvg');
    if (!svg || !svg.getBoundingClientRect || !IM.view) return null;
    const r = svg.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const { rows, cw, RH, total } = IM.view;
    const fstep = (x - IM_LW) / cw;
    return { x, y, fstep, step: Math.max(0, Math.min(total - 1, Math.floor(fstep))), ri: Math.floor((y - IM_TOP) / IM_RH), inRows: y >= IM_TOP && y < RH && x >= IM_LW, ruler: y < IM_TOP && x >= IM_LW, vel: y > RH + 2 && x >= IM_LW, keys: x < IM_LW && y >= IM_TOP && y < RH, rows, total };
  }
  /* pointer editing */
  let IMD = null;   // the drag in progress
  const imSelected = () => IM.notes.filter((n) => IM.selIds && IM.selIds.has(n.id));
  function imPointerDown(e) {
    const t = e.target;
    if (!t || !t.closest || !t.closest('#imSvg') || e.button > 0) return;
    const h = imHit(e);
    if (!h) return;
    e.preventDefault();
    try { $('imRoll').setPointerCapture(e.pointerId); } catch (err) {}
    IM.selIds = IM.selIds || new Set();
    if (h.keys) { const m = h.rows[h.ri]; if (m !== undefined) imHear(m, 0, 0.7); return; }   // the note names are a keyboard
    if (h.ruler) { IM.cursor = Math.max(0, Math.min(h.total - 1, Math.round(h.fstep))); renderImRoll(); IMD = { mode: 'cursor' }; return; }
    if (h.vel) { IMD = { mode: 'vel', before: JSON.stringify(IM.notes) }; imVelAt(h); return; }
    const g = t.closest('[data-id]');
    const note = g ? IM.notes.find((n) => n.id === +g.getAttribute('data-id')) : null;
    const before = JSON.stringify(IM.notes);
    if (IM.tool === 'erase') { IMD = { mode: 'erase', before }; if (note) { IM.notes = IM.notes.filter((n) => n !== note); renderImRoll(); } return; }
    const mo = IM_MOTIFS.find((m) => m.id === IM.tool);
    if (mo && !note) {
      if (!h.inRows || h.rows[h.ri] === undefined) return;
      const placed = imPlaceMotif(mo, h.step, h.rows[h.ri]);
      IM.selIds = new Set(placed.map((n) => imId(n)));
      placed.forEach((n, k) => imHear(n.midi, k * 0.13, 0.4));
      imCommit();
      return;
    }
    if (note) {
      // click a note: select it (Shift adds); Alt/Option-drag copies; the right edge resizes
      if (e.shiftKey) { if (IM.selIds.has(note.id)) IM.selIds.delete(note.id); else IM.selIds.add(note.id); }
      else if (!IM.selIds.has(note.id)) IM.selIds = new Set([note.id]);
      if (e.altKey) {
        const copies = imSelected().map((n) => Object.assign({}, n, { id: 0 }));
        copies.forEach(imId);
        IM.notes = IM.notes.concat(copies);
        IM.selIds = new Set(copies.map((n) => n.id));
      }
      const edge = t.classList && t.classList.contains('imedge');
      IMD = { mode: edge ? 'resize' : 'move', x0: h.x, y0: h.y, ri0: h.ri, before, moved: false, orig: imSelected().map((n) => ({ n, step: n.step, len: n.len, midi: n.midi })), lastPitch: note.midi, dbl: note.id };
      if (!edge) imHear(note.midi, 0, 0.35);
      renderImRoll();
      return;
    }
    // empty space: the pointer tool (or Shift with the pencil) draws a selection box; the pencil draws a note
    if (IM.tool === 'select' || e.shiftKey) {
      if (!e.shiftKey) IM.selIds = new Set();
      IMD = { mode: 'marq', x0: h.x, y0: h.y, keep: new Set(IM.selIds) };
      renderImRoll();
      return;
    }
    if (!h.inRows || h.rows[h.ri] === undefined) return;
    const len = Math.min(IM.len, h.total - h.step);
    const n = { step: h.step, len, midi: h.rows[h.ri], v: IM.vel || 0.8 };
    imId(n);
    IM.notes.push(n);
    IM.selIds = new Set([n.id]);
    IM.cursor = h.step;
    imHear(n.midi, 0, 0.5);
    IMD = { mode: 'draw', n, start: h.step, before, x0: h.x };
    renderImRoll();
  }
  function imVelAt(h) {
    const { cw, RH } = IM.view;
    const v = Math.max(0.1, Math.min(1, (RH + 4 + IM_VEL - 2 - h.y) / (IM_VEL - 6)));
    // the selected notes under the pointer's step, or the note starting nearest it
    const at = IM.notes.filter((n) => Math.abs(IM_LW + n.step * cw + 3 - h.x) <= Math.max(6, cw / 2));
    const list = at.length ? at : [];
    list.forEach((n) => { n.v = +v.toFixed(2); });
    if (list.length) renderImRoll();
  }
  function imPointerMove(e) {
    if (!IMD) { imHover(e); return; }
    const h = imHit(e);
    if (!h) return;
    const { cw, rows, total } = IM.view;
    if (IMD.mode === 'cursor') { IM.cursor = Math.max(0, Math.min(total - 1, Math.round(h.fstep))); renderImRoll(); return; }
    if (IMD.mode === 'vel') { imVelAt(h); return; }
    if (IMD.mode === 'erase') { const t = document.elementFromPoint && document.elementFromPoint(e.clientX, e.clientY); const g = t && t.closest && t.closest('#imSvg [data-id]'); if (g) { IM.notes = IM.notes.filter((n) => n.id !== +g.getAttribute('data-id')); renderImRoll(); } return; }
    if (IMD.mode === 'draw') { IMD.n.len = Math.max(1, Math.min(total - IMD.start, Math.floor(h.fstep) - IMD.start + 1)); IMD.moved = true; renderImRoll(); return; }
    if (IMD.mode === 'marq') {
      const m = $('imMarq');
      const x = Math.min(IMD.x0, h.x), y = Math.min(IMD.y0, h.y), w = Math.abs(h.x - IMD.x0), hh = Math.abs(h.y - IMD.y0);
      if (m) { m.setAttribute('x', x); m.setAttribute('y', y); m.setAttribute('width', w); m.setAttribute('height', hh); m.style.display = ''; }
      const s0 = (x - IM_LW) / cw, s1 = (x + w - IM_LW) / cw, r0 = (y - IM_TOP) / IM_RH, r1 = (y + hh - IM_TOP) / IM_RH;
      const ids = new Set(IMD.keep);
      IM.notes.forEach((n) => { const ri = rows.indexOf(n.midi); if (n.step < s1 && n.step + n.len > s0 && ri + 1 > r0 && ri < r1) ids.add(n.id); });
      IM.selIds = ids;
      qsa(document, '#imSvg [data-id]').forEach((el) => el.classList.toggle('sel', ids.has(+el.getAttribute('data-id'))));
      return;
    }
    const dStep = Math.round((h.x - IMD.x0) / cw);
    if (IMD.mode === 'resize') {
      IMD.orig.forEach((o) => { o.n.len = Math.max(1, Math.min(total - o.step, o.len + dStep)); });
      IMD.moved = IMD.moved || dStep !== 0;
      renderImRoll();
      return;
    }
    if (IMD.mode === 'move') {
      const dRow = Math.round((h.y - IMD.y0) / IM_RH);
      const minStep = Math.min(...IMD.orig.map((o) => o.step)), maxEnd = Math.max(...IMD.orig.map((o) => o.step + o.len));
      const ds = Math.max(-minStep, Math.min(total - maxEnd, dStep));
      IMD.orig.forEach((o) => {
        o.n.step = o.step + ds;
        const ri = rows.indexOf(o.midi);
        o.n.midi = ri < 0 ? o.midi : rows[Math.max(0, Math.min(rows.length - 1, ri + dRow))];
      });
      if (ds || dRow) IMD.moved = true;
      const lead = IMD.orig[0] && IMD.orig[0].n.midi;
      if (lead !== IMD.lastPitch) { IMD.lastPitch = lead; imHear(lead, 0, 0.3); }
      renderImRoll();
    }
  }
  function imHover(e) {
    const svg = $('imSvg');
    if (!svg || !e.target || !e.target.closest || !e.target.closest('#imSvg')) return;
    const edge = e.target.classList && e.target.classList.contains('imedge');
    const onNote = e.target.closest('[data-id]');
    svg.style.cursor = edge ? 'ew-resize' : onNote ? (IM.tool === 'erase' ? 'not-allowed' : 'grab') : '';
  }
  function imPointerUp(e) {
    if (!IMD) return;
    const d = IMD;
    IMD = null;
    const m = $('imMarq'); if (m) m.style.display = 'none';
    if (d.mode === 'marq' || d.mode === 'cursor') { renderImprov(); return; }
    if (d.before !== undefined && d.before !== JSON.stringify(IM.notes)) { IM.undo.push(d.before); if (IM.undo.length > 60) IM.undo.shift(); IM.redo = []; }
    // a quick second click on the same note (without moving it) deletes it, as in most DAWs
    if (d.mode === 'move' && !d.moved) {
      const now = Date.now();
      if (IM.lastClick && IM.lastClick.id === d.dbl && now - IM.lastClick.t < 380) { IM.notes = IM.notes.filter((n) => n.id !== d.dbl); IM.selIds.delete(d.dbl); IM.lastClick = null; if (d.before !== JSON.stringify(IM.notes)) IM.undo.push(d.before); }
      else IM.lastClick = { id: d.dbl, t: now };
    }
    IM.notes.sort((a, b) => a.step - b.step || b.midi - a.midi);
    imCommit();
  }
  function imCommit() { IM.notes.sort((a, b) => a.step - b.step || b.midi - a.midi); imSave(); renderImprov(); }
  document.addEventListener('pointerdown', imPointerDown);
  document.addEventListener('pointermove', imPointerMove);
  document.addEventListener('pointerup', imPointerUp);
  document.addEventListener('pointercancel', () => { IMD = null; });
  /* keyboard, like a DAW: Delete, arrows, Ctrl/Cmd+C/V/D/A/Z, Space, B for the pencil */
  function imKey(e) {
    if (TAB !== 'improv' && LAYOUT === 'tabs') return false;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return false;
    const mod = e.ctrlKey || e.metaKey;
    const sel = imSelected();
    const k = e.key;
    const bars = imBars(), total = imTotal(bars);
    const done = () => { e.preventDefault(); imCommit(); return true; };
    if (k === ' ' && LAYOUT === 'tabs') { e.preventDefault(); imPlay(); return true; }
    // single keys only while the Studio is on screen (Studio tab, or scrolled to it in the one-page layout), never with a button focused
    const inStudio = LAYOUT === 'tabs' || (() => { const p = $('imPanel'); if (!p || !p.getBoundingClientRect) return false; const r = p.getBoundingClientRect(); return r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.3; })();
    if (!mod && !e.altKey && inStudio && !(tag === 'BUTTON' && (k === ' ' || k === 'Enter'))) {
      if (k === '?') { e.preventDefault(); const b = $('imKeysBtn'); if (b) showInfo('imkeys', b); return true; }
      if (k === 'r' || k === 'R') { e.preventDefault(); irStart(); return true; }
      if (k === 'Home') { e.preventDefault(); IM.cursor = 0; renderImRoll(); return true; }
      if (k === 'l' || k === 'L') { e.preventDefault(); IM.loop = !IM.loop; const c = $('imLoop'); if (c) c.checked = IM.loop; flash(IM.loop ? 'Loop on' : 'Loop off'); return true; }
      if (k === 'e' || k === 'E') { e.preventDefault(); IM.tool = IM.tool === 'erase' ? 'draw' : 'erase'; renderImprov(); return true; }
      if (['1', '2', '3', '4'].includes(k)) { e.preventDefault(); IM.len = [1, 2, 4, 8][+k - 1]; imSave(); renderImprov(); return true; }
      if (k === '+' || k === '=' || k === '-' || k === '_') { e.preventDefault(); IM.zoom = Math.max(0.5, Math.min(2.5, (IM.zoom || 1) * (k === '+' || k === '=' ? 1.25 : 0.8))); renderImRoll(); return true; }
    }
    if (mod && (k === 'z' || k === 'Z')) {
      e.preventDefault();
      IM.redo = IM.redo || [];
      if (e.shiftKey) { if (IM.redo.length) { IM.undo.push(JSON.stringify(IM.notes)); IM.notes = JSON.parse(IM.redo.pop()); } }
      else if (IM.undo.length) { IM.redo.push(JSON.stringify(IM.notes)); IM.notes = JSON.parse(IM.undo.pop()); }
      return done();
    }
    if (mod && (k === 'y' || k === 'Y')) { e.preventDefault(); if (IM.redo && IM.redo.length) { IM.undo.push(JSON.stringify(IM.notes)); IM.notes = JSON.parse(IM.redo.pop()); } return done(); }
    if (mod && (k === 'a' || k === 'A')) { IM.notes.forEach(imId); IM.selIds = new Set(IM.notes.map((n) => n.id)); return done(); }
    if (mod && (k === 'c' || k === 'C') && sel.length) { const s0 = Math.min(...sel.map((n) => n.step)); IM.clip = sel.map((n) => ({ step: n.step - s0, len: n.len, midi: n.midi, v: n.v })); flash('Copied ' + sel.length + (sel.length === 1 ? ' note' : ' notes')); e.preventDefault(); return true; }
    if (mod && (k === 'x' || k === 'X') && sel.length) { const s0 = Math.min(...sel.map((n) => n.step)); IM.clip = sel.map((n) => ({ step: n.step - s0, len: n.len, midi: n.midi, v: n.v })); imPush(); IM.notes = IM.notes.filter((n) => !IM.selIds.has(n.id)); IM.selIds = new Set(); return done(); }
    if (mod && (k === 'v' || k === 'V') && IM.clip && IM.clip.length) {
      imPush();
      const at = IM.cursor || 0;
      const add = IM.clip.map((c) => ({ step: at + c.step, len: c.len, midi: c.midi, v: c.v })).filter((n) => n.step < total).map((n) => Object.assign(n, { len: Math.min(n.len, total - n.step) }));
      add.forEach(imId);
      IM.notes = IM.notes.concat(add);
      IM.selIds = new Set(add.map((n) => n.id));
      IM.cursor = Math.min(total - 1, at + Math.max(...IM.clip.map((c) => c.step + c.len)));
      return done();
    }
    if (mod && (k === 'd' || k === 'D') && sel.length) {
      imPush();
      const s0 = Math.min(...sel.map((n) => n.step)), s1 = Math.max(...sel.map((n) => n.step + n.len));
      const add = sel.map((n) => ({ step: n.step + (s1 - s0), len: n.len, midi: n.midi, v: n.v })).filter((n) => n.step + n.len <= total);
      add.forEach(imId);
      IM.notes = IM.notes.concat(add);
      IM.selIds = new Set(add.map((n) => n.id));
      return done();
    }
    if ((k === 'Delete' || k === 'Backspace') && sel.length) { imPush(); IM.notes = IM.notes.filter((n) => !IM.selIds.has(n.id)); IM.selIds = new Set(); return done(); }
    if (k === 'Escape' && sel.length) { IM.selIds = new Set(); return done(); }
    if ((k === 'b' || k === 'B') && !mod) { IM.tool = IM.tool === 'draw' ? 'select' : 'draw'; renderImprov(); e.preventDefault(); return true; }
    if (sel.length && (k === 'ArrowLeft' || k === 'ArrowRight')) {
      const d = (k === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? IM.grid * 4 : 1);
      const min = Math.min(...sel.map((n) => n.step)), max = Math.max(...sel.map((n) => n.step + n.len));
      if (min + d < 0 || max + d > total) { e.preventDefault(); return true; }
      imPush(); sel.forEach((n) => { n.step += d; }); return done();
    }
    if (sel.length && (k === 'ArrowUp' || k === 'ArrowDown')) {
      imPush();
      const rows = imRows().map((r) => r.midi);
      sel.forEach((n) => {
        if (e.shiftKey) n.midi += k === 'ArrowUp' ? 12 : -12;
        else { const ri = rows.indexOf(n.midi); n.midi = ri < 0 ? n.midi + (k === 'ArrowUp' ? 1 : -1) : rows[Math.max(0, Math.min(rows.length - 1, ri + (k === 'ArrowUp' ? -1 : 1)))]; }
      });
      if (sel.length === 1) imHear(sel[0].midi, 0, 0.35);
      return done();
    }
    return false;
  }
  document.addEventListener('keydown', (e) => { try { imKey(e); } catch (err) {} });
  document.addEventListener('keydown', (e) => { try { if (earKey(e)) e.preventDefault(); } catch (err) {} });
  /* ----- motifs: little parts of a scale to drop in and combine ----- */
  // s: steps along the scale from where you click; c: semitones from the next note (an approach note); d: length in grid steps (8ths)
  const IM_MOTIFS = [
    { id: 'up3', name: 'Three up', hint: 'Three notes up the scale, the last one held.', notes: [{ s: 0, d: 1 }, { s: 1, d: 1 }, { s: 2, d: 2 }] },
    { id: 'down4', name: 'Run down', hint: 'Four notes down the scale in even 8ths.', notes: [{ s: 0, d: 1 }, { s: -1, d: 1 }, { s: -2, d: 1 }, { s: -3, d: 1 }] },
    { id: 'turn', name: 'Turn', hint: 'Above and below a note, then back to it.', notes: [{ s: 0, d: 1 }, { s: 1, d: 1 }, { s: 0, d: 1 }, { s: -1, d: 1 }, { s: 0, d: 2 }] },
    { id: 'skip', name: 'Skip up', hint: 'Up a third, down a step, up a third: a classic sequence.', notes: [{ s: 0, d: 1 }, { s: 2, d: 1 }, { s: 1, d: 1 }, { s: 3, d: 1 }] },
    { id: 'call', name: 'Question', hint: 'Rises and stops on a high note: it asks for an answer.', notes: [{ s: 0, d: 1 }, { s: 1, d: 1 }, { s: 2, d: 1 }, { s: 4, d: 3 }] },
    { id: 'answer', name: 'Answer', hint: 'Falls back home: the reply to a question.', notes: [{ s: 0, d: 1 }, { s: -2, d: 1 }, { s: -3, d: 1 }, { s: -4, d: 3 }] },
    { id: 'rhythm', name: 'One-note groove', hint: 'One note, a catchy rhythm: rhythm is half of a melody.', notes: [{ s: 0, d: 1 }, { s: 0, d: 2 }, { s: 0, d: 1 }, { s: 0, d: 2 }] },
    { id: 'arp', name: 'Chord arpeggio', hint: 'The notes of the chord sounding there, going up.', chord: true, notes: [{ k: 0, d: 1 }, { k: 1, d: 1 }, { k: 2, d: 1 }, { k: 3, d: 1 }] },
    { id: 'approach', name: 'Approach note', hint: 'A half step below a chord tone, sliding into it.', approach: true, notes: [{ c: -1, d: 1 }, { c: 0, d: 3 }] },
    { id: 'long', name: 'Long note', hint: 'Hold one note for a whole bar. Let it sing (bend or vibrato on guitar).', notes: [{ s: 0, d: 8 }] },
    { id: 'box', name: 'Five-note run', hint: 'Up five scale notes and back: a whole position in a breath.', notes: [{ s: 0, d: 1 }, { s: 1, d: 1 }, { s: 2, d: 1 }, { s: 3, d: 1 }, { s: 4, d: 1 }, { s: 3, d: 1 }, { s: 2, d: 2 }] },
  ];
  function imScaleMidis() {
    const pcs = imScalePcs().map((n) => n.pc);
    const out = [];
    for (let m = 40; m <= 88; m++) if (pcs.includes(m % 12)) out.push(m);
    return out;
  }
  function imPlaceMotif(mo, step, midi) {
    const bars = imBars();
    const total = imTotal(bars);
    const sc = imScaleMidis();
    const near = (m) => sc.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a), sc[0]);
    let base = sc.indexOf(near(midi));
    let t = step;
    const placed = [];
    const scale = IM.grid / 2;   // motifs are written in 8ths; on a 16th grid each note takes twice the steps
    mo.notes.forEach((n, i) => {
      if (t >= total) return;
      const b = imChordAt(bars, t);
      let m;
      if (mo.chord) {
        const tones = b.tones.map((x) => x.pc);
        let r = midi - 12; while (r % 12 !== tones[0]) r++;
        const up = []; let cur = r; tones.forEach((pc) => { while (cur % 12 !== pc) cur++; up.push(cur); });
        while (up[0] < midi - 2) up.forEach((x, j) => { up[j] = x + 12; });
        m = up[n.k % up.length] + (n.k >= up.length ? 12 : 0);
      } else if (mo.approach) {
        // the chord tone nearest the click, approached from a half step below
        const tones = b.tones.map((x) => x.pc);
        let tg = midi; for (let d = 0; d < 7; d++) { if (tones.includes((midi + d) % 12)) { tg = midi + d; break; } if (tones.includes((((midi - d) % 12) + 12) % 12)) { tg = midi - d; break; } }
        m = tg + n.c;
      } else {
        m = sc[Math.max(0, Math.min(sc.length - 1, base + n.s))];
      }
      const len = Math.max(1, Math.round(n.d * scale));
      placed.push({ step: t, len: Math.min(len, total - t), midi: m });
      t += len;
    });
    // land well: the last note snaps to the nearest chord tone of its chord (if that is on)
    if (IM.snap && placed.length && !mo.approach) {
      const last = placed[placed.length - 1];
      const b = imChordAt(bars, last.step);
      const tones = b.tones.map((x) => x.pc);
      if (!tones.includes(last.midi % 12)) {
        for (let d = 1; d < 7; d++) { if (tones.includes((last.midi + d) % 12) && sc.includes(last.midi + d)) { last.midi += d; break; } if (tones.includes((((last.midi - d) % 12) + 12) % 12) && sc.includes(last.midi - d)) { last.midi -= d; break; } }
      }
    }
    imPush();
    // a new idea replaces whatever was under it
    const s0 = placed.length ? placed[0].step : step, s1 = placed.length ? placed[placed.length - 1].step + placed[placed.length - 1].len : step;
    IM.notes = IM.notes.filter((n) => n.step + n.len <= s0 || n.step >= s1).concat(placed).sort((a, b) => a.step - b.step);
    return placed;
  }
  /* ----- a starter idea: question and answer over every two bars that are still empty ----- */
  function imSuggest() {
    const bars = imBars();
    if (!bars.length) return 0;
    const sc = imScaleMidis();
    let seed = IM.notes.length * 7 + bars.length * 13 + 5;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const calls = IM_MOTIFS.filter((m) => ['up3', 'call', 'skip', 'turn', 'rhythm', 'box'].includes(m.id));
    let made = 0;
    imPush();
    for (let i = 0; i + 1 < bars.length; i += 2) {
      const a = bars[i], b = bars[i + 1];
      if (IM.notes.some((n) => n.step >= a.start && n.step < b.start + b.steps)) continue;
      // question in the first bar, starting on a chord tone in the middle of the range
      const tones = a.tones.map((t) => t.pc);
      const start = sc.filter((m) => m >= 60 && m <= 69 && tones.includes(m % 12));
      const s0 = start[Math.floor(rnd() * start.length)] || 64;
      const mo = calls[Math.floor(rnd() * calls.length)];
      imPlaceMotif(mo, a.start, s0); IM.undo.pop();
      // answer in the second bar, ending on the chord's root or 3rd
      const ansId = rnd() < 0.5 ? 'answer' : 'down4';
      const ans = IM_MOTIFS.find((m) => m.id === ansId);
      const bt = b.tones.map((t) => t.pc);
      const hi = sc.filter((m) => m >= 62 && m <= 72 && bt.includes(m % 12));
      imPlaceMotif(ans, b.start + Math.round(rnd() * 2) * (IM.grid / 2) * 1, (hi[hi.length - 1] || 67)); IM.undo.pop();
      made++;
    }
    return made;
  }
  /* ----- the melody on the neck, and as tab ----- */
  function imPositions() {
    let hand = 5, prev = null;
    const up = imTrack().kind === 'bass' ? 12 : 0;
    return IM.notes.map((n) => {
      if (!up && Number.isInteger(n.s) && Number.isInteger(n.f) && OPEN[n.s] + n.f === n.midi) { if (n.f > 0) hand = hand * 0.5 + n.f * 0.5; prev = { s: n.s, f: n.f }; return prev; }
      let best = null, bs = Infinity;
      for (let s = 0; s < 6; s++) {
        const f = n.midi + up - OPEN[s];
        if (f < 0 || f > MAX_FRET) continue;
        const dist = f === 0 ? Math.max(0, hand - 3) * 0.8 + 0.4 : Math.abs(f - hand);
        const sc = dist + (prev ? Math.abs(s - prev.s) * 0.35 : 0);
        if (sc < bs) { bs = sc; best = { s, f }; }
      }
      if (best && best.f > 0) hand = hand * 0.7 + best.f * 0.3;
      prev = best;
      return best;
    });
  }
  function imTab() {
    const bars = imBars();
    if (!bars.length || !IM.notes.length) return '';
    const pos = imPositions();
    const total = imTotal(bars);
    const cols = new Array(total).fill(null).map(() => new Array(6).fill(''));
    IM.notes.forEach((n, i) => { const p = pos[i]; if (p && n.step < total) cols[n.step][p.s] = String(p.f); });
    const lines = [];
    for (let b0 = 0; b0 < bars.length; b0 += 4) {
      const group = bars.slice(b0, b0 + 4);
      lines.push(group.map((b) => b.name.padEnd(b.steps * 3 + 1)).join(''));
      for (let s = 5; s >= 0; s--) {
        let row = STR_NAMES[s] + (s === 5 ? ' ' : ' ') + '|';
        group.forEach((b) => { for (let k = b.start; k < b.start + b.steps; k++) { const v = cols[k][s]; row += (v ? v : '-').padEnd(3, '-'); } row += '|'; });
        lines.push(row);
      }
      lines.push('');
    }
    return lines.join('\n');
  }
  function renderImNeck(lit) {
    const svg = $('imNeck');
    if (!svg) return;
    const pos = imPositions();
    const names = imNames();
    const seen = new Map();
    pos.forEach((p, i) => { if (!p) return; const k = p.s + ':' + p.f; if (!seen.has(k)) seen.set(k, { s: p.s, f: p.f, midi: IM.notes[i].midi, first: i }); });
    const places = Array.from(seen.values());
    const sp = imScalePcs();
    const fr = places.map((p) => p.f);
    let rf = fr.length ? Math.max(0, Math.min.apply(null, fr) - 1) : 0, rt = fr.length ? Math.min(MAX_FRET, Math.max.apply(null, fr) + 1) : 12;
    if (rt - rf < 6) { rt = Math.min(MAX_FRET, rf + 6); rf = Math.max(0, rt - 6); }
    const dots = places.map((p) => { const pc = p.midi % 12; const n = sp.find((x) => x.pc === pc); return { s: p.s, f: p.f, note: { pc, name: IM.labels === 'interval' && n ? fmtLabel(n.label) : names[pc], label: n ? n.label : '' }, chordRoot: pc === IM.key }; });
    const x0 = rf <= 0 ? 0 : Math.max(0, fx(rf - 1) - 6), x1 = rt >= MAX_FRET ? VBW : fx(rt) + 8;
    svg.setAttribute('viewBox', x0.toFixed(1) + ' 0 ' + (x1 - x0).toFixed(1) + ' ' + VBH);
    svg.style.minWidth = Math.round((x1 - x0) * 0.6) + 'px';
    const keep = S.labels; S.labels = 'note';
    svg.innerHTML = boardSvg(dots, []);
    S.labels = keep;
    if (lit !== undefined && lit >= 0 && pos[lit]) qsa(svg, '.dot').forEach((el) => el.classList.toggle('lit', el.getAttribute('data-s') === String(pos[lit].s) && el.getAttribute('data-f') === String(pos[lit].f)));
  }
  /* ----- playing: the backing, the melody, and a playhead ----- */
  function imStop() {
    if (!IMP.on) return;
    IMP.on = false;
    clearInterval(IMP.timer);
    cancelAnimationFrame(IMP.raf);
    const c = ac;
    if (IMP.out && c) { const o = IMP.out; o.gain.setTargetAtTime(0.0001, c.currentTime, 0.03); setTimeout(() => { try { o.disconnect(); } catch (e) {} }, 400); }
    IMP.out = null;
    IMP.liveSig = null;
    try { mapLiveClear(); } catch (e) {}
    const hh = $('imHead'); if (hh) hh.style.display = 'none';
    renderImNeck();
    renderImTransport();
    imFormsMark();
    try { renderMap(); } catch (e) {}
  }
  function imPlay() {
    if (IREC.on) { irStop(true); return; }
    if (IMP.on) { imStop(); return; }
    if (PL.on) stopProg();
    const c = audio();
    if (!c) return;
    const bars = imBars();
    if (!bars.length) { say('Pick a backing first.'); return; }
    IMP.out = c.createGain(); IMP.out.gain.value = 1; IMP.out.connect(busNode(c));
    const bs = 60 / songEff();
    IMP.stepDur = bs / IM.grid;
    IMP.loopDur = imTotal(bars) * IMP.stepDur;
    const from = Math.max(0, Math.min(imTotal(bars) - 1, IM.cursor || 0));
    IMP.start = c.currentTime + 0.12 - from * IMP.stepDur;   // starts at the cursor (set it by clicking the chord ruler)
    IMP.next = IMP.start;
    IMP.on = true;
    IMP.lastNote = -1;
    IMP.lastBar = -2;
    IMP.liveSig = null;
    try { mapLiveClear(); } catch (e) {}
    const now0 = c.currentTime + 0.1;
    const schedule = () => {
      const t0 = IMP.next;
      const ok = (t) => t >= now0;
      if (IM.style !== 'off') {
        let beat = 0;
        bars.forEach((b) => {
          const slot = { name: b.name, tones: b.tones, beats: b.beats, frets: b.frets, bass: b.bass };
          const plan = slotPlan(slot, IM.style === 'mine' ? (b.style || P.style) : IM.style === 'hold' ? 'hold' : 'strum', bs, beat);
          plan.notes.forEach((n) => { const t = t0 + (b.start / IM.grid) * bs + n.t; if (ok(t)) pluckAt(n.midi, t, n.dur, { vol: n.vol * 0.5, sustain: true, dest: IMP.out, cut: n.cut }); });
          beat += b.beats;
        });
      }
      IM.tracks.forEach((tr) => {
        if (tr.mute) return;
        const g = tr.vol === undefined ? 1 : tr.vol;
        tr.notes.forEach((n) => { const t = t0 + n.step * IMP.stepDur; if (ok(t)) imVoice(tr.kind, n.midi, t, Math.max(0.25, n.len * IMP.stepDur + 0.15), (n.v || 0.8) * g, IMP.out); });
      });
      IMP.next = t0 + IMP.loopDur;
    };
    schedule();
    IMP.timer = setInterval(() => {
      if (!IMP.on || !ac) return;
      if (ac.currentTime > IMP.next - 0.4) { if (IM.loop) schedule(); else if (ac.currentTime > IMP.next) imStop(); }
    }, 60);
    const draw = () => {
      if (!IMP.on || !ac) return;
      const el = (ac.currentTime - IMP.start) % IMP.loopDur;
      const step = el / IMP.stepDur;
      const h = $('imHead');
      if (h && el >= 0) { const x = IM_LW + step * imCw(); h.setAttribute('x1', x); h.setAttribute('x2', x); h.style.display = ''; }
      const bi = bars.findIndex((b) => step >= b.start && step < b.start + b.steps);
      if (bi !== IMP.lastBar) { IMP.lastBar = bi; imFormsMark(bi); syncDock(); if (bi >= 0) { try { renderMap(); } catch (e) {} } }
      // every melody note sounding now, lit on the scale map
      const sounding = IM.notes.filter((n) => step >= n.step && step < n.step + n.len);
      const sig = sounding.map((n) => n.step + ':' + n.midi).join(',');
      if (sig !== IMP.liveSig) { IMP.liveSig = sig; try { mapLiveSet(sounding); } catch (e) {} }
      const k = IM.notes.findIndex((n) => step >= n.step && step < n.step + n.len);
      if (k !== IMP.lastNote && !IMD) { IMP.lastNote = k; renderImNeck(k); qsa(document, '#imSvg .imnote').forEach((r) => r.classList.toggle('on', +r.getAttribute('data-imn') === k)); }
      IMP.raf = requestAnimationFrame(draw);
    };
    IMP.raf = requestAnimationFrame(draw);
    renderImTransport();
  }
  /* ----- the chord shapes of the backing, small, bar by bar: the one playing lights up ----- */
  function renderImForms() {
    const box = $('imForms');
    if (!box) return;
    const bars = imBars();
    if (!bars.length) { box.innerHTML = ''; return; }
    box.innerHTML = bars.map((b, i) => {
      let sh = null;
      try { sh = shapeOf(b) || (b.tones ? chordShapes(b.tones, 4, b.bass).best : null); } catch (e) { sh = null; }
      return `<button type="button" class="imform" data-imform="${i}" aria-label="Bar ${i + 1}: ${esc(b.name)}${sh ? ', tab ' + esc(tabText(sh)) : ''}. Tap to hear it and start there." title="${sh ? esc(tabText(sh)) : ''}"><small>${i + 1}</small><b>${esc(b.name)}</b>${sh ? shapeSvg(sh, b.tones, b.name) : '<span class="nf">notes only</span>'}</button>`;
    }).join('');
    imFormsMark();
  }
  // which card is under the cursor, and which one is sounding now (during play or recording)
  function imFormsMark(now) {
    const box = $('imForms');
    if (!box || !box.querySelectorAll) return;
    const bars = imBars();
    const c = IM.cursor || 0;
    const cur = bars.findIndex((b) => c >= b.start && c < b.start + b.steps);
    qsa(box, '.imform').forEach((el) => {
      const i = +el.getAttribute('data-imform');
      el.classList.toggle('cur', i === cur && now === undefined);
      el.classList.toggle('sounding', now !== undefined && i === now);
    });
    if (now !== undefined && now >= 0) {
      const el = box.querySelector('[data-imform="' + now + '"]');
      if (el && el.offsetLeft !== undefined) {
        const l = el.offsetLeft - box.offsetLeft, w = el.offsetWidth;
        if (l < box.scrollLeft || l + w > box.scrollLeft + box.clientWidth) box.scrollLeft = Math.max(0, l - 8);
      }
    }
  }
  function renderImTransport() {
    try { syncDock(); } catch (e) {}
    const b = $('imPlay');
    if (b) { b.innerHTML = (IMP.on ? ICON.stopf + ' Stop' : ICON.playf + ' Play'); b.setAttribute('aria-pressed', String(IMP.on)); }
    const ap = document.querySelector && document.querySelector('[data-imai="play"]');
    if (ap) ap.innerHTML = IMP.on ? ICON.stopf + ' Stop' : ICON.playf + ' Play it';
  }
  /* ----- the track tabs above the roll ----- */
  function imVoice(kind, midi, when, dur, v, dest) {
    if (kind === 'bass') bassAt(midi, when, dur, 0.5 * v, dest);
    else if (kind === 'chords') pluckAt(midi, when, dur, { vol: 0.2 * v, sustain: true, dest });
    else pluckAt(midi, when, dur, { vol: 0.3 * v, dest });
  }
  // hear one note of the track you are editing, in its own sound
  function imHear(midi, delay, dur) {
    const c = audio();
    if (!c) return;
    imVoice(imTrack().kind, midi, c.currentTime + (delay || 0), dur || 0.5, (imTrack().vol || 1) * 1.1);
  }
  function renderImTracks() {
    const box = $('imTracks');
    if (!box) return;
    const tr = imTrack();
    const tabs = IM.tracks.map((t, i) => `<div class="imtrk k-${t.kind}${i === IM.cur ? ' cur' : ''}${t.mute ? ' muted' : ''}">`
      + `<button type="button" role="tab" class="imtrk-go" data-imtrk="${i}" aria-selected="${i === IM.cur}" title="Edit ${esc(t.name)}">${IM_TRK_ICON[t.kind]}<b>${esc(t.name)}</b><small>${t.notes.length}</small></button>`
      + `<button type="button" class="imtrk-mute" data-imtrkmute="${i}" aria-pressed="${t.mute}" aria-label="${t.mute ? 'Unmute' : 'Mute'} ${esc(t.name)}" title="${t.mute ? 'Muted: tap to hear it again' : 'Tap to mute this track'}">${t.mute ? IM_MUTE : IM_SPK}</button></div>`).join('');
    const add = IM.tracks.length < IM_TRACK_MAX
      ? `<div class="imtrk-add" role="group" aria-label="Add a track"><span>Add a track:</span>${Object.keys(IM_KINDS).map((k) => `<button type="button" class="tapbtn lssmall key" data-imtrkadd="${k}" title="A new ${IM_KINDS[k].name.toLowerCase()} track: ${esc(IM_KINDS[k].hint)}">+ ${IM_KINDS[k].name}</button>`).join('')}</div>`
      : `<div class="imtrk-add"><span>${IM_TRACK_MAX} tracks is the most.</span></div>`;
    const others = IM.tracks.filter((t, i) => i !== IM.cur && !t.mute && t.notes.length).length;
    box.innerHTML = `<div class="imtrk-top"><div class="imtrk-bar" role="tablist" aria-label="Studio tracks">${tabs}</div>${add}</div>`
      + `<div class="imtrk-opts k-${tr.kind}"><span class="imtrk-now">${IM_TRK_ICON[tr.kind]}Editing <b>${esc(tr.name)}</b> · ${esc(IM_KINDS[tr.kind].hint)}${others ? ' · faint notes are your other tracks' : ''}</span>`
      + `<label class="field imtrk-name"><span>Track name</span><input type="text" id="imTrkName" maxlength="24" value="${esc(tr.name).replace(/"/g, '&quot;')}" autocomplete="off"></label>`
      + `<label class="field imtrk-vol"><span>Volume</span><input type="range" id="imTrkVol" min="0" max="150" step="5" value="${Math.round((tr.vol === undefined ? 1 : tr.vol) * 100)}" aria-label="Volume of ${esc(tr.name)}"></label>`
      + (IM.tracks.length > 1 ? `<button type="button" class="tapbtn lssmall${IM.trkDel ? ' danger' : ''}" data-imtrkdel>${IM.trkDel ? 'Delete “' + esc(tr.name) + '”? Tap again' : 'Delete track'}</button>` : '')
      + `</div>`;
  }
  function imTrackClick(t) {
    const go = t.closest('[data-imtrk]');
    if (go) {
      const i = +go.getAttribute('data-imtrk');
      if (i !== IM.cur && IM.tracks[i]) { IM.cur = i; IM.selIds = new Set(); IM.lastClick = null; IM.trkDel = false; imSave(); renderImprov(); }
      return true;
    }
    const mu = t.closest('[data-imtrkmute]');
    if (mu) {
      const tr = IM.tracks[+mu.getAttribute('data-imtrkmute')];
      if (tr) { tr.mute = !tr.mute; imSave(); renderImTracks(); renderImRoll(); imRetime(); }
      return true;
    }
    const ad = t.closest('[data-imtrkadd]');
    if (ad) {
      if (IM.tracks.length >= IM_TRACK_MAX) return true;
      const kind = ad.getAttribute('data-imtrkadd');
      const same = IM.tracks.filter((x) => x.kind === kind).length;
      IM.tracks.push(imNewTrack(kind, IM_KINDS[kind].name + (same ? ' ' + (same + 1) : '')));
      IM.cur = IM.tracks.length - 1; IM.selIds = new Set(); IM.trkDel = false;
      imSave(); renderImprov(); imRetime();
      say('New ' + IM_KINDS[kind].name.toLowerCase() + ' track. Draw notes in it, or press ' + imSuggestLabel() + '. Your other tracks keep playing with it.');
      return true;
    }
    if (t.closest('[data-imtrkdel]')) {
      if (IM.tracks.length < 2) return true;
      if (!IM.trkDel) { IM.trkDel = true; renderImTracks(); return true; }
      const gone = IM.tracks.splice(IM.cur, 1)[0];
      IM.cur = Math.max(0, IM.cur - 1); IM.trkDel = false; IM.selIds = new Set();
      imSave(); renderImprov(); imRetime();
      say('Deleted the track “' + gone.name + '”.');
      return true;
    }
    return false;
  }
  const imSuggestLabel = () => ({ bass: 'Suggest a bass line', chords: 'Suggest chords' }[imTrack().kind] || 'Suggest a start');
  // a bass line (root, then the fifth) or block chords (two hits a bar) in every empty bar of the track
  function imSuggestPart(kind) {
    const bars = imBars();
    if (!bars.length) return 0;
    imPush();
    const add = [];
    let made = 0;
    bars.forEach((b) => {
      if (!b.tones || !b.tones.length) return;
      if (IM.notes.some((n) => n.step >= b.start && n.step < b.start + b.steps)) return;
      const root = b.tones[0].pc;
      const half = b.steps >= 2 * IM.grid ? Math.floor(b.steps / 2) : b.steps;
      if (kind === 'bass') {
        const low = Number.isInteger(b.bass) ? b.bass : root;
        const r = 36 + (((low - 36) % 12) + 12) % 12;              // C2 to B2
        const fpc = b.tones.some((t) => t.pc === (root + 7) % 12) ? (root + 7) % 12 : b.tones.some((t) => t.pc === (root + 6) % 12) ? (root + 6) % 12 : root;
        let f = r + 1; while (f % 12 !== fpc) f++;
        add.push({ step: b.start, len: half, midi: r, v: 0.9 });
        if (half < b.steps) add.push({ step: b.start + half, len: b.steps - half, midi: f, v: 0.75 });
      } else {
        const pcs = b.tones.slice(0, 4).map((t) => t.pc);
        const voice = pcs.map((pc) => { let m = 55; while (m % 12 !== pc) m++; return m; });
        for (let s = b.start; s < b.start + b.steps; s += half) voice.forEach((m) => add.push({ step: s, len: Math.min(half, b.start + b.steps - s), midi: m, v: s === b.start ? 0.75 : 0.6 }));
      }
      made++;
    });
    IM.notes = IM.notes.concat(add).sort((a, b) => a.step - b.step || b.midi - a.midi);
    if (!made) IM.undo.pop();
    return made;
  }
  // the other unmuted tracks, faint, behind the one you edit (where their notes fit on its rows)
  function imGhosts(rowOf, cw) {
    let g = '';
    IM.tracks.forEach((tr, ti) => {
      if (ti === IM.cur || tr.mute) return;
      tr.notes.forEach((n) => {
        const ri = rowOf.get(n.midi);
        if (ri === undefined) return;
        g += `<rect class="imghost k-${tr.kind}" x="${IM_LW + n.step * cw + 1}" y="${IM_TOP + ri * IM_RH + 4}" width="${Math.max(6, n.len * cw - 2)}" height="${IM_RH - 8}" rx="3"/>`;
      });
    });
    return g;
  }
  // if the music is playing, carry on from the same spot with the new tempo, mix or tracks
  function imRetime() {
    if (!IMP.on || IREC.on || !ac || !IMP.loopDur) return;
    const el = ((ac.currentTime - IMP.start) % IMP.loopDur + IMP.loopDur) % IMP.loopDur;
    const step = Math.floor(el / IMP.stepDur);
    const keep = IM.cursor;
    imStop();
    IM.cursor = step;
    imPlay();
    IM.cursor = keep;
  }
  /* ==================== The improviser: describe an idea in words, the Studio writes it as a new track and explains it ====================
     It runs in the page (no server, nothing sent anywhere): it reads the words you use for speed, mood, height, shape and style,
     then builds phrases from the scale and the chords of the backing the way the lessons teach: questions and answers,
     chord tones on the strong beats, motifs, space, approach notes. */
  const AI = { text: '', seed: 1, last: null, trackId: null, chords: 'backing', start: 'auto', end: 'auto', nBars: 4, hist: [], scaleNote: '' };
  /* ----- the improviser's own chords: a progression in the key, from the chord you pick to the chord you pick ----- */
  const AI_KEYS = {
    major: { chords: [['I', 0, '', 'maj7'], ['ii', 2, 'm', 'm7'], ['iii', 4, 'm', 'm7'], ['IV', 5, '', 'maj7'], ['V', 7, '', '7'], ['vi', 9, 'm', 'm7']],
      next: { I: ['IV', 'V', 'vi', 'ii', 'iii'], ii: ['V', 'IV'], iii: ['vi', 'IV'], IV: ['V', 'I', 'ii', 'vi'], V: ['I', 'vi', 'IV'], vi: ['IV', 'ii', 'V', 'iii'] },
      role: { I: 'home', ii: 'leads to V', iii: 'a soft step', IV: 'away from home, open', V: 'tension that wants home', vi: 'the sad relative' } },
    minor: { chords: [['i', 0, 'm', 'm7'], ['III', 3, '', 'maj7'], ['iv', 5, 'm', 'm7'], ['v', 7, 'm', 'm7'], ['V', 7, '', '7'], ['VI', 8, '', 'maj7'], ['VII', 10, '', '7']],
      next: { i: ['iv', 'VI', 'VII', 'v', 'III'], III: ['VI', 'iv', 'VII'], iv: ['V', 'i', 'VII', 'v'], v: ['i', 'VI', 'iv'], V: ['i', 'VI'], VI: ['III', 'VII', 'iv', 'V'], VII: ['III', 'i', 'VI'] },
      role: { i: 'home', III: 'the bright relative major', iv: 'darker, away from home', v: 'a soft pull', V: 'strong tension that wants home', VI: 'warm and wide', VII: 'the rock step down' } },
  };
  const aiMode = () => (IM_MINORISH.includes(IM.scale) ? 'minor' : 'major');
  function aiKeyDef(o) {
    const base = AI_KEYS[aiMode()];
    const K = { chords: base.chords.slice(), next: Object.assign({}, base.next), role: Object.assign({}, base.role) };
    if (aiMode() === 'major' && o && (o.style === 'rock' || o.style === 'blues')) {
      K.chords.push(['♭VII', 10, '', '7']); K.next['♭VII'] = ['IV', 'I']; K.next.I = ['♭VII'].concat(K.next.I); K.next.IV = K.next.IV.concat(['♭VII']); K.role['♭VII'] = 'borrowed from the minor key, the rock sound';
    }
    if (aiMode() === 'major' && o && o.mood < 0) {
      K.chords.push(['iv', 5, 'm', 'm7']); K.next.iv = ['I', 'V']; K.next.IV = ['iv'].concat(K.next.IV); K.role.iv = 'the borrowed minor iv, a bittersweet sigh';
    }
    return K;
  }
  let AI_K = null;
  function aiChordOf(roman, seventh) {
    const K = AI_K || AI_KEYS[aiMode()], c = K.chords.find((x) => x[0] === roman);
    if (!c) return null;
    const name = imNames()[(IM.key + c[1]) % 12] + (seventh ? c[3] : c[2]);
    let hit = null;
    try { hit = chordSearch(name.replace(/♯/g, '#').replace(/♭/g, 'b'))[0]; } catch (e) { hit = null; }
    if (!hit) return null;
    let sh = null;
    try { sh = chordShapes(hit.tones, 4).best; } catch (e) {}
    return { name: hit.name, roman, tones: hit.tones, beats: 4, frets: sh ? sh.frets.slice() : null };
  }
  // a chord you named ("Am", "E7"): the chord of the key with that root, or the chord itself
  function aiNamed(name) {
    if (!name) return null;
    let hit = null;
    try { hit = chordSearch(name.replace(/♯/g, '#').replace(/♭/g, 'b'))[0]; } catch (e) { hit = null; }
    if (!hit) return null;
    const K = AI_KEYS[aiMode()];
    const deg = K.chords.find((c) => (IM.key + c[1]) % 12 === hit.root && (c[2] === 'm') === /^m(?!aj)/.test(name.replace(/^[A-G][#b♯♭]?/, '')));
    return { roman: deg ? deg[0] : null, chord: hit };
  }
  // a walk through the key from the start chord to the end chord, in n bars, taking the common moves
  function aiProgression(n, start, end, seventh, rnd, o) {
    const K = AI_K = aiKeyDef(o), nodes = Object.keys(K.next);
    const dom = 'V';
    const tonic = nodes[0];
    const s = start && K.next[start] ? start : tonic;   // the phrase model starts at home
    let e = end && K.next[end] ? end : (rnd() < 0.75 ? tonic : dom);
    if (!end && n === 2 && e === s) e = s === tonic ? dom : tonic;
    let s2 = s;
    if (!start && n === 2 && s2 === e) { const into = nodes.filter((x) => x !== e && K.next[x].includes(e)); if (into.length) s2 = into.includes(dom) ? dom : into[0]; }
    // how many moves each chord is from the end
    const dist = {}; nodes.forEach((x) => { dist[x] = Infinity; }); dist[e] = 0;
    for (let k = 0; k < nodes.length; k++) nodes.forEach((x) => K.next[x].forEach((y) => { if (dist[y] + 1 < dist[x]) dist[x] = dist[y] + 1; }));
    const path = [s2];
    for (let i = 1; i < n; i++) {
      const left = n - 1 - i, prev = path[i - 1];
      if (i === n - 1) { path.push(e); break; }
      let opts = K.next[prev].filter((x) => dist[x] <= left && x !== prev);
      if (!opts.length) opts = nodes.filter((x) => dist[x] <= left && x !== prev);
      if (!opts.length) opts = [e];
      // the phrase model: before a tonic ending, the bar before is the dominant (V → I) when it can be
      if (i === n - 2 && e === tonic && opts.includes(dom) && !end) opts = [dom];
      else if (i === n - 2 && e === tonic && opts.includes(dom) && rnd() < 0.7) opts = [dom].concat(opts.filter((x) => x !== dom));
      // no ping-pong (C D C D) and no landing early on the last chord
      const notEarly = opts.filter((x) => left === 0 || x !== e);
      if (notEarly.length) opts = notEarly;
      const fresh = opts.filter((x) => x !== path[i - 2]);
      if (fresh.length) opts = fresh;
      // earlier choices are the more common moves
      const w = opts.map((x, j) => 1 / (j + 1));
      let r = rnd() * w.reduce((a, b) => a + b, 0), pick = opts[0];
      for (let j = 0; j < opts.length; j++) { r -= w[j]; if (r <= 0) { pick = opts[j]; break; } }
      path.push(pick);
    }
    return path.slice(0, n).map((r) => aiChordOf(r, seventh)).filter(Boolean);
  }
  function aiChordOpts(cur) {
    const K = AI_KEYS[aiMode()];
    return `<option value="auto"${cur === 'auto' ? ' selected' : ''}>Let it choose</option>` + K.chords.map((c) => `<option value="${c[0]}"${cur === c[0] ? ' selected' : ''}>${c[0]} · ${esc(imNames()[(IM.key + c[1]) % 12] + c[2])}</option>`).join('');
  }
  // chord and key words keep their capitals: "start on Am", "end with C", "from Am to G", "in E minor"
  const AI_CH = '([A-G](?:#|b|♯|♭)?(?:maj7|m7|m|7|dim|sus2|sus4)?)(?![a-z])';
  function aiChordWords(text) {
    const t = String(text || ''), lo = t.toLowerCase(), w = { start: null, end: null, own: false, key: null, minor: null };
    let m = new RegExp('(?:start|starts|starting|begin|begins|beginning|open|opens)\\s+(?:on|with|at|from)?\\s*' + AI_CH, 'i').exec(t);
    if (m && /^[A-G]/.test(m[1])) w.start = m[1];
    m = new RegExp('(?:end|ends|ending|finish|finishes|land|lands|resolve|resolves)\\s+(?:on|with|at|in)?\\s*' + AI_CH, 'i').exec(t);
    if (m && /^[A-G]/.test(m[1])) w.end = m[1];
    m = new RegExp('from\\s+' + AI_CH + '\\s+to\\s+' + AI_CH).exec(t);
    if (m) { w.start = w.start || m[1]; w.end = w.end || m[2]; }
    m = /(?<!(?:end|ends|ending|land|lands|resolve|resolves|finish|finishes)\s)\bin\s+([A-G](?:#|b|♯|♭)?)(?:\s+(major|minor|maj|min)|m\b)?/.exec(t);
    if (m) { w.key = m[1]; w.minor = m[2] ? /^min/.test(m[2]) : /m\b/.test(m[0].slice(3 + m[1].length)) ? true : null; }
    if (/own (chords|progression)|new (chords|progression)|make (a|the|its own|your own) (chord )?progression|chord progression|different chords|not (a )?loop/.test(lo)) w.own = true;
    if (w.start || w.end) w.own = true;
    return w;
  }
  const AI_IDEAS = ['a catchy pop hook', 'slow and sad', 'fast blues lick', 'dreamy and floating', 'Spanish, dark and fast', 'bittersweet Dorian groove', 'call and response', 'funky and short', 'build to a peak', 'mysterious, harmonic minor', 'Japanese, slow', 'happy and bright'];
  function aiParse(text) {
    const t = ' ' + String(text || '').toLowerCase() + ' ';
    const has = (...w) => w.some((x) => t.indexOf(x) >= 0);
    const o = { energy: 0, mood: 0, reg: 0, contour: 0, style: '', qa: false, motif: false, space: 0, bars: 0, from: 0, approach: false, peak: false, heard: [] };
    if (has('very fast', 'shred', 'super fast', 'insane')) { o.energy = 2; o.heard.push('very fast'); }
    else if (has('fast', 'busy', 'quick', 'energetic', 'driving', 'upbeat', 'up-beat', 'lively', 'intense')) { o.energy = 1; o.heard.push('fast'); }
    else if (has('slow', 'calm', 'chill', 'relax', 'gentle', 'lazy', 'soft', 'ballad', 'peaceful', 'smooth')) { o.energy = -1; o.heard.push('slow'); }
    if (has('sad', 'dark', 'melanch', 'lonely', 'moody', 'emotional', 'cry', 'heartbreak', 'bitter', 'blue ')) { o.mood = -1; o.heard.push('sad'); }
    else if (has('happy', 'bright', 'joy', 'uplift', 'cheer', 'hopeful', 'sunny', 'fun ', 'positive', 'playful')) { o.mood = 1; o.heard.push('happy'); }
    if (has('dreamy', 'floating', 'airy')) { o.reg = 1; o.energy = Math.min(o.energy, -1); o.heard.push('dreamy'); }
    if (has('high', 'soar', 'scream', 'sky')) { o.reg = 1; o.heard.push('high'); }
    else if (/[^a-z]low|deep|bass|heavy/.test(t)) { o.reg = -1; o.heard.push('low'); }   // "low", but not the "low" in "slow"
    if (has('ends high', 'end high', 'rising', 'climb', 'goes up', 'ascend', 'upward')) { o.contour = 1; o.heard.push('rising'); }
    else if (has('falling', 'descend', 'ends low', 'end low', 'goes down', 'downward', 'settle')) { o.contour = -1; o.heard.push('falling'); }
    if (has('build', 'peak', 'climax', 'story', 'whole solo', 'whole melody', 'grow')) { o.peak = true; o.heard.push('builds to a peak'); }
    const styles = [['lukthung', ['luk thung', 'lukthung', 'luk-thung', 'ลูกทุ่ง', 'thai country', 'thai folk']], ['morlam', ['mor lam', 'molam', 'mo lam', 'morlam', 'หมอลำ', 'isan', 'isaan', 'อีสาน', 'khaen', 'khene', 'แคน']], ['neosoul', ['neo soul', 'neo-soul', 'neosoul', 'r&b', 'rnb', 'soulful', 'soul']], ['metal', ['metal', 'shred', 'heavy metal', 'djent']], ['latin', ['latin', 'bossa', 'samba', 'salsa', 'clave', 'flamenco']], ['jpop', ['j-pop', 'jpop', 'anime', 'city pop', 'royal road', 'k-pop', 'kpop']], ['blues', ['blues', 'bluesy']], ['jazz', ['jazz', 'jazzy', 'bebop', 'swing']], ['rock', ['rock', 'hard', 'grunge', 'punk']], ['country', ['country', 'folk', 'bluegrass', 'twang']], ['funk', ['funk', 'funky', 'groov', 'disco']], ['pop', ['pop', 'catchy', 'sing', 'vocal', 'thai pop', 'ballad']]];
    const SNAME = { lukthung: 'luk thung', morlam: 'mor lam', neosoul: 'neo-soul', jpop: 'J-pop' };
    for (const [st, ws] of styles) if (has.apply(null, ws)) { o.style = st; o.heard.push(SNAME[st] || st); break; }
    if (has('call and response', 'call & response', 'question', 'answer', 'conversation')) { o.qa = true; o.heard.push('question and answer'); }
    if (has('repeat', 'motif', 'riff', 'hook', 'catchy', 'memorable')) { o.motif = true; o.heard.push('a motif that repeats'); }
    if (has('space', 'sparse', 'breath', 'rests', 'minimal', 'simple', 'few notes', 'easy')) { o.space = 1; o.heard.push('lots of space'); }
    else if (has('lots of notes', 'dense', 'non-stop', 'nonstop', 'flurry')) { o.space = -1; o.energy = Math.max(o.energy, 1); o.heard.push('dense'); }
    if (has('approach', 'chromatic', 'outside')) { o.approach = true; o.heard.push('approach notes'); }
    if (o.style === 'jazz' || o.style === 'neosoul') o.approach = true;
    if (has('thai') && !o.style) { o.style = 'lukthung'; o.heard.push('luk thung'); }
    if (o.style === 'funk') o.energy = Math.max(o.energy, 0);
    const words = { one: 1, two: 2, three: 3, four: 4, six: 6, eight: 8, twelve: 12 };
    const mb = /(\d+|one|two|three|four|six|eight|twelve)\s*-?\s*bars?/.exec(t);
    if (mb) { o.bars = words[mb[1]] || +mb[1]; o.heard.push(o.bars + (o.bars === 1 ? ' bar' : ' bars')); }
    const mf = /(?:from|at|on|starting (?:at|on)?)\s*bar\s*(\d+)/.exec(t);
    if (mf) { o.from = Math.max(0, +mf[1] - 1); o.heard.push('from bar ' + mf[1]); }
    if (has('whole', 'entire', 'all of it', 'full')) o.all = true;
    return o;
  }
  // rhythms for one 4-beat bar, in 8ths: [start, length]
  const AI_RH = {
    sparse: [[[0, 4], [4, 4]], [[0, 3], [3, 5]], [[0, 2], [4, 4]], [[2, 2], [4, 4]], [[0, 6]], [[1, 3], [4, 4]]],
    medium: [[[0, 2], [2, 1], [3, 1], [4, 4]], [[0, 1], [1, 1], [2, 2], [4, 2], [6, 2]], [[0, 2], [2, 2], [4, 1], [5, 1], [6, 2]], [[1, 1], [2, 1], [3, 1], [4, 4]], [[0, 1], [1, 2], [3, 1], [4, 4]], [[0, 2], [2, 1], [3, 1], [4, 2], [6, 2]]],
    busy: [[[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [4, 2], [6, 1], [7, 1]], [[0, 1], [1, 1], [2, 2], [4, 1], [5, 1], [6, 1], [7, 1]]],
    funk: [[[0, 1], [3, 1], [5, 1], [6, 1]], [[1, 1], [2, 1], [4, 1], [7, 1]], [[0, 1], [2, 1], [3, 1], [6, 2]]],
  };
  const AI_DEG = { 0: 'root', 1: '♭9', 2: '9th', 3: 'minor 3rd', 4: '3rd', 5: '4th', 6: '♭5', 7: '5th', 8: '♯5', 9: '6th', 10: '7th', 11: 'major 7th' };
  /* ----- the improviser, version 2: phrases built and checked the way music schools teach them -----
     Form: Open Music Theory's sentence (idea, idea again, continuation) and period (question ending on a half cadence,
     answer ending on a full cadence). Motifs: Berklee's two-to-four-note ideas, developed by repetition, sequence, inversion,
     rhythmic imitation, fragmentation, augmentation, diminution, displacement and extension. Notes: chord tones on the strong
     beats, chord-scale notes between, chromatic approaches and enclosures landing on the downbeat, guide tones (3rds and 7ths)
     across chord changes, blue notes in the blues. Every idea is then checked (range, leaps, one high point, strong beats,
     avoid notes, how chromatic notes resolve, endings) and repaired before it reaches the roll. */
  const AI_TECH = {
    idea: 'Basic idea', repeat: 'Repetition', sequence: 'Sequence', invert: 'Inversion', rhythm: 'Rhythmic imitation', fragment: 'Fragmentation',
    augment: 'Augmentation', diminish: 'Diminution', displace: 'Displacement', extend: 'Extension', rest: 'Rest',
  };
  const AI_TECH_WHY = {
    idea: 'a short motif with chord tones on the strong beats',
    repeat: 'the same motif again, so the listener remembers it',
    sequence: 'the same shape moved by a scale step',
    invert: 'the motif upside down: where it went up, it now goes down',
    rhythm: 'the motif’s rhythm with new notes',
    fragment: 'just the start of the motif, repeated: the phrase speeds toward its ending',
    augment: 'the motif in longer notes, calmer',
    diminish: 'the motif in shorter notes, more urgent',
    displace: 'the motif starts half a beat later, so it lands somewhere new',
    extend: 'the motif keeps going and finds its way to the cadence',
    rest: 'a breath between phrases',
  };
  // the shape of the whole idea, bar by bar: which technique, and where the cadences fall
  function aiForm(count, o, rnd, blues12) {
    const F = [];
    const push = (tech, cad) => F.push({ tech, cad: cad || null });
    if (blues12 && count === 12) {
      // riff blues (Berklee): the riff, the riff again over the IV chord, then an answer
      ['idea', 'extend', 'rest', 'rest', 'repeat', 'extend', 'rest', 'rest', 'rhythm', 'fragment', 'extend', 'rest'].forEach((t, i) => push(t, i === 1 || i === 5 ? 'half' : i === 10 ? 'full' : null));
      if (o.space < 0 || o.energy > 0) [2, 6, 11].forEach((i) => { F[i] = { tech: 'rhythm', cad: i === 11 ? 'half' : null }; });
      return F;
    }
    if (count === 1) { push('idea', o.contour > 0 ? 'half' : 'full'); return F; }
    if (count === 2) { push('idea', 'half'); push(o.motif ? 'repeat' : 'rhythm', o.contour > 0 ? 'half' : 'full'); return F; }
    if (count === 3) { push('idea'); push(o.motif ? 'repeat' : 'sequence'); push('extend', o.contour > 0 ? 'half' : 'full'); return F; }
    // four bars at a time: a sentence or a period
    for (let u = 0; u < count; u += 4) {
      const n = Math.min(4, count - u), last = u + 4 >= count;
      const period = o.qa || (!o.motif && rnd() < 0.45);
      let unit;
      if (period) unit = u === 0 ? ['idea', 'extend', o.motif ? 'repeat' : 'rhythm', 'extend'] : ['rhythm', 'extend', 'sequence', 'extend'];
      else unit = u === 0 ? ['idea', o.motif ? 'repeat' : pick3(rnd, ['repeat', 'sequence', 'sequence']), 'fragment', 'extend'] : [pick3(rnd, ['invert', 'augment', 'displace']), 'sequence', o.energy > 0 ? 'diminish' : 'fragment', 'extend'];
      unit.slice(0, n).forEach((t, i) => {
        let cad = null;
        if (period && i === 1) cad = 'half';
        if (i === n - 1) cad = last ? (o.contour > 0 ? 'half' : 'full') : 'half';
        if (o.space > 0 && (i === 1 || i === 3) && !(last && i === n - 1)) { push('rest'); return; }
        push(t, cad);
      });
    }
    return F;
  }
  const pick3 = (rnd, a) => a[Math.floor(rnd() * a.length)];
  // rhythms for one bar, in 8ths; "ant" ends on the & of 4, an anticipation of the next bar (Berklee lesson 3)
  const AI_RH2 = {
    sparse: [[[0, 4], [4, 4]], [[0, 3], [3, 5]], [[0, 2], [4, 4]], [[1, 3], [4, 4]], [[0, 6], [7, 1]], [[2, 2], [4, 4]]],
    medium: [[[0, 2], [2, 1], [3, 1], [4, 4]], [[0, 1], [1, 1], [2, 2], [4, 2], [6, 2]], [[0, 2], [2, 2], [4, 1], [5, 1], [6, 2]], [[1, 1], [2, 1], [3, 1], [4, 4]], [[0, 1], [1, 2], [3, 1], [4, 4]], [[0, 2], [2, 1], [3, 1], [4, 3], [7, 1]]],
    busy: [[[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [4, 2], [6, 1], [7, 1]], [[0, 1], [1, 1], [2, 2], [4, 1], [5, 1], [6, 1], [7, 1]]],
    funk: [[[0, 1], [3, 1], [5, 1], [6, 1]], [[1, 1], [2, 1], [4, 1], [7, 1]], [[0, 1], [2, 1], [3, 1], [6, 1]]],
  };
  /* ----- styles: how each kind of music improvises, from teachers and research (sources on each) ----- */
  const AI_SRC = {
    berklee: ['Berklee Online: Basic Improvisation', 'https://online.berklee.edu/courses/basic-improvisation'],
    yamaha: ['Yamaha: major and minor pentatonic scales', 'https://hub.yamaha.com/guitars/g-how-to/a-guitarists-guide-to-major-and-minor-pentatonic-scales'],
    blues12: ['Twelve-bar blues (Wikipedia)', 'https://en.wikipedia.org/wiki/Twelve-bar_blues'],
    bebop: ['Bebop scale (Wikipedia)', 'https://en.wikipedia.org/wiki/Bebop_scale'],
    anton: ['AntonJazz: approaches and enclosures', 'https://antonjazz.com/approaches-enclosures'],
    omtmodal: ['Open Music Theory: modal schemas', 'https://viva.pressbooks.pub/openmusictheory/chapter/modal-schemas/'],
    omt4: ['Open Music Theory: four-chord schemas', 'https://viva.pressbooks.pub/openmusictheory/chapter/4-chord-schemas/'],
    omtcs: ['Open Music Theory: chord-scale theory', 'https://viva.pressbooks.pub/openmusictheory/chapter/chord-scale-theory/'],
    country: ['Premier Guitar: country guitar scales', 'https://www.premierguitar.com/lessons/country/country-guitar-scales'],
    royal: ['Royal road progression (Wikipedia)', 'https://en.wikipedia.org/wiki/Royal_road_progression'],
    jttou: ['nippon.com: the “Just the Two of Us” progression in J-pop', 'https://www.nippon.com/hk/japan-topics/g01096/'],
    tresillo: ['Tresillo and clave (Wikipedia)', 'https://en.wikipedia.org/wiki/Tresillo_(rhythm)'],
    andalusian: ['Andalusian cadence (Wikipedia)', 'https://en.wikipedia.org/wiki/Andalusian_cadence'],
    phrygdom: ['Guitar World: the Phrygian dominant scale', 'https://www.guitarworld.com/lessons/building-metal-riffs-phrygian-dominant-scale'],
    neosoul: ['Pickup Music: neo-soul improvising with pentatonics', 'https://www.pickupmusic.com/learning-pathway-post/neo-soul-day-3-easy-minor-pentatonic-scale-soloing'],
    thai: ['Tanprasert & Rockwell: Thai-ness in Thai popular music (AAWM, 2021)', 'https://oldaawmjournal.iftawm.org/articles/2021b/Tanprasert_Rockwell_AAWM_Vol_9_2.pdf'],
    khaen: ['Khaen and its lai modes (Wikipedia)', 'https://en.wikipedia.org/wiki/Khene'],
    mahidol: ['Mahidol College of Music: jazz entrance requirements', 'https://www.music.mahidol.ac.th/academic/admission-bachelor-jazz/'],
    melsteps: ['Information and motor constraints shape melodic diversity across cultures (2024): small steps dominate melodies', 'https://arxiv.org/abs/2408.12635'],
    tempsync: ['Tan, Lustig & Temperley: anticipatory syncopation in rock (Music Perception, 2019)', 'https://doi.org/10.1525/mp.2019.36.4.353'],
    hook: ['Hooktheory: chords of 1,300 popular songs', 'https://www.hooktheory.com/blog/i-analyzed-the-chords-of-1300-popular-songs-for-patterns-this-is-what-i-found/'],
  };
  const MAJ = [0, 2, 4, 5, 7, 9, 11], NMIN = [0, 2, 3, 5, 7, 8, 10];
  const AI_SCALE_NAME = {
    blues: () => 'blues scale', jazz: () => 'a scale for each chord (chord-scale theory)', neosoul: () => 'a scale for each chord, pentatonic and Dorian',
    rock: (m) => (m === 'minor' ? 'minor pentatonic' : 'major pentatonic with the ♭3'), country: (m) => (m === 'minor' ? 'minor pentatonic with the 2nd' : 'major pentatonic with the ♭3'),
    funk: (m) => (m === 'minor' ? 'Dorian' : 'Mixolydian'), pop: (m) => (m === 'minor' ? 'natural minor' : 'major scale'), jpop: (m) => (m === 'minor' ? 'natural minor' : 'major scale'),
    latin: (m) => (m === 'minor' ? 'harmonic minor' : 'major scale'), metal: () => 'harmonic minor', lukthung: (m) => (m === 'minor' ? 'minor pentatonic' : 'major pentatonic'),
    morlam: (m, o) => (m === 'minor' || (o && o.mood < 0) ? 'lai yai (the minor pentatonic of the khaen)' : 'lai sutsanaen (a khaen pentatonic)'),
  };
  const at = (key, list) => list.map((i) => (key + i) % 12);
  // the scale each chord suggests (chord-scale theory): Mixolydian on 7ths, Dorian on m7, Ionian or Lydian on maj7, Locrian on m7♭5
  function aiChordScale(b, key) {
    const r = b.tones[0].pc, pcs = b.tones.map((t) => (t.pc - r + 12) % 12);
    const has = (i) => pcs.includes(i);
    if (has(3) && has(6) && has(10)) return at(r, [0, 1, 3, 5, 6, 8, 10]);
    if (has(3) && has(6) && has(9)) return at(r, [0, 2, 3, 5, 6, 8, 9, 11]);
    if (has(4) && has(10)) return at(r, [0, 2, 4, 5, 7, 9, 10, 11]);        // dominant bebop (Mixolydian + major 7th passing)
    if (has(3)) return at(r, [0, 2, 3, 5, 7, 9, 10]);                      // Dorian
    if (has(4) && (r - key + 12) % 12 === 5) return at(r, [0, 2, 4, 6, 7, 9, 11]);   // IV: Lydian
    if (has(4)) return at(r, [0, 2, 4, 5, 7, 9, 11]);
    return at(key, MAJ);
  }
  const AI_STYLES = {
    blues: { name: 'Blues', desc: 'the minor pentatonic with the blue ♭5, call and response, riffs that repeat over the chord changes', scale: (k) => at(k, [0, 3, 5, 6, 7, 10]), rh: (g) => [[[0, 1], [1, 2], [3, 1], [4, 4]], [[0, 2], [2, 1], [3, 1], [4, 4]], [[1, 1], [2, 1], [3, 1], [4, 4]], [[0, 3], [3, 1], [4, 2], [6, 2]]], guide: true, motif: 0.6, src: ['berklee', 'yamaha', 'blues12'] },
    jazz: { name: 'Jazz', desc: 'a scale for every chord (chord-scale theory), bebop lines with chord tones on the beat, arpeggios, guide tones and enclosures', chordScale: true, rh: (g) => [[[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1]], [[0, 2], [2, 1], [3, 1], [4, 1], [5, 1], [6, 2]]], arp: 0.45, guide: true, approach: true, src: ['bebop', 'anton', 'omtcs', 'mahidol'] },
    rock: { name: 'Rock', desc: 'pentatonic riffs, repeated notes and a high, loud peak', scale: (k, mode) => (mode === 'minor' ? at(k, [0, 3, 5, 7, 10]) : at(k, [0, 2, 3, 4, 7, 9])), rh: (g) => [[[0, 1], [1, 1], [2, 2], [4, 1], [5, 1], [6, 2]], [[0, 2], [2, 2], [4, 1], [5, 1], [6, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [4, 4]]], repeatOK: true, motif: 0.7, src: ['yamaha', 'omtmodal'] },
    country: { name: 'Country', desc: 'the major pentatonic with the ♭3 sliding into the 3rd, chord tones on the downbeats, quick 8th-note runs', scale: (k, mode) => (mode === 'minor' ? at(k, [0, 2, 3, 5, 7, 10]) : at(k, [0, 2, 3, 4, 7, 9])), rh: (g) => [[[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 2]], [[0, 1], [1, 1], [2, 2], [4, 1], [5, 1], [6, 2]], [[0, 2], [2, 1], [3, 1], [4, 4]]], slide3: true, src: ['country', 'yamaha'] },
    funk: { name: 'Funk', desc: 'Dorian or Mixolydian, short notes in syncopated 16ths, one riff repeated like a groove', scale: (k, mode) => (mode === 'minor' ? at(k, [0, 2, 3, 5, 7, 9, 10]) : at(k, [0, 2, 4, 5, 7, 9, 10])), rh: (g) => (g === 4 ? [[[0, 0.5], [1.5, 0.5], [2, 1], [3.5, 0.5], [4, 0.5], [5.5, 0.5], [6, 1]], [[0.5, 0.5], [1, 0.5], [2.5, 0.5], [3, 1], [4.5, 0.5], [6, 0.5], [7, 0.5]]] : [[[0, 1], [3, 1], [5, 1], [6, 1]], [[1, 1], [2, 1], [4, 1], [7, 1]], [[0, 1], [2, 1], [3, 1], [6, 1]]]), short: true, repeatOK: true, motif: 0.8, src: ['omtmodal', 'yamaha'] },
    pop: { name: 'Pop', desc: 'a singable line: mostly steps, inside about an octave, with a hook that repeats and anticipations before the beat', scale: (k, mode) => at(k, mode === 'minor' ? NMIN : MAJ), rh: (g) => [[[0, 2], [2, 1], [3, 1], [4, 3], [7, 1]], [[0, 1], [1, 1], [2, 2], [4, 2], [6, 2]], [[0, 2], [2, 2], [4, 1], [5, 1], [6, 2]]], range: 14, motif: 0.7, src: ['omt4', 'hook', 'melsteps', 'tempsync'] },
    jpop: { name: 'J-pop', desc: 'a wide, busy melody over royal-road chords, with chromatic approach notes and endings that lean toward the minor vi', scale: (k, mode) => at(k, mode === 'minor' ? NMIN : MAJ), rh: (g) => [[[0, 1], [1, 1], [2, 1], [3, 1], [4, 2], [6, 1], [7, 1]], [[0, 2], [2, 1], [3, 1], [4, 3], [7, 1]], [[0, 1], [1, 2], [3, 1], [4, 2], [6, 2]]], approach: true, leap6: true, src: ['royal', 'jttou'] },
    latin: { name: 'Latin', desc: 'rhythms built on the tresillo (3+3+2) and the son clave, with anticipations', scale: (k, mode) => at(k, mode === 'minor' ? [0, 2, 3, 5, 7, 8, 11] : MAJ), rh: (g) => (g === 4 ? [[[0, 1.5], [1.5, 1.5], [3, 2], [5, 1], [6, 2]], [[0, 1.5], [1.5, 1.5], [3, 1], [4, 2], [6, 2]]] : [[[0, 3], [3, 3], [6, 2]], [[0, 3], [3, 2], [5, 1], [6, 2]]]), motif: 0.6, src: ['tresillo', 'andalusian'] },
    metal: { name: 'Metal', desc: 'harmonic minor (Phrygian dominant over the V chord), fast runs and pedal-note riffs', scale: (k) => at(k, [0, 2, 3, 5, 7, 8, 11]), rh: (g) => (g === 4 ? [[[0, 1], [1, 0.5], [1.5, 0.5], [2, 1], [3, 0.5], [3.5, 0.5], [4, 1], [5, 0.5], [5.5, 0.5], [6, 1], [7, 1]], [[0, 0.5], [0.5, 0.5], [1, 0.5], [1.5, 0.5], [2, 0.5], [2.5, 0.5], [3, 0.5], [3.5, 0.5], [4, 2], [6, 2]]] : [[[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1]], [[0, 1], [1, 1], [2, 1], [3, 1], [4, 4]]]), pedal: 0.6, repeatOK: true, src: ['phrygdom'] },
    neosoul: { name: 'Neo-soul', desc: 'pentatonic and Dorian lines over 7th chords, short three-note motifs, smooth guide-tone moves', chordScale: true, rh: (g) => [[[1, 1], [2, 1], [3, 3], [6, 2]], [[0.5, 1.5], [2, 1], [3, 1], [4, 3]], [[1, 2], [3, 1], [4, 2], [6, 2]]].map((r) => (g === 4 ? r : r.map(([s, l]) => [Math.round(s), Math.max(1, Math.round(l))]))), guide: true, approach: true, motif: 0.5, src: ['neosoul', 'omtcs'] },
    lukthung: { name: 'Luk thung', desc: 'a constrained major pentatonic line (1 2 3 5 6) with little turning ornaments at the phrase ends, like the khran in Thai singing', scale: (k, mode) => (mode === 'minor' ? at(k, [0, 3, 5, 7, 10]) : at(k, [0, 2, 4, 7, 9])), rh: (g) => [[[0, 2], [2, 1], [3, 1], [4, 2], [6, 2]], [[0, 1], [1, 1], [2, 2], [4, 4]], [[0, 3], [3, 1], [4, 4]]], turns: true, motif: 0.5, src: ['thai'] },
    morlam: { name: 'Mor lam', desc: 'a khaen lai mode over one drone chord: lai yai (the minor pentatonic) or lai sutsanaen, in quick repeating cells', scale: (k, mode, o) => (mode === 'minor' || (o && o.mood < 0) ? at(k, [0, 3, 5, 7, 10]) : at(k, [0, 2, 5, 7, 9])), rh: (g) => (g === 4 ? [[[0, 0.5], [0.5, 0.5], [1, 1], [2, 0.5], [2.5, 0.5], [3, 1], [4, 0.5], [4.5, 0.5], [5, 1], [6, 2]]] : [[[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 2]], [[0, 1], [1, 1], [2, 2], [4, 1], [5, 1], [6, 2]]]), repeatOK: true, motif: 0.8, src: ['khaen', 'thai'] },
  };
  // chords for each style's own progression (Roman numerals against the major scale; ♭ lowers)
  const AI_STYLE_PROGS = {
    pop: [['I', 'V', 'vi', 'IV'], ['vi', 'IV', 'I', 'V'], ['I', 'vi', 'IV', 'V'], ['IV', 'V', 'vi', 'I'], ['I', 'V', 'vi', 'iii', 'IV', 'I', 'IV', 'V']],
    jpop: [['IVmaj7', 'V7', 'iii7', 'vi7'], ['IVmaj7', 'V7', 'iii7', 'vi7', 'ii7', 'V7', 'Imaj7', 'Imaj7'], ['IVmaj7', 'III7', 'vi7', 'v7', 'I7'], ['vi', 'IV', 'V', 'I']],
    rock: [['I', '♭VII', 'IV', 'I'], ['I', 'IV', 'V', 'IV'], ['i', '♭VI', '♭VII', 'i'], ['i', '♭VII', '♭VI', '♭VII']],
    blues: [['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'], ['I7', 'IV7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'], ['i7', 'i7', 'i7', 'i7', 'iv7', 'iv7', 'i7', 'i7', '♭VI7', 'V7', 'i7', 'i7']],
    jazz: [['ii7', 'V7', 'Imaj7', 'Imaj7'], ['Imaj7', 'vi7', 'ii7', 'V7'], ['iii7', 'vi7', 'ii7', 'V7', 'Imaj7'], ['iiø', 'V7', 'i7', 'i7']],
    funk: [['i7', 'i7', 'IV7', 'i7'], ['i7', 'IV7', 'i7', 'IV7']],
    latin: [['ii7', 'V7', 'Imaj7', 'Imaj7'], ['i', '♭VII', '♭VI', 'V'], ['iiø', 'V7', 'i', 'i']],
    metal: [['i', '♭VI', '♭VII', 'i'], ['i', '♭II', 'i', '♭VII'], ['i', '♭VII', '♭VI', 'V']],
    neosoul: [['ii7', 'iii7', 'IVmaj7', 'iii7'], ['IVmaj7', 'iii7', 'ii7', 'Imaj7']],
    morlam: [['i', 'i', 'i', 'i'], ['I', 'I', 'I', 'I']],
    country: [['I', 'IV', 'V', 'I'], ['I', 'IV', 'I', 'V'], ['I', 'I', 'IV', 'V']],
  };
  const AI_ROLE2 = { I: 'home', i: 'home (minor)', ii: 'leads to V', iii: 'a soft step', IV: 'away from home', iv: 'minor and darker', V: 'tension that wants home', v: 'a soft, minor pull', vi: 'the relative minor', '♭VII': 'borrowed, the rock sound', '♭VI': 'borrowed from minor, wide', '♭II': 'the dark Phrygian ♭II', III: 'the V of vi, pulls into vi', 'iiø': 'the half-diminished ii of minor' };
  // a chord from a Roman numeral in the Studio's key: "IVmaj7", "♭VII", "iiø", "III7"
  function aiRoman(r) {
    const m = /^(♭|b|♯|#)?(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(maj7|7|ø|°)?$/.exec(r);
    if (!m) return null;
    const deg = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].indexOf(m[2].toUpperCase());
    const pc = (IM.key + MAJ[deg] + (m[1] === '♭' || m[1] === 'b' ? -1 : m[1] ? 1 : 0) + 12) % 12;
    const upper = m[2] === m[2].toUpperCase(), suf = m[3] || '';
    const q = upper ? suf : suf === 'ø' ? 'm7b5' : suf === '°' ? 'dim' : suf === '7' ? 'm7' : 'm';
    // ♭ chords are spelled with flats (B♭, not A♯), ♯ chords with sharps
    const names = m[1] === '♭' || m[1] === 'b' ? FLAT_NAMES : m[1] ? SHARP_NAMES : imNames();
    const name = names[pc].replace('#', '♯').replace(/b$/, '♭') + q;
    let hit = null;
    try { hit = chordSearch(name.replace(/♯/g, '#').replace(/♭/g, 'b'), m[1] === '♭' || m[1] === 'b')[0]; } catch (e) { hit = null; }
    if (!hit) return null;
    let sh = null;
    try { sh = chordShapes(hit.tones, 4).best; } catch (e) {}
    return { name: hit.name, roman: r, tones: hit.tones, beats: 4, frets: sh ? sh.frets.slice() : null };
  }
  /* ----- Part 4: improvising in each style; Part 5: famous progressions in real songs (all from the sources linked on each) ----- */
  const LT_STYLES = [
    { id: 'blues', key: 9, grid: 2, bpm: 84, prompt: 'blues, call and response', t: 'Blues', b: '<p>The blues melody is built on the <b>minor pentatonic</b> plus the <b>blue note</b> (♭5), played over major or dominant 7th chords: the minor 3rd rubbing against the chord’s major 3rd is the blues sound, on purpose. Phrases talk to each other in <b>call and response</b>, and a short <b>riff</b> is often repeated as the chords change underneath it.</p>', listen: ['The ♭3 against the chord’s major 3rd', 'A riff that stays while the chords move', 'Space between the calls'] },
    { id: 'jazz', key: 0, grid: 2, bpm: 132, prompt: 'jazz bebop line, 8 bars', t: 'Jazz (bebop)', b: '<p>Jazz improvisers play a <b>scale for every chord</b>: Dorian on m7, Mixolydian on 7 (with the bebop scale’s extra passing note, so chord tones land on the beat), Ionian or Lydian on maj7. Lines run in steady 8ths, often starting on the “&” of 1, aim at the <b>3rd and 7th</b> of each new chord (guide tones) and land on them with <b>enclosures</b>: a note above, a half step below, then the target. Mahidol’s jazz entrance asks for arpeggios of maj7, 7 and m7 chords in every key for exactly this reason.</p>', listen: ['Chord tones on the beats', 'Guide tones moving by a half step at each change', 'Enclosures before the target note'] },
    { id: 'rock', key: 4, grid: 2, bpm: 112, prompt: 'rock riff that repeats, build to a peak', t: 'Rock', b: '<p>Rock melodies lean on <b>pentatonic</b> riffs (minor pentatonic in minor keys and blues-rock, often with the major 3rd mixed in over major chords), <b>repeated notes</b> and a clear <b>peak</b>, high and loud, near the end. Rock harmony borrows from the modes: ♭VII–IV–I (the double plagal) and i–♭VI–♭VII (Aeolian) instead of the classical V–I.</p>', listen: ['A riff repeated, then varied', 'Repeated notes for drive', 'The high peak near the end'] },
    { id: 'country', key: 7, grid: 2, bpm: 120, prompt: 'country lick', t: 'Country', b: '<p>Country lead lines come from the <b>major pentatonic</b>, plus the <b>♭3–3 rub</b> borrowed from the blues (the ♭3 hammered on, slid or bent into the major 3rd as a lick), and they <b>target chord tones on the downbeats</b>, a habit that comes from bluegrass. Quick 8th-note runs, hammer-ons and pull-offs between two notes, and pedal-steel-style bends give the twang.</p>', listen: ['The ♭3 rubbing into the major 3rd', 'Chord tones on every downbeat', 'Quick, bright 8th-note runs'] },
    { id: 'funk', key: 2, grid: 4, bpm: 100, prompt: 'funky groove', t: 'Funk', b: '<p>Funk is about the <b>16th-note groove</b>: short, choppy notes, lots of rests and syncopation (notes on the “e” and “a” of the beat). It often sits on one or two chords, the <b>Dorian shuttle</b> i–IV (CHIC’s “Dance, Dance, Dance”; Daft Punk’s “Get Lucky” puts the same Dorian IV in a four-chord loop), so the improviser uses <b>Dorian</b> over minor and Mixolydian over dominant chords, and repeats a riff like a drummer.</p>', listen: ['Short notes off the beat', 'The same riff again and again', 'Dorian’s bright 6th over the minor chord'] },
    { id: 'pop', key: 0, grid: 2, bpm: 100, prompt: 'pop hook, catchy', t: 'Pop', b: '<p>A pop melody is made to be <b>sung</b>: mostly steps, inside about an octave, with a short <b>hook</b> that repeats so you remember it. Notes often arrive an 8th early (<b>anticipations</b>), and the chords are the famous four-chord loops: I–V–vi–IV, vi–IV–I–V, I–vi–IV–V (doo-wop) or IV–V–vi–I.</p>', listen: ['A hook that repeats', 'Mostly steps, easy to sing', 'Notes that arrive just before the beat'] },
    { id: 'jpop', key: 0, grid: 2, bpm: 108, prompt: 'j-pop chorus', t: 'J-pop and anime', b: '<p>J-pop leans on the <b>royal road</b> (王道進行, IVmaj7–V7–iii7–vi): about 40% of Japan’s top 20 best-selling singles of all time use it (by 2023). Its cousin, the <b>“Just the Two of Us” progression</b> (丸サ進行, IVmaj7–III7–vi7–v7–I7), floats between major and minor. Melodies are busy and wide, with <b>chromatic approach notes</b>, and phrases often lean on the minor vi instead of going home.</p>', listen: ['The lift from IV to V, then the turn to minor', 'III7, the secondary dominant of vi (V7/vi), pulling into vi', 'Chromatic notes sliding into chord tones'] },
    { id: 'latin', key: 9, grid: 4, bpm: 96, prompt: 'latin bossa', t: 'Latin', b: '<p>Latin music is built on rhythm cells: the <b>tresillo</b> (3+3+2) and the <b>son clave</b> (3-2), whose “three side” is the tresillo. Melodies <b>anticipate</b> the beat and ride those cells. Bossa nova and Latin jazz use ii–V–I with 7th chords; flamenco and Latin rock use the <b>Andalusian cadence</b> i–♭VII–♭VI–V (heard in “Hit the Road Jack”).</p>', listen: ['The 3+3+2 rhythm', 'Notes landing just before the beat', 'Harmonic minor’s pull from V to i'] },
    { id: 'metal', key: 4, grid: 4, bpm: 140, prompt: 'metal shred', t: 'Metal', b: '<p>Metal melodies use the <b>natural and harmonic minor</b>. The 5th mode of harmonic minor, <b>Phrygian dominant</b> (♭2, major 3rd, ♭7), gives the dark, exotic sound over the V chord. Fast 16th-note runs, <b>pedal-note riffs</b> (coming back to one low note between the others) and progressions like i–♭VI–♭VII–i and i–♭II.</p>', listen: ['The augmented 2nd of harmonic minor', 'A pedal note between the run', 'Fast, even 16ths'] },
    { id: 'neosoul', key: 2, grid: 4, bpm: 78, prompt: 'neo soul, slow', t: 'Neo-soul and R&B', b: '<p>Neo-soul improvisers use the <b>minor pentatonic</b> and its relative major interchangeably over the chords of one key, Dorian over m7 and m9 chords. Three-note motifs, triplet runs, vibrato, slides and the smooth descending IVmaj7–iii7–ii7–Imaj7 give the sound.</p>', listen: ['Short three-note motifs', 'Pentatonic lines over 7th chords', 'The smooth slide down IV–iii–ii–I'] },
    { id: 'lukthung', key: 10, grid: 2, bpm: 92, prompt: 'luk thung melody', t: 'Luk thung (ลูกทุ่ง)', b: '<p>Research on Thai popular music finds that the <b>pentatonic scale</b> is what most makes a melody sound “Thai”. In one study, a modern pop performance of the classic “Lao Duang Duen” (Lydia Sarunrat’s) keeps to a constrained <b>B♭ major pentatonic</b>, and the chorus of “Tua Rai Tee Rak Ter” uses only a major pentatonic. The same research finds the pentatonic helps keep a song sounding Thai, but is not enough on its own: the singing style and the language matter too. Thai singers decorate notes with <b>khran</b> (a trill-like turn around a note) and the wordless <b>uan</b>; the phin, a lute from Isan (the northeast), is common in luk thung.</p><p>In Thai the tones of the words also shape the tune: a study of Thai pop in the Mahidol Music Journal finds that words with high and rising tones tend to sit high in the melody, and low-tone words lower.</p>', listen: ['Only five notes: 1 2 3 5 6', 'Little turns around the long notes', 'A singing, phrase-by-phrase shape'], extra: ['thai', 'thaitone'] },
    { id: 'morlam', key: 9, grid: 4, bpm: 116, prompt: 'mor lam', t: 'Mor lam (หมอลำ) and the khaen', b: '<p>Mor lam is the music of Isan and Laos, built around the <b>khaen</b>, a mouth organ with a <b>drone</b>. The khaen plays in five pentatonic modes called <b>lai</b>, in two families: <b>thang yao</b> (lai yai: A C D E G; lai noi: D F G A C) and <b>thang san</b> (lai sutsanaen: G A C D E; lai po sai: C D F G A; lai soi: D E G A B). Each lai has its own drone note. Lai yai is the same set as A minor pentatonic.</p>', listen: ['One drone chord all the way through', 'Quick, repeating pentatonic cells', 'Lai yai: A C D E G'], extra: ['khaen'] },
  ];
  const AI_SRC_X = {
    thaitone: ['Leong & Khaowong: tone and melody in Thai pop (Mahidol Music Journal)', 'https://so04.tci-thaijo.org/index.php/mmj/article/view/284689'],
  };
  const srcLink = (k) => { const s = AI_SRC[k] || AI_SRC_X[k]; return s ? `<a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a>` : ''; };
  // the improviser writes each style's example (fixed seeds, so it is the same every time), with its own words for every bar
  function ldStyleSpec(L) {
    const keep = { key: IM.key, scale: IM.scale, backing: IM.backing, aiChords: IM.aiChords, aiMode: IM.aiMode, grid: IM.grid, reps: IM.reps };
    let spec = null;
    try {
      IM.key = L.key; IM.grid = L.grid; IM.reps = 1;
      const tpls = AI_STYLE_PROGS[L.id];
      let romans = tpls ? tpls[0].slice() : ['I', 'IV', 'V', 'I'];
      if (L.id === 'jazz') romans = ['ii7', 'V7', 'Imaj7', 'Imaj7', 'iii7', 'vi7', 'ii7', 'V7'];
      if (L.id === 'blues') romans = ['I7', 'IV7', 'I7', 'I7'];
      if (L.id === 'lukthung') romans = ['I', 'IV', 'V', 'I'];
      const minor = romans.some((r) => /^i(7)?$/.test(r));
      IM.scale = minor ? 'Natural minor (Aeolian)' : 'Major (Ionian)';
      IM.aiMode = minor ? 'minor' : 'major';
      IM.aiChords = romans.map(aiRoman).filter(Boolean);
      IM.backing = 'ai';
      const r = aiImprovise(L.prompt, 7 + L.key * 3 + L.prompt.length, { all: true });
      if (r) spec = { bpm: L.bpm, grid: L.grid, chords: IM.aiChords.map((c) => Object.assign({}, c)), notes: r.notes.map((n) => ({ step: n.step, len: n.len, midi: n.midi, v: n.v })), bars: r.expl.map((e) => e.text), root: L.key, title: L.t + ': ' + IM.aiChords.map((c) => c.name).join(' – '), html: false };
    } catch (e) { spec = null; }
    Object.assign(IM, keep);
    return spec;
  }
  const LT_SONGS = [
    { id: 's1', t: 'Doo-wop: I – vi – IV – V', key: 0, romans: ['I', 'vi', 'IV', 'V'], songs: '“Duke of Earl” (Gene Chandler, 1962) · “Total Eclipse of the Heart” (Bonnie Tyler, 1983) · “Hungry Heart” (Bruce Springsteen, with ii in place of IV) · “Viva la Vida” (Coldplay, rotated: IV–V–I–vi)', src: 'omt4', why: 'The 1950s ballad loop: home, the sad relative, away, tension, and round again.' },
    { id: 's2', t: 'Singer/songwriter: vi – IV – I – V', key: 0, romans: ['vi', 'IV', 'I', 'V'], songs: '“Despacito” (Luis Fonsi and Daddy Yankee, 2017) · “What About Love” (Heart, 1982) · started on I it becomes I–V–vi–IV, the “four-chord song”', src: 'omt4', why: 'The same four chords as the pop anthem, started on the minor vi so it sounds moodier.' },
    { id: 's3', t: 'Hopscotch: IV – V – vi – I', key: 0, romans: ['IV', 'V', 'vi', 'I'], songs: '“Dancing with a Stranger” (Sam Smith, 2019) · “No Brainer” (DJ Khaled) · a minor-key variation, ♭VI–V–i–♭III (V in place of ♭VII): “Love to Hate Me” (BLACKPINK, 2020)', src: 'omt4', why: 'Climbs IV–V–vi, then lands home: each chord one step up from the last.' },
    { id: 's4', t: 'Pachelbel’s Canon: I – V – vi – iii – IV – I – IV – V', key: 0, romans: ['I', 'V', 'vi', 'iii', 'IV', 'I', 'IV', 'V'], songs: '“Basket Case” (Green Day, 1994) · “Don’t Look Back in Anger” (Oasis, 1996, with a change at the end) · “Memories” (Maroon 5, 2019) · “Streets of London” (Ralph McTell)', src: 'canon', why: 'Its bass walks down step by step under the chords.' },
    { id: 's5', t: 'Royal road: IVmaj7 – V7 – iii7 – vi', key: 0, romans: ['IVmaj7', 'V7', 'iii7', 'vi'], songs: '“Yoru ni Kakeru” and “Tabun” (YOASOBI) · “Mirai e” (Kiroro) · “Sotsugyō Shashin” (Yumi Matsutoya) · “Together Forever” (Rick Astley) · “Leave the Door Open” (Silk Sonic)', src: 'royal', why: 'Lifts from IV to V, then turns to the minor chords instead of going home: bittersweet.' },
    { id: 's6', t: '“Just the Two of Us”: IVmaj7 – III7 – vi7 – v7 I7', key: 8, romans: ['IVmaj7', 'III7', 'vi7', 'v7', 'I7'], songs: '“Just the Two of Us” (Grover Washington Jr. and Bill Withers; album 1980, single 1981, a US no. 2): D♭maj7 – C7 – Fm7 – E♭m7 – A♭7, in F minor. In J-pop it is called 丸サ進行, after Sheena Ringo’s “Marunouchi Sadistic”.', src: 'jttou', why: 'Floats between major and minor: C7 turns the mood minor, E♭m7 – A♭7 turns it back.' },
    { id: 's7', t: 'Andalusian cadence: i – ♭VII – ♭VI – V', key: 9, romans: ['i', '♭VII', '♭VI', 'V'], songs: '“Hit the Road Jack” · “Runaway” (Del Shannon) · “Sultans of Swing” (Dire Straits) · “Smooth Criminal” (Michael Jackson, chorus) · “Walk, Don’t Run” (The Ventures)', src: 'andalusian', why: 'Steps down from the minor home to a dramatic major V, the flamenco sound.' },
    { id: 's8', t: 'Aeolian shuttle: i – ♭VII – ♭VI – ♭VII', key: 9, romans: ['i', '♭VII', '♭VI', '♭VII'], songs: '“Somebody That I Used to Know” (Gotye, 2011, chorus) · its cadence ♭VI – ♭VII – I is the Super Mario level-end fanfare', src: 'omtmodal', why: 'Rocks inside the natural minor without ever using the major V.' },
    { id: 's9', t: 'Dorian shuttle: i – IV', key: 2, romans: ['i7', 'IV7', 'i7', 'IV7'], songs: '“Dance, Dance, Dance” (CHIC, 1977) · “Get Lucky” (Daft Punk, 2013), whose loop Bm7 – D – F♯m7 – E puts the Dorian IV (E) at the end', src: 'omtmodal', why: 'A major IV under a minor home: the bright 6th of the Dorian mode.' },
    { id: 's10', t: 'Mixolydian: ♭VII – I and ♭VII – IV – I', key: 7, romans: ['♭VII', 'I', '♭VII', 'IV'], songs: '“Tired of Waiting for You” (The Kinks, 1965) · ♭VII–IV–I is called the double plagal', src: 'omtmodal', why: 'The borrowed ♭VII replaces V: relaxed, classic-rock and anthem.' },
    { id: 's11', t: '12-bar blues', key: 9, romans: ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'], songs: 'The form of countless blues and rock and roll songs. Quick change: IV in bar 2. Minor blues: i7 – iv7 – ♭VI7 – V7.', src: 'blues12', why: 'Three chords in twelve bars; the last bar (the turnaround) leads back to the start.' },
    { id: 's12', t: 'Thai pop: IVmaj7 – Imaj7', key: 0, romans: ['IVmaj7', 'Imaj7', 'IVmaj7', 'Imaj7'], songs: 'Thai sakon (Western-style) pop uses Western harmony with 7th colours, including these “frozen” major 7th chords from soft rock; melodies often stay pentatonic for a Thai feel.', src: 'thai', why: 'Two soft major 7th chords rocking back and forth, with no V at all.' },
  ];
  AI_SRC.canon = ['Pachelbel’s Canon (Wikipedia)', 'https://en.wikipedia.org/wiki/Pachelbel%27s_Canon'];
  function ldSongSpec(S0) {
    const keep = IM.key;
    let chords = [];
    try { IM.key = S0.key; chords = S0.romans.map(aiRoman).filter(Boolean); } catch (e) { chords = []; }
    IM.key = keep;
    const notes = [];
    chords.forEach((c, i) => { if (c.frets) notes.push(...LCH(i * 8, 8, c.frets, `${S0.romans[i]} · ${c.name}`)); });
    return { bpm: 92, grid: 2, chords: [], notes, bars: chords.map((c, i) => `${c.name} (${S0.romans[i]})`), root: S0.key, title: chords.map((c) => c.name).join(' – ') };
  }
  function renderLessonsMore() {
    const st = $('lsnStyles');
    if (st) st.innerHTML = LT_STYLES.map((L) => `<details class="imles lsn" data-lsn="st-${L.id}"><summary>${esc(L.t)}</summary><div class="imlesb">${L.b}<p class="lsn-listen"><b>Listen for:</b> ${L.listen.map(esc).join(' · ')}</p>${ldDemoHtml('st-' + L.id)}<p class="lsn-src">Sources: ${(AI_STYLES[L.id] ? AI_STYLES[L.id].src : []).concat(L.extra || []).filter((k, i, a) => a.indexOf(k) === i).map(srcLink).join(' · ')}</p><div class="lsbtns"><button type="button" class="tapbtn key" data-lstyle="${L.id}">Improvise in this style in the Studio →</button></div></div></details>`).join('');
    const sg = $('lsnSongs');
    if (sg) sg.innerHTML = LT_SONGS.map((S0) => `<details class="imles lsn" data-lsn="${S0.id}"><summary>${esc(S0.t)}</summary><div class="imlesb"><p>${esc(S0.why)}</p><p><b>Heard in:</b> ${esc(S0.songs)}</p>${ldDemoHtml(S0.id)}<p class="lsn-src">Source: ${srcLink(S0.src)}</p><div class="lsbtns"><button type="button" class="tapbtn key" data-lsong="${S0.id}">Use these chords in the Studio →</button></div></div></details>`).join('');
  }
  function lessonMoreClick(t) {
    const ls = t.closest('[data-lstyle]');
    if (ls) {
      const L = LT_STYLES.find((x) => x.id === ls.getAttribute('data-lstyle'));
      if (!L) return true;
      ldStop();
      setTab('improv');
      AI.text = L.prompt; AI.chords = 'own'; AI.start = 'auto'; AI.end = 'auto';
      IM.key = L.key; IM.grid = L.grid;
      renderImprov();
      aiGo(false);
      focusIn('.imaiwrap');
      return true;
    }
    const sb = t.closest('[data-lsong]');
    if (sb) {
      const S0 = LT_SONGS.find((x) => x.id === sb.getAttribute('data-lsong'));
      if (!S0) return true;
      ldStop();
      imStop();
      IM.key = S0.key;
      const list = S0.romans.map(aiRoman).filter(Boolean);
      const minor = S0.romans.some((r) => /^i(7)?$/.test(r));
      IM.scale = minor ? 'Natural minor (Aeolian)' : 'Major (Ionian)';
      IM.aiChords = list; IM.aiMode = minor ? 'minor' : 'major'; IM.backing = 'ai'; IM.reps = 1; IM.cursor = 0;
      if (IM.style === 'mine') IM.style = 'strum';
      imSave();
      setTab('improv');
      renderImprov();
      say('The Studio now plays ' + list.map((c) => c.name).join(' – ') + '. Draw a melody, or let the improviser write one.');
      focusIn('#imPanel');
      return true;
    }
    return false;
  }
  const aiRomanBase = (r) => r.replace(/(maj7|7|ø|°)$/, '') + (/ø$/.test(r) ? 'ø' : '');
  /* ----- the improviser, version 3: a catchy hook, many ways to build a phrase, a scale chosen from your words, and no two takes alike -----
     Hooks: Berklee Online ("How to write songs with killer hooks": repeat the hook, contrast it with what comes before, rhythm, place it
     first or last) and the Goldsmiths earworm study (Jakubowski et al., 2017: catchy tunes have common overall shapes, like rising then
     falling, with unusual intervals such as leaps or repeated notes). Forms: AABA, periods, riffs and call and response. Each take is
     written several ways; the catchiest one that also differs from your last takes is kept. */
  // rhythm cells for one 4-beat bar, in 8ths: [start, length]
  const AI_CELLS = {
    sparse: { long2: [[0, 4], [4, 4]], charleston: [[0, 3], [3, 5]], sigh: [[1, 3], [4, 4]], late: [[2, 2], [4, 4]], push: [[0, 4], [4, 3], [7, 1]], hold3: [[0, 2], [2, 2], [4, 4]], lsl: [[0, 3], [3, 1], [4, 4]] },
    medium: { ssl: [[0, 1], [1, 1], [2, 2], [4, 4]], tresillo: [[0, 3], [3, 3], [6, 2]], trefill: [[0, 3], [3, 3], [6, 1], [7, 1]], syncope: [[0, 2], [2, 1], [3, 2], [5, 1], [6, 2]], offrun: [[1, 1], [2, 1], [3, 1], [4, 4]], dadada: [[0, 1], [1, 1], [2, 1], [4, 1], [5, 1], [6, 2]], call: [[0, 2], [2, 1], [3, 1], [4, 3], [7, 1]], ask: [[0, 1], [1, 2], [3, 1], [4, 2], [6, 2]], backbeat: [[2, 2], [4, 1], [5, 1], [6, 2]], gallop: [[0, 1], [1, 1], [2, 2], [4, 1], [5, 1], [6, 2]], pickup: [[0, 3], [3, 1], [4, 2], [6, 1], [7, 1]] },
    busy: { run: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 2]], runsyn: [[0, 1], [1, 1], [2, 1], [3, 2], [5, 1], [6, 1], [7, 1]], runland: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 2], [6, 1], [7, 1]], offbusy: [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 2]], burst: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 4]], eights: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1]] },
  };
  // melodic shapes in scale steps from the first note (dir is up 1 or down -1)
  const AI_SHAPES = {
    repeat: { d: 'a note repeated, then a step away and back, the simplest kind of hook', f: (n, d) => Array.from({ length: n }, (_, i) => (i < Math.ceil(n / 2) ? 0 : i === n - 1 ? 0 : d)) },
    neighbor: { d: 'a note and its neighbour, back and forth', f: (n, d) => Array.from({ length: n }, (_, i) => (i % 2 ? d : 0)) },
    arch: { d: 'it rises, then falls back: the most common shape of catchy tunes', f: (n, d) => { const p = Math.max(1, Math.floor(n * 0.6)); return Array.from({ length: n }, (_, i) => d * (i <= p ? i : Math.max(0, 2 * p - i))); } },
    valley: { d: 'it dips, then climbs back', f: (n, d) => { const p = Math.max(1, Math.floor(n * 0.5)); return Array.from({ length: n }, (_, i) => -d * (i <= p ? i : Math.max(0, 2 * p - i))); } },
    leapfill: { d: 'a leap, then steps back to fill the gap: the leap is what you remember', leap: true, f: (n, d, L) => Array.from({ length: n }, (_, i) => (i === 0 ? 0 : d * Math.max(0, L - (i - 1)))) },
    dropfill: { d: 'a drop, then steps back up', leap: true, f: (n, d, L) => Array.from({ length: n }, (_, i) => (i === 0 ? 0 : -d * Math.max(0, L - (i - 1)))) },
    pendulum: { d: 'it swings between two notes a 3rd apart', f: (n, d) => Array.from({ length: n }, (_, i) => (i === n - 1 && n > 2 ? d : i % 2 ? 2 * d : 0)) },
    tag: { d: 'it starts high and walks down to land, like a sung tag line', f: (n) => { const t = Math.min(n - 1, 4); return Array.from({ length: n }, (_, i) => Math.max(0, t - i)); } },
    climb: { d: 'a short run that climbs, then turns', f: (n, d) => { const t = Math.min(n - 1, 4); return Array.from({ length: n }, (_, i) => d * (i <= t ? i : t - (i - t))); } },
    echo: { d: 'a three-note cell played twice, like a riff', f: (n, d) => Array.from({ length: n }, (_, i) => d * (i % 3) + (i >= 3 ? d : 0)) },
    sigh: { d: 'pairs of notes that fall by a step, like sighs', f: (n) => { const p = Math.ceil(n / 2); return Array.from({ length: n }, (_, i) => p - Math.floor(i / 2) - (i % 2)); } },
    turn: { d: 'it turns around one note: above it, back, below it, back', f: (n) => Array.from({ length: n }, (_, i) => [0, 1, 0, -1][i % 4]) },
    arp: { d: 'it runs through the notes of the chord, then back', arp: true, f: (n, d) => { const t = Math.min(n - 1, 3); return Array.from({ length: n }, (_, i) => d * (i <= t ? i : Math.max(0, t - (i - t)))); } },
  };
  // shapes each style leans on (from its lesson), and moods
  const AI_SHAPE_BIAS = {
    rock: { repeat: 3, pendulum: 2, echo: 2, dropfill: 2 }, funk: { repeat: 3, neighbor: 2, echo: 3, arch: 0.3, tag: 0.3 }, metal: { climb: 3, pendulum: 2, echo: 2 }, jazz: { arp: 3, climb: 2, turn: 2, tag: 2, repeat: 0.3 },
    neosoul: { tag: 2, sigh: 2, arp: 2 }, pop: { arch: 2, repeat: 2, leapfill: 2, tag: 2 }, jpop: { leapfill: 3, arch: 2, climb: 2 }, country: { climb: 2, arp: 2, neighbor: 2 },
    blues: { tag: 3, repeat: 2, dropfill: 2, neighbor: 2 }, latin: { arch: 2, sigh: 2, pendulum: 2 }, lukthung: { arch: 3, turn: 2, tag: 2 }, morlam: { echo: 3, repeat: 2, pendulum: 2 },
    sad: { sigh: 2, tag: 2, valley: 1.5 }, happy: { leapfill: 2, arch: 2, repeat: 2 }, dreamy: { leapfill: 2, arch: 2, sigh: 1.5 },
  };
  // phrase forms: one letter per bar. A hook · V hook varied · S hook moved a step · F fragment · B contrast · R answer · E ending
  const AI_FORMS = {
    aaba: { d: 'AABA: the hook, the hook again, something different, then the hook to finish', bars: ['A', 'A', 'B', 'E'] },
    abac: { d: 'a question and its answer (a period): hook, answer, hook, ending', bars: ['A', 'R', 'A', 'E'], half: 1 },
    aaab: { d: 'a riff three times, then an answer that turns it around', bars: ['A', 'A', 'A', 'B'] },
    sentence: { d: 'a sentence: the hook, the hook a step higher, then it speeds up toward the ending', bars: ['A', 'S', 'F', 'E'] },
    callresp: { d: 'call and response: the hook asks, a reply answers in the same rhythm', bars: ['A', 'R', 'V', 'R'], half: 0 },
    abab: { d: 'hook and answer, then both again with a new ending', bars: ['A', 'B', 'A', 'E'] },
    space: { d: 'a hook with room to breathe: hook, rest, the hook with a twist, ending', bars: ['A', 'rest', 'V', 'E'] },
    twist: { d: 'the hook, the hook with a twist, contrast, then the hook to finish', bars: ['A', 'V', 'B', 'A'] },
  };
  const AI_ROLE = {
    A: 'The hook', A2: 'The hook again', V: 'The hook with a twist', S: 'Sequence', F: 'Fragment', B: 'Contrast', R: 'The answer', E: 'The ending', rest: 'Rest',
  };
  /* ----- scales chosen from your words ----- */
  const AI_SCALEBOOK = {
    ionian: { n: 'major scale (Ionian)', iv: MAJ, q: 'major', why: 'bright and stable, the home of most happy tunes', studio: 'Major (Ionian)', progs: [['I', 'V', 'vi', 'IV'], ['I', 'IV', 'V', 'I'], ['I', 'vi', 'IV', 'V']] },
    majpent: { n: 'major pentatonic', iv: [0, 2, 4, 7, 9], q: 'major', why: 'five notes with no half steps, so nothing clashes: open, sunny and easy to sing', studio: 'Major pentatonic', progs: [['I', 'IV', 'I', 'V'], ['I', 'vi', 'IV', 'V'], ['I', 'V', 'vi', 'IV']] },
    lydian: { n: 'Lydian', iv: [0, 2, 4, 6, 7, 9, 11], q: 'major', ch: 6, why: 'a major scale with a raised 4th: dreamy, bright and floating, often used in film scores', studio: 'Lydian', progs: [['I', 'II', 'I', 'II'], ['Imaj7', 'II', 'vii', 'Imaj7'], ['I', 'II', 'iii', 'II']] },
    mixolydian: { n: 'Mixolydian', iv: [0, 2, 4, 5, 7, 9, 10], q: 'major', ch: 10, why: 'a major scale with a flat 7th: a bluesy edge, heard in rock and Irish folk', studio: 'Mixolydian', progs: [['I', '♭VII', 'IV', 'I'], ['I', 'v', '♭VII', 'I'], ['I', '♭VII', 'I', 'IV']] },
    aeolian: { n: 'natural minor (Aeolian)', iv: NMIN, q: 'minor', why: 'the plain minor scale: melancholic and sad', studio: 'Natural minor (Aeolian)', progs: [['i', '♭VI', '♭VII', 'i'], ['i', 'iv', '♭VII', '♭III'], ['i', '♭VII', '♭VI', '♭VII']] },
    minpent: { n: 'minor pentatonic', iv: [0, 3, 5, 7, 10], q: 'minor', why: 'five notes, the guitarist’s home: strong and bluesy, with no clashing half steps', studio: 'Minor pentatonic', progs: [['i', 'iv', 'i', 'v'], ['i', '♭VII', 'iv', 'i']] },
    dorian: { n: 'Dorian', iv: [0, 2, 3, 5, 7, 9, 10], q: 'minor', ch: 9, why: 'a minor scale with a bright 6th: brighter than natural minor, often called wistful', studio: 'Dorian', progs: [['i', 'IV', 'i', 'IV'], ['i7', 'IV7', 'i7', 'IV7'], ['i', 'ii', '♭III', 'IV']] },
    phrygian: { n: 'Phrygian', iv: [0, 1, 3, 5, 7, 8, 10], q: 'minor', ch: 1, why: 'a minor scale with a flat 2nd: the darker minor, for tension and foreboding (and flamenco)', studio: 'Phrygian', progs: [['i', '♭II', 'i', '♭II'], ['i', '♭II', '♭III', '♭II'], ['i', '♭II', '♭vii', 'i'], ['i', '♭II', 'iv', 'i']] },
    harmonic: { n: 'harmonic minor', iv: [0, 2, 3, 5, 7, 8, 11], q: 'minor', ch: 11, why: 'minor with a raised 7th: it pulls hard into home, and the wide step from the ♭6 to the 7 sounds old-world and mysterious', studio: 'Harmonic minor', progs: [['i', 'iv', 'V', 'i'], ['i', '♭VI', 'V', 'i'], ['i', 'iv', '♭VI', 'V']] },
    melodic: { n: 'melodic minor', iv: [0, 2, 3, 5, 7, 9, 11], q: 'minor', why: 'minor with a raised 6th and 7th: smooth, jazzy and bittersweet', studio: 'Melodic minor', progs: [['i', 'IV', 'V', 'i'], ['i', 'ii', 'V', 'i']] },
    phrygdom: { n: 'Phrygian dominant', iv: [0, 1, 4, 5, 7, 8, 10], q: 'major', ch: 1, why: 'a flat 2nd with a major 3rd: the Spanish and Middle Eastern sound, the fifth mode of harmonic minor', studio: 'Phrygian dominant', progs: [['I', '♭II', 'I', '♭II'], ['I', '♭II', '♭vii', 'I'], ['I', '♭II', 'iv', 'I']] },
    dblharm: { n: 'double harmonic', iv: [0, 1, 4, 5, 7, 8, 11], q: 'major', ch: 1, why: 'two wide steps (♭2 to 3 and ♭6 to 7): the sound often called “Arabic”, and India’s raga Bhairav', studio: 'Phrygian dominant', progs: [['I', '♭II', 'I', '♭II'], ['I', '♭II', 'iv', 'I']] },
    hirajoshi: { n: 'Hirajoshi', iv: [0, 2, 3, 7, 8], q: 'minor', why: 'a five-note scale from Japanese koto tuning: spare, still and haunting', studio: 'Natural minor (Aeolian)', progs: [['i', '♭VI', 'i', '♭VI'], ['i', 'i', '♭VI', 'i']] },
    hungarian: { n: 'Hungarian minor', iv: [0, 2, 3, 6, 7, 8, 11], q: 'minor', ch: 6, why: 'minor with a raised 4th and 7th: dramatic, with two wide steps (also called “gypsy minor”)', studio: 'Harmonic minor', progs: [['i', 'V', 'i', 'V'], ['i', '♭VI', 'V', 'i']] },
    blues: { n: 'blues scale', iv: [0, 3, 5, 6, 7, 10], q: 'minor', why: 'the minor pentatonic plus the blue ♭5', studio: 'Blues', progs: [['i7', 'iv7', 'i7', 'v7']] },
  };
  const AI_SCALE_SRC = {
    modes: ['Native Instruments: the moods of the modes', 'https://blog.native-instruments.com/music-modes/'],
    phrygdom: ['Phrygian dominant scale (Wikipedia)', 'https://en.wikipedia.org/wiki/Phrygian_dominant_scale'],
    dblharm: ['Double harmonic scale (Wikipedia)', 'https://en.wikipedia.org/wiki/Double_harmonic_scale'],
    hirajoshi: ['Hirajōshi scale (Wikipedia)', 'https://en.wikipedia.org/wiki/Hiraj%C5%8Dshi_scale'],
    hungarian: ['Hungarian minor scale (Wikipedia)', 'https://en.wikipedia.org/wiki/Hungarian_minor_scale'],
    yamaha: ['Yamaha: major and minor pentatonic scales', 'https://hub.yamaha.com/guitars/g-how-to/a-guitarists-guide-to-major-and-minor-pentatonic-scales'],
    minor: ['Open Music Theory: minor scales', 'https://viva.pressbooks.pub/openmusictheory/chapter/minor-scales/'],
  };
  const AI_SCALE_SRCOF = { ionian: 'modes', lydian: 'modes', mixolydian: 'modes', aeolian: 'modes', dorian: 'modes', phrygian: 'modes', majpent: 'yamaha', minpent: 'yamaha', blues: 'yamaha', harmonic: 'minor', melodic: 'minor', phrygdom: 'phrygdom', dblharm: 'dblharm', hirajoshi: 'hirajoshi', hungarian: 'hungarian' };
  // a scale named outright
  const AI_SCALE_NAMED = [
    ['phrygdom', /phrygian dominant|freygish|hijaz/], ['dblharm', /double harmonic|byzantine/], ['hungarian', /hungarian minor|gypsy minor/], ['hirajoshi', /hirajoshi|hirajōshi/],
    ['melodic', /melodic minor/], ['harmonic', /harmonic minor/], ['phrygian', /phrygian/], ['mixolydian', /mixolydian/], ['lydian', /(?<!mixo)lydian/], ['dorian', /dorian/],
    ['blues', /blues scale/], ['majpent', /major pentatonic|pentatonic major/], ['minpent', /minor pentatonic|pentatonic minor/], ['aeolian', /aeolian|natural minor/], ['ionian', /ionian|major scale/],
  ];
  // words that suggest a sound: the scales that give it, best first
  const AI_SCALE_MOODS = [
    [/spanish|flamenco|bullfight|matador/, ['phrygdom', 'phrygian'], 'Spanish'],
    [/arabic|arabian|middle[- ]east|egypt|belly ?danc|snake|desert|bollywood|indian|raga|persian/, ['dblharm', 'phrygdom'], 'Middle Eastern'],
    [/japanese|japan|koto|zen|samurai|ninja|temple/, ['hirajoshi', 'minpent'], 'Japanese'],
    [/gypsy|romani|hungarian/, ['hungarian', 'harmonic'], 'gypsy'],
    [/mysterious|spooky|haunt|gothic|vampire|baroque|classical|ancient|old-world/, ['harmonic', 'phrygian', 'aeolian'], 'mysterious'],
    [/dark|sinister|evil|menac|foreboding|tense|tension|horror|scary|creepy|ominous|villain/, ['phrygian', 'harmonic', 'aeolian'], 'dark'],
    [/dream|magic|float|ethereal|wonder|fantasy|heaven|cinematic|movie|film|fairy|outer space|cosmic|galaxy|stars/, ['lydian', 'majpent', 'dorian'], 'dreamy'],
    [/celtic|irish|scottish|sea shanty|shanty|bagpipe/, ['mixolydian', 'dorian'], 'Celtic'],
    [/bittersweet|wistful|nostalg|cool|lo-?fi|chill|santana|mellow|jazzy/, ['dorian', 'melodic', 'majpent'], 'bittersweet'],
    [/bluesy|gritty|dirty|swagger/, ['blues', 'mixolydian', 'minpent'], 'bluesy'],
    [/chinese|oriental|kids|children|nursery|folk song|simple melody/, ['majpent', 'ionian'], 'simple'],
    [/sad|melanch|lonely|heartbreak|cry|tragic|grief|epic|rain/, ['aeolian', 'minpent', 'harmonic', 'dorian'], 'sad'],
    [/happy|joy|bright|uplift|hopeful|positive|cheer|sunny|summer|playful/, ['majpent', 'ionian', 'lydian', 'mixolydian'], 'happy'],
  ];
  const aiPcsOf = (iv, key) => iv.map((i) => (key + i) % 12);
  // how well a scale fits the chords: the share of bars whose chord tones are all in the scale
  function aiScaleFit(iv, key, bars) {
    if (!bars.length) return 1;
    const set = new Set(aiPcsOf(iv, key));
    return bars.filter((b) => b.tones.every((t) => set.has(t.pc))).length / bars.length;
  }
  // which scale to improvise in: a scale you named; a style's own scale; a scale for the mood; or one that fits your chords
  function aiPickScale(text, o, key, bars, opts) {
    const t = ' ' + String(text || '').toLowerCase() + ' ';
    const ownChords = !!(opts && opts.own);
    const hist = (opts && opts.hist) || [];
    const minorKey = ownChords && opts && opts.minor != null ? opts.minor : IM_MINORISH.includes(IM.scale);
    const named = AI_SCALE_NAMED.find(([, re]) => re.test(t));
    if (named) {
      const id = named[0], sc = AI_SCALEBOOK[id];
      const fit = ownChords ? 1 : aiScaleFit(sc.iv, key, bars);
      return { id, sc, how: 'asked', word: named[0], fit, needOwn: !ownChords && fit < 0.75 };
    }
    if (o.style && AI_STYLES[o.style]) return { id: null, how: 'style' };
    const mood = AI_SCALE_MOODS.find(([re]) => re.test(t));
    const lastScale = hist[0] && hist[0].scale;
    const again = !!(opts && opts.again);
    const fitOf = (id) => (ownChords ? 1 : aiScaleFit(AI_SCALEBOOK[id].iv, key, bars));
    if (mood) {
      let list = mood[1].slice();
      // with your own chords: the scales that fit them; for exotic sounds, chords are written to fit the scale instead
      const exotic = ['Spanish', 'Middle Eastern', 'Japanese', 'gypsy'].includes(mood[2]);
      if (!ownChords && !exotic) {
        const full = list.filter((id) => fitOf(id) >= 0.75);
        // none fits every chord: the first that fits some of them is used on those bars, the key's scale on the rest
        if (!full.length) { const part = [mood[1][0]].find((id) => fitOf(id) >= 0.25 && AI_SCALEBOOK[id].q === (minorKey ? 'minor' : 'major')); if (part) return { id: part, sc: AI_SCALEBOOK[part], how: 'mood', word: mood[2], fit: fitOf(part), partial: true, needOwn: false }; }
        list = full;
      }
      if (ownChords && opts && opts.minor != null) { const q = list.filter((id) => (AI_SCALEBOOK[id].q === 'minor') === opts.minor); if (q.length) list = q; }
      if (list.length) {
        let id = list[0];
        // another take of the same words can try the next scale that gives the same mood
        if (again && list.length > 1 && lastScale === id && (opts.rnd ? opts.rnd() : Math.random()) < 0.5) id = list[1];
        return { id, sc: AI_SCALEBOOK[id], how: 'mood', word: mood[2], fit: fitOf(id), needOwn: !ownChords && fitOf(id) < 0.75 };
      }
    }
    // no scale words: the scales that fit the chords, a different one now and then
    const pool = (minorKey ? ['aeolian', 'minpent', 'dorian', 'harmonic'] : ['ionian', 'majpent', 'mixolydian', 'lydian']).filter((id) => fitOf(id) >= 0.75);
    const wanted = mood ? mood[1].map((id) => AI_SCALEBOOK[id].n) : null;
    if (!pool.length) return { id: null, how: 'studio', word: mood ? mood[2] : '', wanted };
    const r = opts && opts.rnd ? opts.rnd() : 0.5;
    let id = pool[0];
    if (pool.length > 1 && (r < 0.45 || (again && lastScale === id))) id = pool[1 + Math.floor((opts && opts.rnd ? opts.rnd() : 0) * (pool.length - 1))];
    return { id, sc: AI_SCALEBOOK[id], how: 'fits', word: mood ? mood[2] : '', wanted, fit: fitOf(id), needOwn: false };
  }
  // a better random source than the old one: different seeds give unrelated takes
  function aiRng(seed) {
    let a = (seed >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // how alike two takes feel: same first-bar rhythm, same up/down shape, same register, same form, hook shape and rhythm
  function aiFeel(a, b) {
    if (!a || !b) return 0;
    let k = 0;
    if (a.rh1 === b.rh1) k += 1;
    if (a.form === b.form) k += 0.6;
    if (a.shape === b.shape) k += 0.6;
    if (a.cell === b.cell) k += 0.6;
    if (Math.abs(a.mean - b.mean) <= 2) k += 0.6;
    let same = 0; const n = Math.min(a.cont.length, b.cont.length, 12); for (let i = 0; i < n; i++) if (a.cont[i] === b.cont[i]) same++;
    if (n) k += same / n;
    return k / 4.4;
  }
  function aiSig(notes, X, picks) {
    const b0 = X.span[0];
    const rh1 = notes.filter((n) => n.step < b0.start + b0.steps).map((n) => (n.step - b0.start) + ':' + n.len).join(',');
    const cont = []; for (let i = 1; i < notes.length; i++) cont.push(Math.sign(notes[i].midi - notes[i - 1].midi));
    const mean = notes.reduce((s, n) => s + n.midi, 0) / Math.max(1, notes.length);
    return Object.assign({ rh1, cont, mean }, picks);
  }
  // how catchy: repeated rhythms, mostly steps with one distinctive leap or repeated note, some syncopation, a singable range, one high point, a home ending
  function aiCatchy(notes, X) {
    if (notes.length < 2) return 0;
    const barOf = (n) => { const bi = X.span.findIndex((b) => n.step >= b.start && n.step < b.start + b.steps); return bi < 0 ? 0 : bi; };
    const by = {};
    notes.forEach((n) => { const bi = barOf(n); (by[bi] = by[bi] || []).push((n.step - X.span[bi].start) + ':' + n.len); });
    const pats = Object.values(by).map((x) => x.join(','));
    const rep = pats.filter((x, i) => pats.some((y, j) => j !== i && y === x)).length / Math.max(1, pats.length);
    let s = pats.length >= 2 ? Math.min(1, rep / 0.5) : 0.6;
    let st = 0, leapBack = 0, same = 0, sync = 0;
    for (let i = 1; i < notes.length; i++) {
      const d = notes[i].midi - notes[i - 1].midi;
      if (Math.abs(d) <= 2) st++;
      if (d === 0) same++;
      const nx = notes[i + 1];
      if (Math.abs(d) >= 4 && Math.abs(d) <= 9 && nx && Math.abs(nx.midi - notes[i].midi) <= 2 && Math.sign(nx.midi - notes[i].midi) !== Math.sign(d)) leapBack++;
    }
    notes.forEach((n) => { if ((n.step - X.span[barOf(n)].start) % (2 * X.g) !== 0) sync++; });
    const sr = st / (notes.length - 1);
    s += sr >= 0.5 && sr <= 0.88 ? 1 : 0.4;
    s += leapBack ? 0.6 : 0;
    s += same ? 0.3 : 0;
    const sf = sync / notes.length;
    s += sf > 0.08 && sf < 0.6 ? 0.5 : 0.1;
    const hi = Math.max.apply(null, notes.map((n) => n.midi)), lo = Math.min.apply(null, notes.map((n) => n.midi));
    s += hi - lo <= (X.wide ? 19 : 14) ? 0.5 : 0;
    const ti = notes.findIndex((n) => n.midi === hi) / notes.length;
    s += ti > 0.2 && ti < 0.85 ? 0.4 : 0;
    if (notes[notes.length - 1].midi % 12 === X.key) s += 0.3;
    return s;
  }
  function aiImprovise(text, seed, opts) {
    opts = opts || {};
    const o = aiParse(text);
    const bars = imBars();
    if (!bars.length) return null;
    const hist = opts.hist || [];
    const rnd0 = aiRng(seed * 2654435761);
    const from = Math.min(o.from, bars.length - 1);
    const count = Math.max(1, Math.min(bars.length - from, opts.all ? bars.length - from : o.bars || (o.all || o.peak ? bars.length - from : Math.min(4, bars.length - from))));
    const span = bars.slice(from, from + count);
    const g = IM.grid / 2;
    const key = IM.key;
    const blues = o.style === 'blues' || (IM.backing === 'blues' && !o.style);
    const ST = AI_STYLES[o.style] || null;
    const mode0 = (IM.backing === 'ai' && IM.aiMode) ? IM.aiMode : (IM_MINORISH.includes(IM.scale) ? 'minor' : 'major');
    // the scale: the one chosen with the chords (opts.scale), or chosen now
    const pk = opts.scale !== undefined ? opts.scale : aiPickScale(text, o, key, span, { hist, again: opts.again, rnd: rnd0, own: IM.backing === 'ai' });
    const usePick = pk && pk.sc && (pk.how === 'asked' || !ST);
    if (usePick && pk.how === 'asked') o.heard.push(pk.sc.n);
    else if (usePick && pk.how === 'mood' && !o.heard.includes(pk.word)) o.heard.push(pk.word);
    const basePcs = ST && ST.scale ? ST.scale(key, mode0, o) : imScalePcs().map((n) => n.pc);
    const spcs = new Set(usePick ? aiPcsOf(pk.sc.iv, key) : basePcs);
    const partial = usePick && pk.partial;
    const partBars = [];
    if (blues && !(usePick && pk.how === 'asked')) [3, 6, 10].forEach((i) => spcs.add((key + i) % 12));   // the blue notes
    const info = span.map((b) => {
      const tones = b.tones.map((t) => t.pc), root = tones[0];
      const lab = (re) => { const t = b.tones.find((x) => re.test(x.label || '')); return t ? t.pc : null; };
      const fitsPick = !partial || tones.every((t) => spcs.has(t));
      if (partial && fitsPick) partBars.push(b.name);
      const allowed = new Set([...(ST && ST.chordScale && !usePick ? aiChordScale(b, key) : fitsPick ? spcs : basePcs), ...tones]);
      // notes that rub against this chord come out (see version 2), and with a chosen scale, any scale note a half step from a chord tone the scale lacks
      const rel = (i) => (root + i) % 12, hasT = (i) => tones.includes(rel(i));
      const bluesy = (blues && !usePick) || ['rock', 'country', 'funk', 'metal'].includes(o.style);
      if (hasT(4) && !bluesy) allowed.delete(rel(3));
      if (hasT(3) && !hasT(4)) allowed.delete(rel(4));
      if (hasT(11)) allowed.delete(rel(10));
      if (hasT(10) && o.style !== 'jazz') allowed.delete(rel(11));
      const borrowed = [];
      if (usePick && fitsPick) tones.forEach((t) => { if (!spcs.has(t)) { borrowed.push(t); [1, 11].forEach((d) => { const x = (t + d) % 12; if (!tones.includes(x)) allowed.delete(x); }); } });
      tones.forEach((t) => allowed.add(t));
      return { b, tones, root, third: lab(/^b?3$/), seventh: lab(/^(b7|7|bb7)$/), allowed, borrowed, fitsPick };
    });
    const center0 = Math.max(58, Math.min(76, 66 + o.reg * 7 + (o.mood < 0 ? -2 : o.mood > 0 ? 2 : 0)));
    const X = { o, ST, info, span, count, g, key, blues, from, wide: o.style === 'metal' || o.style === 'jazz' || o.style === 'jpop', mode0, center0 };
    // write several takes and keep the catchiest that is also unlike your last ones
    const K = opts.k || 4;
    let best = null;
    for (let c = 0; c < K; c++) {
      const cand = aiCompose(X, (seed * 7919 + c * 104729) >>> 0, hist);
      if (!cand.notes.length) continue;
      cand.fixed = aiRepair(cand.notes, { info, span, key, blues: blues && !(usePick && pk.how === 'asked'), LO: cand.LO, HI: cand.HI, g, o });
      cand.sig = aiSig(cand.fixed.notes, X, cand.picks);
      const sameAs = hist.slice(0, 3).reduce((m, h) => Math.max(m, aiFeel(cand.sig, h)), 0);
      cand.score = aiCatchy(cand.fixed.notes, X) - 2.5 * sameAs - (cand.fixed.issues.length ? 20 : 0);
      if (!best || cand.score > best.score) best = cand;
    }
    if (!best) return null;
    const fixed = best.fixed, form = best.plan, metas = best.metas;
    const nm = (m) => imNames()[((m % 12) + 12) % 12];
    const degOf = (m, bi) => AI_DEG[((m % 12) - info[bi].root + 12) % 12];
    // explain each bar from the notes it really has
    const expl = [];
    let before = null;
    form.forEach((f, k) => {
      const b = info[k].b, m = metas[k];
      const own = fixed.notes.filter((n) => n.step >= b.start && n.step < b.start + b.steps);
      if (f.role === 'rest' || !m || !own.length) { expl.push({ bar: from + k, chord: b.name, tech: 'rest', text: 'Rest: a breath between phrases. A rest before the hook makes it land harder (Berklee).' }); return; }
      const first = own[0].midi, last = own[own.length - 1].midi, pen = own.length > 1 ? own[own.length - 2].midi : null, pen2 = own.length > 2 ? own[own.length - 3].midi : null;
      const isT = (x) => info[k].tones.includes(x % 12);
      let t = AI_ROLE[m.role] + ': ' + m.what + '.';
      if (!m.exact) t += ` It starts on ${nm(first)}${isT(first) ? ' (the ' + degOf(first, k) + ' of ' + b.name + ')' : ''}.`;
      if (before !== null && (info[k].third === first % 12 || info[k].seventh === first % 12) && Math.abs(first - before) <= 2 && k && info[k - 1].b.name !== b.name) t += ` ${nm(first)} is a guide tone (the ${degOf(first, k)} of ${b.name}), ${first === before ? 'held over the change' : 'only a ' + (Math.abs(first - before) === 1 ? 'half' : 'whole') + ' step from the note before'}.`;
      if (pen !== null && pen2 !== null && pen2 > last && pen === last - 1 && pen2 - last <= 2) t += ` ${nm(pen2)} and ${nm(pen)} enclose ${nm(last)}: a note above, a half step below, then the target.`;
      else if (pen !== null && Math.abs(pen - last) === 1 && !info[k].allowed.has(pen % 12)) t += ` ${nm(pen)} is a chromatic approach note, a half step ${pen < last ? 'below' : 'above'} ${nm(last)}, sliding into it.`;
      if (X.blues && own.some((n) => ((n.midi - key) % 12 + 12) % 12 === 6)) t += ' The blue note (♭5) slips in on the way down.';
      if (m.arp && own.length >= 3 && own.every((n) => isT(n.midi))) t += ' It runs through the notes of ' + b.name + ' itself, an arpeggio.';
      if (m.pedal && own.filter((n) => n.midi === own[0].midi).length >= 3) t += ' It keeps coming back to one pedal note between the others.';
      if (m.slide && own.some((n, j) => j && ((n.midi - info[k].root) % 12 + 12) % 12 === 4 && own[j - 1].midi === n.midi - 1)) t += ' The ♭3 slides into the 3rd, the country move.';
      if (m.turn && own.length >= 3 && own[own.length - 1].midi === own[own.length - 3].midi && own[own.length - 2].midi > own[own.length - 1].midi) t += ' It ends with a little turn around the last note, like the khran ornament in Thai singing.';
      if (partial && !info[k].fitsPick && k && info[k - 1].fitsPick) t += ` ${b.name} does not fit the ${pk.sc.n}, so this bar uses the key’s own scale.`;
      if (usePick && info[k].borrowed.length && own.some((n) => info[k].borrowed.includes(n.midi % 12))) t += ` ${b.name} has ${info[k].borrowed.map((x) => nm(x)).join(' and ')}, which the ${pk.sc.n} lacks, so here the line takes ${info[k].borrowed.length > 1 ? 'those notes' : 'that note'} from the chord.`;
      if (m.cad === 'full' && last % 12 === key) t += ` Full cadence: ${pen !== null && Math.abs(pen - last) <= 2 ? nm(pen) + ' steps to ' : 'it lands on '}${nm(last)}, the key note, like the end of a sentence.`;
      else if (m.cad === 'full') t += ` It lands on ${nm(last)}${isT(last) ? ', the ' + degOf(last, k) + ' of ' + b.name : ''}.`;
      else if (m.cad === 'half') t += ` Half cadence: it stops on ${nm(last)}${isT(last) ? ' (the ' + degOf(last, k) + ' of ' + b.name + ')' : ''}, not the key note, so it sounds like a question.`;
      expl.push({ bar: from + k, chord: b.name, tech: m.role, text: t });
      before = last;
    });
    expl.sort((a, b) => a.bar - b.bar);
    const scaleName = usePick ? imNames()[key] + ' ' + pk.sc.n : null;
    let scaleWhy = '';
    if (usePick) {
      if (pk.how === 'asked') scaleWhy = `you asked for it: ${pk.sc.why}`;
      else if (pk.how === 'mood') scaleWhy = `for “${pk.word}”: ${pk.sc.why}` + (partial ? `. It is used over ${[...new Set(partBars)].join(' and ')}, where it fits; the other chords keep the ${imNames()[key]} ${IM.scale.replace(/ \(.*\)$/, '').toLowerCase()} scale` : '');
      else if (pk.wanted && pk.word) scaleWhy = `it fits your chords. For “${pk.word}” I would use the ${pk.wanted.slice(0, 2).join(' or the ')}, but ${pk.wanted.length > 1 ? 'they clash' : 'it clashes'} with these chords, so the mood comes from the shape and the register instead. Choose “Make a progression for me” to hear the full ${pk.word} sound`;
      else scaleWhy = `it fits your chords: ${pk.sc.why}`;
    }
    const out = {
      o, notes: fixed.notes.map((n) => ({ step: n.step, len: n.len, midi: n.midi, v: n.v })), expl, from, count, span, form: form.map((f) => f.role), issues: fixed.issues, repairs: fixed.repairs,
      style: ST ? { id: o.style, name: ST.name, desc: ST.desc, src: ST.src, scale: (() => { if (usePick) return scaleName; const sn = AI_SCALE_NAME[o.style] ? AI_SCALE_NAME[o.style](mode0, o) : ''; return /^a scale/.test(sn) ? sn : 'the ' + imNames()[key] + ' ' + sn; })() } : null,
      scaleName, scaleWhy, scaleSrc: usePick ? AI_SCALE_SRC[AI_SCALE_SRCOF[pk.id]] : null, scaleId: usePick ? pk.id : null,
      formName: AI_FORMS[best.picks.form] ? AI_FORMS[best.picks.form].d : best.picks.form === 'blues' ? 'the blues AAB: a line, the same line over the IV chord, then an answer' : '',
      hookName: AI_SHAPES[best.picks.shape] ? AI_SHAPES[best.picks.shape].d : '',
      sig: Object.assign({}, best.sig, { scale: usePick ? pk.id : null }),
      score: +best.score.toFixed(2),
    };
    out.tips = aiTips(o, out);
    return out;
  }
  // one take: pick a hook (rhythm + shape), a form and a register, then write each bar
  function aiCompose(X, seed, hist) {
    const { o, ST, info, count, g, key, center0 } = X;
    const rnd = aiRng(seed);
    const pick = (a) => a[Math.floor(rnd() * a.length)];
    // weighted choice that steers away from what your last takes used
    const recent = (k) => hist.slice(0, 3).map((h) => h && h[k]);
    const wpick = (names, k, bias) => {
      const u = recent(k);
      const w = names.map((n) => (u[0] === n ? 0.04 : u.includes(n) ? 0.3 : 1) * (bias && bias[n] !== undefined ? bias[n] : 1));
      let r = rnd() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < names.length; i++) { r -= w[i]; if (r <= 0) return names[i]; }
      return names[names.length - 1];
    };
    // how busy: from your words, or chosen
    let dens = o.energy >= 1 ? 'busy' : o.energy < 0 ? 'sparse' : null;
    if (o.space > 0) dens = 'sparse';
    if (!dens) dens = wpick(['medium', 'sparse', 'busy'], 'dens', { medium: 1.4, sparse: 0.55, busy: ST ? 0.8 : 0.45 });
    // the hook's rhythm: the style's own cells (its lesson's rhythms), or the general ones
    let cells = Object.assign({}, AI_CELLS[dens]);
    if (ST && ST.rh) {
      const sp = ST.rh(IM.grid);
      const own = {}; sp.forEach((r, i) => { own['st' + i] = r; });
      const keepGeneral = ['pop', 'rock', 'country', 'blues', 'lukthung', 'jpop'].includes(o.style);
      if (o.energy < 0) { cells = Object.assign({}, AI_CELLS.sparse); sp.forEach((r, i) => { if (r.length <= 4) cells['st' + i] = r; }); }
      else if (o.energy > 0) { cells = {}; sp.slice().sort((a, b) => b.length - a.length).slice(0, 2).forEach((r) => { cells['st' + sp.indexOf(r)] = r; }); if (keepGeneral) Object.assign(cells, AI_CELLS.busy); }
      else cells = keepGeneral ? Object.assign(own, AI_CELLS.medium) : own;
    }
    const cellNames = Object.keys(cells);
    const cell = wpick(cellNames, 'cell', ST ? Object.fromEntries(cellNames.map((n) => [n, /^st/.test(n) ? 2.5 : 1])) : null);
    const hookRh = cells[cell].map((x) => x.slice());
    // the hook's shape
    const bias = Object.assign({}, AI_SHAPE_BIAS[o.style] || {}, o.mood < 0 ? AI_SHAPE_BIAS.sad : o.mood > 0 ? AI_SHAPE_BIAS.happy : {}, o.reg > 0 && o.energy < 0 ? AI_SHAPE_BIAS.dreamy : {});
    if (o.motif) { bias.repeat = (bias.repeat || 1) * 2; bias.echo = (bias.echo || 1) * 2; }
    const shape = wpick(Object.keys(AI_SHAPES), 'shape', bias);
    const SH = AI_SHAPES[shape];
    const dir = o.contour !== 0 ? o.contour : (rnd() < 0.55 ? 1 : -1);
    const big = [...info[0].allowed].length >= 7;
    const hookSteps = SH.f(hookRh.length, dir, big ? 4 : 3);
    // the register: from your words, otherwise a different height from your last take
    const regs = { low: -4, mid: 0, high: 4 };
    const reg = o.reg ? (o.reg > 0 ? 'high' : 'low') : wpick(['mid', 'low', 'high'], 'reg', { mid: 1.2, low: 0.8, high: 0.8 });
    const center = Math.max(56, Math.min(78, center0 + regs[reg]));
    let LO = Math.max(48, center - 10), HI = Math.min(88, center + 11);
    if (ST && ST.range) { LO = Math.max(LO, center - 7); HI = Math.min(HI, LO + ST.range); }
    const pool = (bi) => { const out = []; for (let m = LO; m <= HI; m++) if (info[bi].allowed.has(m % 12)) out.push(m); return out; };
    const tonesIn = (bi) => { const out = []; for (let m = LO; m <= HI; m++) if (info[bi].tones.includes(m % 12)) out.push(m); return out; };
    const near = (list, m) => (list.length ? list.reduce((a, x) => (Math.abs(x - m) < Math.abs(a - m) ? x : a), list[0]) : m);
    // the form, bar by bar
    const blues12 = X.blues && count === 12 && IM.backing === 'blues' && X.from === 0;
    let form;
    const plan = [];
    const lastCad = o.contour > 0 ? 'half' : 'full';
    if (blues12) {
      form = 'blues';
      // the blues AAB: a line over I, the same line over IV, then an answer (Berklee's riff blues, the 12-bar lyric form)
      const fill = o.space < 0 || o.energy > 0 ? 'R' : 'rest';
      ['A', 'E', fill, 'rest', 'A', 'E', fill, 'rest', 'B', 'F', 'E', 'rest'].forEach((r, i) => plan.push({ role: r, cad: i === 1 || i === 5 ? 'half' : i === 10 ? lastCad : null }));
    } else if (count <= 3) {
      form = count === 1 ? 'one' : pick(count === 2 ? ['AE', 'AR', 'AV'] : ['AAE', 'ABE', 'ARE', 'AVE']);
      const rs = count === 1 ? ['A'] : form.split('');
      rs.forEach((r, i) => plan.push({ role: r, cad: i === rs.length - 1 ? lastCad : (count === 3 && i === 1 ? 'half' : count === 2 ? null : null) }));
      if (count === 2) plan[0].cad = 'half';
    } else {
      const fb = { aaba: 1, abac: 1, aaab: 0.8, sentence: 1, callresp: 0.8, abab: 0.9, space: o.space > 0 ? 4 : 0.25, twist: 1 };
      if (o.qa) { fb.callresp = 5; fb.abac = 4; }
      if (o.motif) { fb.aaab = 4; fb.aaba = 3; }
      if (o.space < 0) fb.space = 0;
      if (o.peak) { fb.sentence = 3; fb.abab = 2; }
      if (ST && ST.motif >= 0.7) fb.aaab = (fb.aaab || 1) * 2;
      form = wpick(Object.keys(AI_FORMS), 'form', fb);
      for (let u = 0; u < count; u += 4) {
        const n = Math.min(4, count - u), last = u + 4 >= count;
        // later groups: the same form again (like a second verse) or another, with the hook coming back
        const fm = u === 0 || rnd() < 0.55 ? form : pick(Object.keys(AI_FORMS).filter((x) => x !== 'space' || o.space > 0));
        const F = AI_FORMS[fm];
        const unit = F.bars.slice(0, n).map((r, i) => ({ role: r, cad: i === 3 ? (last ? lastCad : 'half') : F.half === i ? 'half' : null }));
        if (n < 4) { unit[n - 1] = { role: n === 1 ? 'A' : 'E', cad: last ? lastCad : 'half' }; }
        if (last && unit[unit.length - 1].role === 'B') unit[unit.length - 1].role = 'E';
        if (o.space > 0 && fm !== 'space' && n === 4 && rnd() < 0.6) unit[2] = { role: 'rest', cad: null };
        unit.forEach((x) => plan.push(x));
      }
    }
    // the plan's high point: about two thirds of the way (OMT and Berklee)
    const climaxBar = count > 2 ? Math.min(count - 1, Math.round((count - 1) * 0.66)) : count - 1;
    const refl = (x, n) => { const top = n - 1; let y = x; for (let q = 0; q < 4 && (y < 0 || y > top); q++) y = y < 0 ? -y : 2 * top - y; return Math.max(0, Math.min(top, y)); };
    const notes = [], metas = [];
    let H = null, prev = near(tonesIn(0), center), lastEnd = null;
    plan.forEach((pl, k) => {
      if (pl.role === 'rest') return;
      const b = info[k].b, P = pool(k), T = tonesIn(k);
      const bar8 = Math.round(b.steps / g);
      let role = pl.role;
      if (role === 'A' && H) role = 'A2';
      if (!H && role !== 'A') role = 'A';   // the first bar that plays is the hook
      let rh = hookRh.map((x) => x.slice()), steps = hookSteps.slice(), what = '', exact = null, arp = !!SH.arp;
      if (role === 'A') what = SH.d;
      else if (role === 'A2') {
        rh = H.rh0.map((x) => x.slice()); steps = H.steps0.slice();
        // the same notes if they fit this chord (every note in its scale, chord tones on the strong beats)
        const ok = H.rh.every(([s]) => s < bar8) && H.pitches.every((m, i) => info[k].allowed.has(m % 12) && (!(H.rh[i][0] % 4 === 0 || H.rh[i][1] >= 3) || info[k].tones.includes(m % 12)));
        if (ok) { exact = H.pitches.slice(); rh = H.rh.map((x) => x.slice()); what = 'note for note, because repeating a hook is what makes it stick'; }
        else what = 'the same rhythm and shape, moved to fit ' + b.name;
      } else if (role === 'V') {
        const kind = pick(['ending', 'displace', 'renote', 'turn']);
        if (kind === 'ending' && steps.length >= 2) { steps[steps.length - 1] -= 2 * dir; what = 'the same start, a new ending'; }
        else if (kind === 'displace' && rh.every(([s]) => s + 1 < bar8)) { rh = rh.map(([s, l]) => [s + 1, l]); what = 'the hook half a beat later, so it lands somewhere new'; }
        else if (kind === 'turn' && steps.length >= 3) { const mi = Math.floor(steps.length / 2); steps[mi] += dir; what = 'an extra turn in the middle'; }
        else { const other = pick(Object.keys(AI_SHAPES).filter((x) => x !== shape && !AI_SHAPES[x].arp)); steps = AI_SHAPES[other].f(rh.length, -dir, big ? 4 : 3); what = 'the hook’s rhythm with new notes'; }
      } else if (role === 'S') { const sh = (o.contour < 0 || k > climaxBar) ? -1 : 1; steps = steps.map((s) => s + sh); what = 'the hook moved one scale step ' + (sh > 0 ? 'higher' : 'lower'); }
      else if (role === 'F') {
        const fr = rh.slice(0, Math.max(2, Math.min(3, Math.ceil(rh.length / 2))));
        const len = fr[fr.length - 1][0] + fr[fr.length - 1][1];
        rh = fr.concat(fr.map(([s, l]) => [s + Math.max(2, len), l]));
        const fs = steps.slice(0, fr.length); steps = fs.concat(fs.map((s) => s + dir));
        what = 'just the start of the hook, twice, pushing toward the ending';
      } else if (role === 'B') {
        // contrast: longer notes against a busy hook, more notes against a slow one, and the other direction (Berklee)
        const other = dens === 'sparse' ? AI_CELLS.medium : AI_CELLS.sparse;
        const nms = Object.keys(other);
        rh = other[pick(nms)].map((x) => x.slice());
        const sh2 = pick(['tag', 'arch', 'climb', 'sigh', 'valley'].filter((x) => x !== shape));
        steps = AI_SHAPES[sh2].f(rh.length, -dir, 3);
        arp = false;
        what = (dens === 'sparse' ? 'more notes' : 'longer notes') + ' going the other way, so the hook stands out when it comes back';
      } else if (role === 'R') { steps = steps.map((s) => -s); what = 'the hook’s rhythm with its shape turned upside down'; }
      else if (role === 'E') {
        const head = rh.slice(0, Math.max(1, Math.min(rh.length - 1, Math.ceil(rh.length / 2))));
        const endAt = head[head.length - 1][0] + head[head.length - 1][1];
        if (bar8 - endAt >= 2) { head.push([endAt, bar8 - endAt]); }
        else head[head.length - 1] = [head[head.length - 1][0], Math.max(head[head.length - 1][1], bar8 - head[head.length - 1][0])];
        steps = steps.slice(0, head.length);
        while (steps.length < head.length) steps.push(steps[steps.length - 1] - dir);
        rh = head;
        what = 'the start of the hook, then a long note to land on';
      }
      rh = rh.filter(([s]) => s < bar8).map(([s, l]) => [s, Math.min(l, bar8 - s)]);
      steps = steps.slice(0, rh.length);
      while (steps.length < rh.length) steps.push(steps[steps.length - 1] || 0);
      if (!rh.length) return;
      // the first note: a chord tone at the planned height (the hook's own height when it comes back)
      const lift = o.peak ? (k / Math.max(1, count - 1) < 0.66 ? (k / Math.max(1, climaxBar)) * 7 - 3 : 4 - (k - climaxBar) * 3)
        : (role === 'B' || role === 'F' || role === 'S') && Math.abs(k - climaxBar) <= 1 ? 3 : o.contour * 2 * (k / Math.max(1, count - 1));
      let target = role === 'A' ? center + lift + (rnd() < 0.5 ? -2 : 2) : ['A2', 'V', 'S', 'R'].includes(role) && H ? H.anchor + (role === 'S' ? 0 : lift * 0.3) : (prev * 2 + center + lift) / 3;
      let anchor = near(T, target);
      const changed = k > 0 && info[k - 1].b.name !== b.name;
      if ((o.style === 'jazz' || o.approach || X.blues || (ST && ST.guide)) && changed && role !== 'A2') {
        const gts = T.filter((m) => m % 12 === info[k].third || m % 12 === info[k].seventh);
        if (gts.length) { const gt = near(gts, prev); if (Math.abs(gt - prev) <= 2) anchor = gt; }
      }
      if (ST && ST.arp && rnd() < ST.arp) arp = true;
      const L0 = arp && T.length >= 3 ? T : P;
      const ai = L0.indexOf(near(L0, anchor));
      let line = exact ? exact.slice() : steps.map((s) => L0[refl(ai + s, L0.length)]);
      const meta = { role, what, cad: pl.cad, exact: !!exact, arp: arp && !exact };
      const rh0 = rh.map((x) => x.slice()), steps0 = steps.slice();
      if (!exact) {
        if (ST && ST.pedal && rnd() < ST.pedal && line.length >= 4) { line = line.map((m, i) => (i % 2 === 0 ? line[0] : m)); meta.pedal = true; }
        // chord tones on the strong beats (beats 1 and 3, and any long note)
        line = line.map((m, i) => { const [s, l] = rh[i]; return (s % 4 === 0 || l >= 3) && !info[k].tones.includes(m % 12) ? near(T, m) : m; });
      }
      // the cadence: a half cadence stops on an unsettled degree, a full cadence steps home
      if (pl.cad) {
        const li = line.length - 1;
        if (pl.cad === 'full') {
          const homes = T.filter((m) => m % 12 === key);
          const home = homes.length ? near(homes, line[li]) : near(T.filter((m) => m % 12 === info[k].root), line[li]) || near(T, line[li]);
          line[li] = home;
          if (li >= 1 && !exact) { const above = P.find((m) => m > home && m - home <= 2), below = [...P].reverse().find((m) => m < home && home - m <= 2); line[li - 1] = (line[li - 1] >= home ? above : below) || above || line[li - 1]; }
        } else {
          const uns = T.filter((m) => [7, 4, 2, 11].includes(((m % 12) - key + 12) % 12));
          const tgt = uns.length ? near(uns, line[li] + (o.contour >= 0 ? 2 : -1)) : near(T.filter((m) => m % 12 !== key), line[li]);
          if (tgt) line[li] = tgt;
        }
      }
      if (!exact) {
        // approach notes and enclosures into the last note (targets land on the beat)
        if ((o.approach || o.style === 'jazz' || (ST && ST.approach && rnd() < 0.6) || (X.blues && rnd() < 0.4)) && line.length >= 3 && rh[rh.length - 1][0] % 2 === 0 && rh[rh.length - 2][1] <= 1) {
          const li = line.length - 1, tgt = line[li];
          if (o.style === 'jazz' && line.length >= 4 && rh[li - 2][1] <= 1 && rnd() < 0.6) { line[li - 2] = P.find((m) => m > tgt && m - tgt <= 2) || tgt + 2; line[li - 1] = tgt - 1; }
          else line[li - 1] = tgt - 1;
        }
        if (X.blues) for (let i = 1; i < line.length; i++) {
          if (((line[i - 1] - key) % 12 + 12) % 12 === 7 && line[i] === line[i - 1] - 2 && rh[i - 1][1] >= 2 && rnd() < 0.7) {
            const [s0, l0] = rh[i - 1];
            rh[i - 1] = [s0, l0 - 1]; rh.splice(i, 0, [s0 + l0 - 1, 1]); line.splice(i, 0, line[i - 1] - 1);
            break;
          }
        }
        if (ST && ST.slide3) for (let i = 1; i < line.length; i++) if (((line[i] - info[k].root) % 12 + 12) % 12 === 4 && rh[i - 1][1] <= 1 && rnd() < 0.7) { line[i - 1] = line[i] - 1; meta.slide = true; break; }
        if (ST && ST.turns && rh.length && rh[rh.length - 1][1] >= 3 && rnd() < 0.75) {
          const li = rh.length - 1, [s0, l0] = rh[li], up = P.find((m) => m > line[li]) || line[li] + 2;
          rh.splice(li, 1, [s0, 1], [s0 + 1, 1], [s0 + 2, l0 - 2]); line.splice(li, 1, line[li], up, line[li]);
          meta.turn = true;
        }
      }
      rh.forEach(([s, l], i) => {
        const m = line[i];
        if (m === undefined) return;
        const st = b.start + Math.round(s * g), len = Math.max(1, Math.min(Math.round(l * g), b.start + b.steps - st));
        notes.push({ step: st, len: (o.style === 'funk' || (ST && ST.short)) ? Math.max(1, Math.round(0.6 * g)) : len, midi: m, v: s === 0 ? 0.95 : s % 2 === 0 ? 0.85 : 0.72, bar: k });
      });
      if (role === 'A' && !H) H = { rh0, steps0, rh: rh.map((x) => x.slice()), pitches: line.slice(), anchor: line[0] };
      prev = line[line.length - 1];
      meta.prevEnd = k ? lastEnd : null;
      lastEnd = prev;
      metas[k] = meta;
    });
    notes.sort((a, b) => a.step - b.step || b.midi - a.midi);
    return { notes, metas, plan, LO, HI, picks: { form, shape, cell, dens, reg } };
  }
  // the rules every idea must pass (and the checker the site's tests run on thousands of ideas)
  function aiCheck(notes, ctx) {
    const issues = [];
    const barOf = (n) => { let bi = ctx.span.findIndex((b) => n.step >= b.start && n.step < b.start + b.steps); return bi < 0 ? 0 : bi; };
    const isBlue = (m) => ctx.blues && [3, 6, 10].includes(((m - ctx.key) % 12 + 12) % 12);
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i], bi = barOf(n), inf = ctx.info[bi], pc = n.midi % 12;
      const b = ctx.span[bi];
      if (n.midi < ctx.LO - 2 || n.midi > ctx.HI + 2) issues.push({ i, code: 'range', msg: 'outside the range' });
      if (n.step + n.len > b.start + b.steps || n.len < 1) issues.push({ i, code: 'bar', msg: 'runs past its bar' });
      if (i && notes[i - 1].step === n.step) issues.push({ i, code: 'overlap', msg: 'two notes at once in a melody' });
      const onBeat = (n.step - b.start) % (2 * ctx.g) === 0 && (n.step - b.start) % (4 * ctx.g) === 0;
      if ((onBeat || n.len >= 3 * ctx.g) && !inf.tones.includes(pc) && !isBlue(n.midi)) {
        const nx = notes[i + 1];
        const resolves = nx && Math.abs(nx.midi - n.midi) <= 2 && inf.tones.includes(nx.midi % 12) && n.len <= ctx.g;
        if (!resolves) issues.push({ i, code: 'strong', msg: 'a strong beat or long note that is not a chord tone' });
      }
      // avoid notes: a half step above a chord tone, held (the 4th over a major chord, the ♭9)
      if (!inf.tones.includes(pc) && inf.tones.some((t) => (pc - t + 12) % 12 === 1) && n.len >= 2 * ctx.g && !isBlue(n.midi)) issues.push({ i, code: 'avoid', msg: 'an avoid note held' });
      // notes outside the chord-scale must be short and move by a half or whole step
      if (!inf.allowed.has(pc)) {
        const nx = notes[i + 1];
        if (n.len > ctx.g || !nx || Math.abs(nx.midi - n.midi) > 2) issues.push({ i, code: 'chromatic', msg: 'a chromatic note that does not resolve by step' });
      }
      if (i) {
        const iv = Math.abs(n.midi - notes[i - 1].midi);
        if (iv > 9 && iv !== 12) issues.push({ i, code: 'leap', msg: 'a leap wider than a 6th' });
        if (iv === 6 || iv === 10 || iv === 11) issues.push({ i, code: 'leapq', msg: 'a tritone or 7th leap' });
        if (i >= 2) { const a = notes[i - 2].midi, p = notes[i - 1].midi; if (Math.abs(p - a) >= 7 && Math.sign(n.midi - p) === Math.sign(p - a) && n.midi !== p) issues.push({ i, code: 'recover', msg: 'a big leap not followed by a step back' }); }
        if (i >= 3 && notes[i - 3].midi === n.midi && notes[i - 2].midi === n.midi && notes[i - 1].midi === n.midi && !(AI_STYLES[ctx.o.style] && AI_STYLES[ctx.o.style].repeatOK)) issues.push({ i, code: 'repeat', msg: 'the same note four times' });
      }
    }
    // one high point
    const top = Math.max.apply(null, notes.map((n) => n.midi));
    const tops = notes.filter((n) => n.midi === top).length;
    if (notes.length >= 8 && tops > Math.max(3, Math.ceil(ctx.span.length / 2) + 1)) issues.push({ i: notes.findIndex((n) => n.midi === top), code: 'climax', msg: 'the highest note comes too often' });
    // the last note is a chord tone
    if (notes.length) { const ln = notes[notes.length - 1]; if (!ctx.info[barOf(ln)].tones.includes(ln.midi % 12)) issues.push({ i: notes.length - 1, code: 'end', msg: 'it does not end on a chord tone' }); }
    return issues;
  }
  function aiRepair(notes, ctx) {
    let list = notes.map((n) => Object.assign({}, n)), repairs = 0;
    const barOf = (n) => { const bi = ctx.span.findIndex((b) => n.step >= b.start && n.step < b.start + b.steps); return bi < 0 ? 0 : bi; };
    const tidy = () => {
      list.sort((a, b) => a.step - b.step || b.midi - a.midi);
      list = list.filter((n, i) => !(i && list[i - 1].step === n.step));
      list.forEach((n, i) => { const b = ctx.span[barOf(n)]; n.len = Math.max(1, Math.min(n.len, b.start + b.steps - n.step)); const nx = list[i + 1]; if (nx && n.step + n.len > nx.step) n.len = Math.max(1, nx.step - n.step); });
    };
    tidy();
    // fix one note at a time: try every note of its chord-scale nearby and keep the one that breaks the fewest rules
    let skip = 0;
    for (let it = 0; it < 200; it++) {
      const issues = aiCheck(list, ctx);
      if (!issues.length) return { notes: list, issues: [], repairs };
      let is = issues[Math.min(skip, issues.length - 1)];
      if (is.code === 'climax') { const top = Math.max.apply(null, list.map((n) => n.midi)); for (let j = list.length - 1; j >= 0; j--) if (list[j].midi === top) { is = { i: j, code: 'climax' }; break; } }
      const i = is.i, n = list[i], bi = barOf(n), inf = ctx.info[bi];
      const pv = list[i - 1], ref = pv ? pv.midi : n.midi;
      const cands = [];
      for (let x = ctx.LO; x <= ctx.HI; x++) if (inf.allowed.has(x % 12) && Math.abs(x - ref) <= 7 && x !== n.midi) cands.push(x);
      if (!cands.length) { n.midi = n.midi < ctx.LO ? n.midi + 12 : n.midi - 12; repairs++; continue; }
      const orig = n.midi, before = issues.length;
      let best = orig, bestCost = Infinity;
      cands.forEach((x) => {
        n.midi = x;
        const cost = aiCheck(list, ctx).length * 10 + Math.abs(x - orig) + (is.code === 'climax' && x >= orig ? 50 : 0);
        if (cost < bestCost) { bestCost = cost; best = x; }
      });
      n.midi = best;
      repairs++;
      if (best === orig) {
        // stuck: try the next problem, and once all are stuck, put a plain chord tone next to the note before, or drop the note
        skip++;
        if (skip >= issues.length) {
          const p0 = list[i - 1];
          const tones = []; for (let x = ctx.LO; x <= ctx.HI; x++) if (inf.tones.includes(x % 12)) tones.push(x);
          const tgt = p0 ? tones.filter((x) => Math.abs(x - p0.midi) <= 5 && ![6, 10, 11].includes(Math.abs(x - p0.midi))) : tones;
          if (tgt.length && !(tgt.length === 1 && tgt[0] === orig)) { n.midi = tgt.reduce((a, x) => (Math.abs(x - orig) < Math.abs(a - orig) && x !== orig ? x : a), tgt.find((x) => x !== orig) || tgt[0]); }
          else if (list.length > 2) list.splice(i, 1);
          skip = 0;
        }
      } else skip = 0;
    }
    // last resort: walk left to right and give each note the nearest pitch that obeys every rule after the notes before it
    if (aiCheck(list, ctx).length) { list = aiHardFix(list, ctx); repairs++; }
    return { notes: list, issues: aiCheck(list, ctx), repairs };
  }
  function aiHardFix(src, ctx) {
    const list = src.map((n) => Object.assign({}, n));
    const barOf = (n) => { const bi = ctx.span.findIndex((b) => n.step >= b.start && n.step < b.start + b.steps); return bi < 0 ? 0 : bi; };
    const repeatOK = !!(AI_STYLES[ctx.o.style] && AI_STYLES[ctx.o.style].repeatOK);
    const isBlue = (m) => ctx.blues && [3, 6, 10].includes(((m - ctx.key) % 12 + 12) % 12);
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < list.length; i++) {
        const n = list[i], bi = barOf(n), inf = ctx.info[bi], b = ctx.span[bi];
        const strong = ((n.step - b.start) % (4 * ctx.g) === 0) || n.len >= 3 * ctx.g || i === list.length - 1;
        const ok = (x) => {
          if (!inf.allowed.has(x % 12)) return false;
          if (strong && !inf.tones.includes(x % 12) && !isBlue(x)) return false;
          if (!inf.tones.includes(x % 12) && inf.tones.some((t) => (x % 12 - t + 12) % 12 === 1) && n.len >= 2 * ctx.g && !isBlue(x)) return false;
          const p = list[i - 1];
          if (p) { const iv = Math.abs(x - p.midi); if ((iv > 9 && iv !== 12) || iv === 6 || iv === 10 || iv === 11) return false; }
          const a2 = list[i - 2];
          if (p && a2 && Math.abs(p.midi - a2.midi) >= 7 && x !== p.midi && Math.sign(x - p.midi) === Math.sign(p.midi - a2.midi)) return false;
          if (!repeatOK && i >= 3 && list[i - 1].midi === x && list[i - 2].midi === x && list[i - 3].midi === x) return false;
          return true;
        };
        if (ok(n.midi)) continue;
        let best = null;
        for (let d = 1; d <= 12 && best === null; d++) for (const x of [n.midi - d, n.midi + d]) if (best === null && x >= ctx.LO && x <= ctx.HI && ok(x)) best = x;
        if (best !== null) n.midi = best;
      }
      // one high point: later copies of the top note step down to the nearest valid note below
      const top = Math.max.apply(null, list.map((n) => n.midi));
      const tops = list.map((n, i) => (n.midi === top ? i : -1)).filter((i) => i >= 0);
      const allow = Math.max(3, Math.ceil(ctx.span.length / 2) + 1);
      if (list.length >= 8 && tops.length > allow) tops.slice(allow).forEach((i) => { const n = list[i], inf = ctx.info[barOf(n)]; for (let x = n.midi - 1; x >= n.midi - 7; x--) if (inf.tones.includes(x % 12) || inf.allowed.has(x % 12)) { n.midi = x; break; } });
      if (!aiCheck(list, ctx).length) break;
    }
    return list;
  }
  function aiTips(o, r) {
    const tips = [];
    if (r.expl.length > 1) tips.push('Make it yours: keep the rhythm of the first bar and change two of its notes.');
    if (o.mood < 0) tips.push('For more sadness, hold the minor 3rd (' + imNames()[(IM.key + 3) % 12] + ') longer, or end a phrase on it.');
    if (o.mood > 0) tips.push('Bright melodies love the 3rd and the 6th of the key: try ending a bar on ' + imNames()[(IM.key + 4) % 12] + ' if the scale has it.');
    if (o.energy >= 1) tips.push('Fast lines need a landing: put a long note on beat 1 of the next bar so the ear can catch up.');
    if (o.energy < 0) tips.push('Slow melodies live on expression: on guitar, add a slide into the long notes or a little vibrato.');
    if (!o.qa && !o.motif && !o.peak) tips.push('Try adding “question and answer”, “repeat the riff” or “build to a peak” to your description.');
    tips.push('Press Play, then open Learn & practise → Lessons to learn the idea behind each bar.');
    return tips.slice(0, 4);
  }
  // put it into a new track (or replace the last idea when you ask for another take)
  function aiWrite(r) {
    let i = IM.tracks.findIndex((t) => t.id === AI.trackId);
    const name = 'Idea: ' + (AI.text.trim().split(/\s+/).slice(0, 3).join(' ') || 'improvised');
    if (i < 0) {
      if (IM.tracks.length >= IM_TRACK_MAX) { i = IM.cur; }
      else { IM.tracks.push(imNewTrack('melody', name)); i = IM.tracks.length - 1; }
    }
    const tr = IM.tracks[i];
    tr.undo.push(JSON.stringify(tr.notes)); tr.redo = [];
    tr.notes = r.notes.map((n) => Object.assign({}, n));
    tr.name = name.slice(0, 24); tr.mute = false;
    AI.trackId = tr.id;
    IM.cur = i; IM.selIds = new Set();
    IM.cursor = imBars()[r.from] ? imBars()[r.from].start : 0;
    imSave();
  }
  function renderAi() {
    const box = $('imAi');
    if (!box) return;
    const r = AI.last;
    const heard = r ? (r.o.heard.length ? r.o.heard.join(' · ') : 'no special words, so a question-and-answer idea') : '';
    box.innerHTML = `<p class="imai-desc">Describe an idea in your own words. The Studio writes it into a new track over your backing, then explains every bar so you can learn from it and change it.</p>`
      + `<div class="imai-row"><input type="text" id="imAiText" maxlength="160" value="${esc(AI.text).replace(/"/g, '&quot;')}" placeholder="e.g. a slow, sad melody that ends high" aria-label="Describe the idea" autocomplete="off"><button type="button" class="tapbtn strong" data-imai="go">Improvise</button>${r ? '<button type="button" class="tapbtn key" data-imai="again">Another take</button>' : ''}</div>`
      + `<div class="imai-chords"><span class="imai-lbl">Chords</span><div class="seg" role="group" aria-label="Which chords to improvise over"><button type="button" data-aichords="backing" aria-pressed="${AI.chords !== 'own'}">The Studio’s backing</button><button type="button" data-aichords="own" aria-pressed="${AI.chords === 'own'}">Make a progression for me</button></div>`
      + (AI.chords === 'own' ? `<label class="field"><span>Start on</span><select id="imAiStart">${aiChordOpts(AI.start)}</select></label><label class="field"><span>End on</span><select id="imAiEnd">${aiChordOpts(AI.end)}</select></label><label class="field"><span>Bars</span><select id="imAiBars">${[2, 4, 6, 8, 12].map((n) => `<option value="${n}"${n === AI.nBars ? ' selected' : ''}>${n}</option>`).join('')}</select></label><small class="imai-key">In ${esc(imNames()[IM.key] + ' ' + aiMode())}, the Studio’s key. You can also type it: “start on Am, end on C”, “in E minor”.</small>` : `<small class="imai-key">Now: ${esc(imBars().slice(0, 8).map((b) => b.name).join(' '))}${imBars().length > 8 ? ' …' : ''}</small>`)
      + `</div>`
      + `<div class="imai-ideas"><span>Try:</span>${AI_IDEAS.map((x) => `<button type="button" class="tapbtn lssmall" data-imaiidea="${esc(x)}">${esc(x)}</button>`).join('')}</div>`
      + (r ? `<div class="imai-out"><p class="imai-heard"><b>I heard:</b> ${esc(heard)}.${AI.chordNote ? ` <b>Chords I made:</b> ${esc(AI.chordNote)}.` : ''} <b>I wrote:</b> ${r.count} ${r.count === 1 ? 'bar' : 'bars'} from bar ${r.from + 1}, in ${esc(r.scaleName || (r.style ? r.style.scale : imNames()[IM.key] + ' ' + IM.scale.toLowerCase()))}, as the track “${esc((IM.tracks.find((t) => t.id === AI.trackId) || { name: '' }).name)}”.</p>`
        + `<div class="imai-acts"><button type="button" class="play" data-imai="play">${IMP.on ? ICON.stopf + ' Stop' : ICON.playf + ' Play it'}</button>${AI.trackId ? '<button type="button" class="tapbtn key" data-imai="keep" title="Keep this track; the next idea goes into a new one">Keep this idea</button>' : ''}<span>A new idea replaces this one (Undo brings it back) until you press Keep. Your other tracks play along; mute them on their tabs to hear it alone.</span></div>`
        + (r.style ? `<p class="imai-prog"><b>Style: ${esc(r.style.name)}.</b> ${esc(r.style.desc.charAt(0).toUpperCase() + r.style.desc.slice(1))}. <span class="imai-srcs">From: ${r.style.src.map((k) => `<a href="${AI_SRC[k][1]}" target="_blank" rel="noopener">${esc(AI_SRC[k][0])}</a>`).join(' · ')}</span></p>` : '')
        + (r.scaleName ? `<p class="imai-prog"><b>Scale: ${esc(r.scaleName)}.</b> Why: ${esc(r.scaleWhy)}.${r.scaleSrc ? ` <span class="imai-srcs">From: <a href="${r.scaleSrc[1]}" target="_blank" rel="noopener">${esc(r.scaleSrc[0])}</a></span>` : ''}</p>` : '')
        + (AI.scaleNote ? `<p class="imai-prog">${esc(AI.scaleNote)}</p>` : '')
        + (r.formName ? `<p class="imai-prog"><b>Shape of the idea:</b> ${esc(r.formName)}.${r.hookName ? ' <b>The hook:</b> ' + esc(r.hookName) + '.' : ''}</p>` : '')
        + (AI.chordExpl ? `<p class="imai-prog"><b>Why these chords:</b> ${esc(AI.chordExpl)}.</p>` : '')
        + `<ol class="imai-bars">${r.expl.map((x) => `<li><span>Bar ${x.bar + 1} · ${esc(x.chord)}</span>${esc(x.text)}</li>`).join('')}</ol>`
        + `<details class="imai-teach"><summary>Teach me the ideas behind it</summary><ul>${r.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p>Words you can use: slow, fast, sad, happy, high, low, dreamy, dark, mysterious, bittersweet, Spanish, Japanese, rising, falling, blues, jazz, rock, country, funk, pop, question and answer, repeat the riff, lots of space, approach notes, build to a peak, 2 bars, from bar 5, start on Am, end on C, in E minor. Name a scale to use it: Dorian, Phrygian, Lydian, Mixolydian, natural or harmonic or melodic minor, major or minor pentatonic, blues scale, Phrygian dominant, double harmonic, Hungarian minor, Hirajoshi.</p>`
        + `<p class="imai-src"><b>How it makes it catchy.</b> Each idea starts from a short hook (a rhythm cell and a shape such as a repeated note, a leap that steps back, or a rise and fall) and builds a form around it: AABA, question and answer, a riff three times and an answer, call and response. The hook comes back note for note where the chords allow, because repetition is what makes a hook stick, and the parts between it contrast with it. It writes each idea several ways and keeps the catchiest one that is also unlike your last few takes, so “Another take” really is different. Sources: <a href="https://online.berklee.edu/takenote/how-to-write-songs-with-killer-hooks/" target="_blank" rel="noopener">Berklee Online: how to write songs with killer hooks</a> · <a href="https://www.gold.ac.uk/news/scientists-find-key-to-writing-catchy-pop-hits/" target="_blank" rel="noopener">Goldsmiths, University of London: the earworm study (Jakubowski et al., 2017)</a>.</p><p class="imai-src"><b>How it picks the scale.</b> A scale you name is used as it is. Otherwise words like dreamy, dark, bittersweet or Spanish choose a scale known for that sound (Lydian, Phrygian, Dorian, Phrygian dominant…), as long as it fits your chords; if it does not, it writes chords that fit the scale. With no such words, it picks a scale that fits your chords, and sometimes a different one on the next take. Sources: <a href="https://blog.native-instruments.com/music-modes/" target="_blank" rel="noopener">Native Instruments: the moods of the modes</a> · <a href="https://viva.pressbooks.pub/openmusictheory/chapter/modal-schemas/" target="_blank" rel="noopener">Open Music Theory: modal schemas</a>.</p><p class="imai-src"><b>How it decides.</b> Every idea follows rules taught by music schools, and a checker tests each one before you hear it: chord tones on the strong beats, no tritone or 7th leaps, a step back after a big leap, one high point, avoid notes never held, chromatic notes that resolve by a step, and an ending on a chord tone. Sources: <a href="https://online.berklee.edu/courses/basic-improvisation" target="_blank" rel="noopener">Berklee Online, Basic Improvisation</a> (motifs, call and response, anticipations, chord tones, chord scales, chromatic approach shapes) · <a href="https://viva.pressbooks.pub/openmusictheory/chapter/phrase-archetypes-unique-forms/" target="_blank" rel="noopener">Open Music Theory: sentences and periods</a> · <a href="https://viva.pressbooks.pub/openmusictheory/chapter/performing-harmonic-analysis-using-the-phrase-model/" target="_blank" rel="noopener">Open Music Theory: the phrase model</a> · <a href="https://viva.pressbooks.pub/openmusictheory/chapter/first-species-counterpoint/" target="_blank" rel="noopener">Open Music Theory: melodic rules</a> · <a href="https://antonjazz.com/approaches-enclosures" target="_blank" rel="noopener">AntonJazz: approaches and enclosures</a> · <a href="https://syos.co/en/blogs/news/motif-development" target="_blank" rel="noopener">Syos: motif development</a> · <a href="https://hub.yamaha.com/music-educators/prof-dev/teaching-tips/off-the-page-part-2" target="_blank" rel="noopener">Yamaha Music Educators</a> · <a href="https://www.music.mahidol.ac.th/academic/admission-bachelor-jazz/" target="_blank" rel="noopener">Mahidol College of Music: jazz requirements</a> (arpeggios of maj7, 7 and m7 chords, blues choruses).</p></details></div>` : '')
      + `<p class="imai-note">The improviser runs inside the site from the words you type and the lessons’ rules; nothing you write is sent anywhere.</p>`;
  }
  function aiGo(again) {
    const inp = $('imAiText');
    if (inp) AI.text = inp.value;
    if (!AI.text.trim()) { AI.text = pickIdea(); }
    AI.seed = Math.floor(Math.random() * 1000000) + 1;   // a fresh seed each time: the take history keeps takes apart
    AI.again = !!again;
    imStop();
    const w = aiChordWords(AI.text), o0 = aiParse(AI.text);
    // a key named in the words becomes the Studio's key
    if (w.key) {
      const pc = ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[w.key[0]] + (/[#♯]/.test(w.key) ? 1 : /[b♭]/.test(w.key.slice(1)) ? 11 : 0)) % 12;
      if (pc >= 0) {
        IM.key = pc;
        if (w.minor === true && !IM_MINORISH.includes(IM.scale)) IM.scale = 'Natural minor (Aeolian)';
        if (w.minor === false && IM_MINORISH.includes(IM.scale)) IM.scale = 'Major (Ionian)';
      }
    }
    if (w.own) AI.chords = 'own';
    // the scale: one you named, one for your words, or one that fits the chords
    const prng = aiRng(AI.seed * 31 + 7);
    let pk = aiPickScale(AI.text, o0, IM.key, imBars(), { hist: AI.hist, again: !!again, rnd: prng, own: AI.chords === 'own', minor: w.minor });
    AI.scaleNote = '';
    if (pk.needOwn && AI.chords !== 'own') {
      AI.chords = 'own';
      AI.scaleNote = `The ${pk.sc.n} does not fit the Studio’s chords, so I wrote chords for it. To go back to yours, choose “The Studio’s backing” under Chords.`;
      pk = aiPickScale(AI.text, o0, IM.key, [], { hist: AI.hist, again: !!again, rnd: prng, own: true, minor: w.minor });
    }
    let chordNote = '';
    if (AI.chords === 'own') {
      let rs = (AI.seed * 7919 + 17) % 233280 || 3;
      const rnd = () => { rs = (rs * 9301 + 49297) % 233280; return rs / 233280; };
      const n = Math.max(2, Math.min(16, o0.bars || AI.nBars || 4));
      const sN = aiNamed(w.start), eN = aiNamed(w.end);
      const sR = sN ? sN.roman : AI.start !== 'auto' ? AI.start : null, eR = eN ? eN.roman : AI.end !== 'auto' ? AI.end : null;
      const seventh = o0.style === 'jazz' || o0.style === 'blues';
      let list = null;
      const tpls = AI_STYLE_PROGS[o0.style];
      const scaleProgs = pk && pk.sc && (pk.how === 'asked' || pk.how === 'mood') && !sR && !eR ? pk.sc.progs : null;
      if (scaleProgs) {
        // chords built from the scale itself (Open Music Theory's modal schemas: the mode's home chord and its colour chord)
        const tpl = scaleProgs[Math.floor(prng() * scaleProgs.length)];
        const len = o0.bars || Math.max(n, tpl.length);
        const romans = []; while (romans.length < len) romans.push(tpl[romans.length % tpl.length]);
        if (len >= 3) { romans[len - 1] = tpl[0]; if (romans[len - 2] === tpl[0]) romans[len - 2] = tpl[1]; }   // the phrase ends at home, after the scale's colour chord
        if (pk.sc.studio && IM_SCALES.some((x) => x[0] === pk.sc.studio)) IM.scale = pk.sc.studio;
        else IM.scale = pk.sc.q === 'minor' ? 'Natural minor (Aeolian)' : 'Major (Ionian)';
        list = romans.map(aiRoman).filter(Boolean);
        AI.tplNote = pk.sc.n + ' progression';
      } else if (tpls && !sR && !eR) {
        const tpl = tpls[Math.floor(rnd() * tpls.length)];
        const len = o0.bars || (o0.style === 'blues' && tpl.length === 12 ? 12 : Math.max(n, tpl.length > 4 ? tpl.length : n));
        const romans = []; while (romans.length < len) romans.push(tpl[romans.length % tpl.length]);
        list = romans.map(aiRoman).filter(Boolean);
        const minorT = tpl.some((r) => /^i(7)?$/.test(r));
        if (minorT && !IM_MINORISH.includes(IM.scale)) IM.scale = 'Natural minor (Aeolian)';
        if (!minorT && IM_MINORISH.includes(IM.scale)) IM.scale = 'Major (Ionian)';
        AI.tplNote = (AI_STYLES[o0.style] ? AI_STYLES[o0.style].name : '') + ' progression';
      } else AI.tplNote = '';
      if (!list || !list.length) list = aiProgression(n, sR, eR, seventh, rnd, o0);
      // a named chord outside the key is used as it is, at the start or the end
      const lit = (x) => { let sh = null; try { sh = chordShapes(x.chord.tones, 4).best; } catch (e) {} return { name: x.chord.name, roman: '', tones: x.chord.tones, beats: 4, frets: sh ? sh.frets.slice() : null }; };
      if (sN && !sN.roman && list.length) list[0] = lit(sN);
      if (eN && !eN.roman && list.length) list[list.length - 1] = lit(eN);
      if (!list.length) { say('Could not make chords in this key. Try another scale.'); return; }
      IM.aiChords = list;
      IM.aiMode = pk && pk.sc && scaleProgs ? pk.sc.q : aiMode();
      AI_K = AI_K || AI_KEYS[aiMode()];
      IM.backing = 'ai'; IM.reps = 1;
      if (IM.style === 'mine') IM.style = 'strum';
      IM.cursor = 0;
      const K = AI_K || AI_KEYS[aiMode()];
      chordNote = list.map((c) => c.name).join(' – ') + (list.every((c) => c.roman) ? ' (' + list.map((c) => c.roman).join(' – ') + ')' : '');
      const roleOf = (c) => K.role[c.roman] || AI_ROLE2[aiRomanBase(c.roman)] || AI_ROLE2[c.roman.replace(/(maj7|7)$/, '')] || '';
      const seen = new Set();
      AI.chordExpl = (AI.tplNote ? 'a typical ' + AI.tplNote + ': ' : '') + list.filter((c) => { const k2 = c.name; if (seen.has(k2)) return false; seen.add(k2); return true; }).map((c, i) => (c.roman ? c.name + ' (' + c.roman + (roleOf(c) ? ', ' + roleOf(c) : '') + ')' : c.name + ' (outside the key: your pick)')).join('; ');
    } else AI.chordExpl = '';
    AI.chordNote = chordNote;
    // chords the improviser wrote without a scale in mind: choose the scale for them now
    if (AI.chords === 'own' && !(pk.how === 'asked' || pk.how === 'mood')) pk = aiPickScale(AI.text, o0, IM.key, imBars(), { hist: AI.hist, again: !!again, rnd: prng, own: false });
    const r = aiImprovise(AI.text, AI.seed, { all: AI.chords === 'own', scale: pk, hist: AI.hist, again: !!again });
    if (!r || !r.notes.length) { say('Pick a backing with chords first.'); return; }
    AI.last = r;
    AI.hist.unshift(r.sig); AI.hist = AI.hist.slice(0, 6);
    aiWrite(r);
    renderImprov();
    say('Improvised ' + r.notes.length + ' notes into “' + imTrack().name + '”. Press Play it to hear them.');
  }
  const pickIdea = () => AI_IDEAS[Math.floor(Math.random() * AI_IDEAS.length)];
  // for the site's own tests (only when the page is opened from a file on a computer)
  try { if (location.protocol === 'file:') window.__fbAi = { own: (text) => { const inp = $('imAiText'); if (inp) inp.value = text; AI.text = text; AI.chords = 'own'; AI.start = 'auto'; AI.end = 'auto'; aiGo(false); return AI.last ? { issues: AI.last.issues, notes: AI.last.notes, expl: AI.last.expl, style: AI.last.style, chords: imBars().map((b) => b.name), note: AI.chordNote, why: AI.chordExpl } : null; }, run: (text, seed, all) => aiImprovise(text, seed, { all }), chain: (text, n, seed0) => { const h = [], outs = []; for (let i = 0; i < n; i++) { const r = aiImprovise(text, (seed0 || 1) * 1000 + i * 7, { hist: h, again: i > 0 }); if (!r) break; h.unshift(r.sig); h.length = Math.min(h.length, 6); outs.push(r); } return outs; }, pickScale: (text, own) => { const p = aiPickScale(text, aiParse(text), IM.key, imBars(), { own: !!own, hist: [] }); return p && p.sc ? { id: p.id, how: p.how, needOwn: p.needOwn, fit: p.fit } : p; }, go: (text, again) => { const inp = $('imAiText'); if (inp) inp.value = text; AI.text = text; aiGo(!!again); return AI.last ? { issues: AI.last.issues, notes: AI.last.notes, scale: AI.last.scaleName, why: AI.last.scaleWhy, chords: imBars().map((b) => b.name), note: AI.scaleNote, form: AI.last.formName, hook: AI.last.hookName, own: AI.chords } : null; }, set: (cfg) => { Object.assign(IM, cfg); }, bars: () => imBars().map((b) => b.name), prog: (n, s, e, seed, text) => { let rs = seed; const rnd = () => { rs = (rs * 9301 + 49297) % 233280; return rs / 233280; }; return aiProgression(n, s, e, false, rnd, aiParse(text || '')).map((c) => c.name + ':' + c.roman); } }; } catch (e) {}
  function aiClick(t) {
    const idea = t.closest('[data-imaiidea]');
    if (idea) { AI.text = idea.getAttribute('data-imaiidea'); const inp = $('imAiText'); if (inp) inp.value = AI.text; aiGo(false); return true; }
    const ch = t.closest('[data-aichords]');
    if (ch) { AI.chords = ch.getAttribute('data-aichords'); renderAi(); return true; }
    const b = t.closest('[data-imai]');
    if (!b) return false;
    const a = b.getAttribute('data-imai');
    if (a === 'go') aiGo(false);
    else if (a === 'again') aiGo(true);
    else if (a === 'play') { imPlay(); renderAi(); }
    else if (a === 'keep') { const tr = IM.tracks.find((x) => x.id === AI.trackId); AI.trackId = null; renderAi(); say('Kept “' + (tr ? tr.name : 'the idea') + '”. Your next idea goes into a new track.'); }
    return true;
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target && e.target.id === 'imAiText') { e.preventDefault(); aiGo(false); } });
  document.addEventListener('input', (e) => { if (e.target && e.target.id === 'imAiText') AI.text = e.target.value; });
  /* ----- the whole panel ----- */
  function renderImprov() {
    const box = $('imCtl');
    if (!box) return;
    const names = imNames();
    const bk = [['mine', 'My progression' + (P.slots.length ? ' (' + P.slots.length + ' chords)' : ' (empty)')]].concat(IM.aiChords && IM.aiChords.length ? [['ai', 'Improviser’s chords: ' + IM.aiChords.slice(0, 6).map((c) => c.name).join(' ') + (IM.aiChords.length > 6 ? ' …' : '')]] : []).concat([['blues', '12-bar blues']]).concat(COMMON_PROGS.filter((d) => d.id !== 'blues').map((d) => [d.id, d.name + ' · ' + d.alt + (d.mode === 'minor' ? ' (minor)' : '')]));
    $('imKey').innerHTML = options(IM_KEYNAMES.map((n, i) => [i, n]), IM.key);
    $('imScale').innerHTML = options(IM_SCALES.map((s) => [s[0], s[0]]), IM.scale);
    $('imBacking').innerHTML = options(bk, IM.backing);
    seg('imGrid', 'imgrid', [['2', '8ths'], ['4', '16ths']], String(IM.grid));
    seg('imStyle', 'imstyle', [['strum', 'Strum'], ['hold', 'Pad']].concat(IM.backing === 'mine' ? [['mine', 'My pattern']] : []).concat([['off', 'Off']]), IM.style === 'mine' && IM.backing !== 'mine' ? 'strum' : IM.style);
    const mb = $('imMine');
    if (mb) { mb.hidden = !P.slots.length; mb.setAttribute('aria-pressed', String(IM.backing === 'mine')); }
    seg('imLen', 'imlen', [['1', IM.grid === 4 ? '1/16' : '1/8'], ['2', IM.grid === 4 ? '1/8' : '1/4'], ['4', IM.grid === 4 ? '1/4' : '1/2'], ['8', IM.grid === 4 ? '1/2' : 'Whole']], String(IM.len));
    $('imTools').innerHTML = [['draw', '✎ Pencil'], ['select', '➚ Pointer'], ['erase', '⌫ Erase']].map(([v, l]) => `<button type="button" class="qbtn tool" data-imtool="${v}" aria-pressed="${IM.tool === v}">${l}</button>`).join('')
      + IM_MOTIFS.map((m) => `<button type="button" class="qbtn tool motif" data-imtool="${m.id}" aria-pressed="${IM.tool === m.id}" title="${esc(m.hint)}">${esc(m.name)}</button>`).join('');
    const mo = IM_MOTIFS.find((m) => m.id === IM.tool);
    $('imToolHint').textContent = mo ? mo.hint + ' Click the roll where it should start.'
      : IM.tool === 'erase' ? 'Click or drag across notes to remove them.'
      : IM.tool === 'select' ? 'Drag on empty space to select a group. Drag notes to move them, drag a note\'s right edge to change its length, Alt/Option-drag to copy.'
      : 'Click to add a note, drag right for a longer one. Drag a note to move it, drag its right edge to resize, double-click to delete.';
    $('imToolHint').innerHTML = esc($('imToolHint').textContent) + ' <span class="kbonly">Press <kbd>?</kbd> for all keyboard shortcuts.</span>';
    $('imSnap').checked = IM.snap;
    $('imChrom').checked = IM.chromatic;
    $('imLoop').checked = IM.loop;
    const lb = $('imLesson');
    if (lb) { lb.hidden = !IM.lesson; lb.innerHTML = IM.lesson ? `<div><b>${esc(IM.lesson.t)}</b> ${esc(IM.lesson.task)}</div>${IM.limit ? '<button type="button" class="tapbtn" data-imlesson="all">Show all notes</button>' : ''}<button type="button" class="tapbtn" data-imlesson="close">Done</button>` : ''; }
    const rp = $('imReps'); if (rp) rp.innerHTML = options([[1, 'Once'], [2, 'Twice'], [3, '3 times'], [4, '4 times']], IM.reps || 1);
    renderImTracks();
    renderAi();
    const sgb = $('imSuggest');
    if (sgb) sgb.textContent = imSuggestLabel();
    const nl = $('imNeckLbl');
    if (nl) nl.textContent = imTrack().kind === 'bass' ? 'On the neck (bass notes shown an octave up, where a guitar plays them)' : 'On the neck';
    paintTempo();
    renderImForms();
    renderImRoll();
    renderImNeck();
    const tab = $('imTab');
    if (tab) tab.textContent = imTab() || 'This track will appear here as tab once it has notes.';
    const sum = $('imSum');
    if (sum) {
      const bars = imBars();
      const tones = IM.notes.filter((n) => { const b = imChordAt(bars, n.step); return b && b.tones.some((t) => t.pc === n.midi % 12); }).length;
      const pcs = new Set(imScalePcs().map((n) => n.pc));
      const outs = IM.notes.filter((n) => !pcs.has(n.midi % 12)).length;
      const filled = new Set(); IM.notes.forEach((n) => { for (let k = n.step; k < n.step + n.len; k++) filled.add(k); });
      const total = imTotal(bars) || 1;
      sum.innerHTML = IM.notes.length
        ? `<b>${IM.notes.length}</b> notes · <b>${Math.round(100 * tones / IM.notes.length)}%</b> on chord tones · ${outs ? outs + ' outside the scale (passing or approach notes) · ' : ''}<b>${Math.round(100 * (1 - filled.size / total))}%</b> space (rests)`
        : 'Empty. Draw notes, drop in an idea from the list, or press <b>Suggest a start</b>.';
    }
    renderImTransport();
    renderImSaved();
    renderIrec();
    try { const ub = $('imUndo'); if (ub) ub.title = /Mac|iPhone|iPad/.test((navigator.platform || '') + ' ' + (navigator.userAgent || '')) ? 'Undo (⌘Z)' : 'Undo (Ctrl+Z)'; } catch (e) {}
    try { renderMap(); } catch (e) { console.error(e); }
  }
  function renderImSaved() {
    const box = $('imSaved');
    if (!box) return;
    let list = [];
    try { list = JSON.parse(localStorage.getItem('fretboard-solos') || '[]'); } catch (e) {}
    box.innerHTML = list.length ? list.map((s, i) => `<span class="imsv"><button type="button" class="tapbtn" data-imload="${i}">${esc(s.name)}</button><button type="button" class="ib" data-imdel="${i}" aria-label="Delete ${esc(s.name)}">${ICON.x}</button></span>`).join('') : '<small>No saved melodies yet.</small>';
  }
  function imUseMine(quiet) {
    if (!P.slots.length) { say('Your progression is empty. Add chords on the Chords page (Create) first.'); return false; }
    let a = null;
    try { a = analyzeProg(P.slots, { hk: S.hk, hm: S.hm }); } catch (e) { a = null; }
    const k = a && a.key ? a.key : { tonic: S.hk, mode: S.hm === 'minor' ? 'minor' : 'major' };
    imStop();
    const keepNotes = IM.backing === 'mine';
    Object.assign(IM, { backing: 'mine', reps: 1, key: k.tonic, scale: k.mode === 'minor' ? 'Natural minor (Aeolian)' : 'Major (Ionian)', style: 'mine', limit: null, lesson: null });
    if (!keepNotes) { IM.undo.push(JSON.stringify(IM.notes)); IM.notes = []; IM.selIds = new Set(); IM.cursor = 0; }
    imSave();
    renderImprov();
    if (!quiet) say('The Studio now plays your progression (' + P.slots.map((s) => s.name).join(' ') + ') in ' + imNames()[k.tonic] + ' ' + k.mode + ', at the song tempo (' + P.bpm + ' BPM) with your strumming pattern.');
    return true;
  }
  function imLoad(s) {
    imStop();
    Object.assign(IM, { key: s.key, scale: s.scale, backing: s.backing, seventh: s.seventh !== false, style: s.style || 'strum', grid: s.grid === 4 ? 4 : 2, bpm: s.bpm || IM.bpm, name: s.name || '', limit: s.limit || null, chromatic: !!s.chromatic, sel: -1 });
    if (Array.isArray(s.tracks) && s.tracks.length) { IM.tracks = imTracksFrom(s.tracks); IM.cur = 0; } else { imMelodyTrack(); IM.notes = imCleanNotes(s.notes); }
    if (IM.len > 8) IM.len = 2;
    imSave();
    renderImprov();
  }
  /* ----- lessons: a path from three notes to a whole melody (after Berklee's Basic Improvisation order, with the
     restriction and call-and-response games music teachers use, and guide tones for chord changes) ----- */
  const N8 = (bar, st, len, midi) => ({ step: bar * 8 + st, len, midi });
  const IM_LESSONS = [
    { t: '1. Three notes are enough', b: '<p>Too many choices freeze beginners, so teachers start with a <b>restriction</b>: just a few notes. Over a 12-bar blues in A, the notes <b>A, C and E</b> (the root, the blue ♭3 and the 5th of the key) work over all three chords.</p><p>Play a short idea, stop, and play it again. That is already a melody.</p>',
      task: 'Use only A, C and E (the only rows shown). Put a short idea in bar 1, leave bar 2 empty, and play the same idea in bar 3.',
      setup: () => ({ key: 9, scale: 'Minor pentatonic', backing: 'blues', reps: 1, limit: [9, 0, 4], notes: [], tool: 'draw' }) },
    { t: '2. Question and answer', b: '<p><b>Call and response</b> is how blues, jazz and folk musicians talk. A <b>question</b> rises or stops on an unsettled note; the <b>answer</b> comes back down and lands on the root.</p><p>Think in pairs of bars: bar 1 asks, bar 2 answers.</p>',
      task: 'Bar 1 already asks a question. Answer it in bar 2 and land on A (the amber row). Then ask a new question in bar 3 and answer in bar 4.',
      setup: () => ({ key: 9, scale: 'Minor pentatonic', backing: 'blues', reps: 1, limit: null, notes: [N8(0, 0, 1, 64), N8(0, 1, 1, 67), N8(0, 2, 1, 69), N8(0, 3, 3, 72)], tool: 'answer' }) },
    { t: '3. Rhythm first', b: '<p>Half of what makes a melody memorable is <b>rhythm</b>. Great players can make one note groove. Try a rhythm, repeat it, then vary it a little.</p>',
      task: 'Only the note A is shown. Make bars 2 to 4 with A alone, changing just the rhythm (short notes, long notes, off the beat). Then press Show all notes and play your favourite rhythm on other notes.',
      setup: () => ({ key: 9, scale: 'Minor pentatonic', backing: 'blues', reps: 1, limit: [9], notes: [N8(0, 0, 1, 69), N8(0, 1, 2, 69), N8(0, 3, 1, 69), N8(0, 4, 2, 69)], tool: 'draw' }) },
    { t: '4. Leave space', b: '<p>Beginners often play non-stop. <b>Rests</b> give the listener time to hear what you played and make the next idea land harder. A good start: play two bars, rest two bars.</p>',
      task: 'Keep the space under your melody at 30–50% (shown under the roll). Play in bars 1–2, rest in 3–4, play in 5–6, rest in 7–8.',
      setup: () => ({ key: 9, scale: 'Blues', backing: 'blues', reps: 1, limit: null, notes: [], tool: 'up3' }) },
    { t: '5. Land on chord tones', b: '<p>The notes of the chord playing at that moment are the strongest notes to <b>land on</b>, especially on beat 1 of a bar. In the roll they are tinted, and the amber tint is the chord\'s root.</p><p>Scale notes between them are the road; chord tones are the stops.</p>',
      task: 'Over I–V–vi–IV in C, start every bar on a tinted row, then wander through the scale and end the bar on another tinted row. Keep "Land on a chord tone" ticked when you drop in ideas.',
      setup: () => ({ key: 0, scale: 'Major pentatonic', backing: 'axis', reps: 2, limit: null, notes: [], tool: 'up3', snap: true }) },
    { t: '6. Guide tones: 3rds and 7ths', b: '<p>When the chords change fast, the <b>3rd and 7th</b> of each chord (the <b>guide tones</b>) say the most: the 3rd says major or minor, the 7th says what kind of 7th chord. They often move by just a step from chord to chord.</p><p>In a 2–5–1 in C: F (3rd of Dm7) stays as the 7th of G7, then falls to E (3rd of Cmaj7).</p>',
      task: 'The long notes are guide tones: F, F, E. Add a few notes before each one that lead into it, so your line arrives on F, F, E on beat 1.',
      setup: () => ({ key: 0, scale: 'Major (Ionian)', backing: '251', reps: 2, limit: null, seventh: true, notes: [N8(0, 0, 8, 65), N8(1, 0, 8, 65), N8(2, 0, 8, 64), N8(3, 0, 8, 72), N8(4, 0, 8, 71), N8(5, 0, 8, 71)], tool: 'draw' }) },
    { t: '7. Approach notes', b: '<p>A note a <b>half step below</b> (or above) a chord tone, played just before it, slides into it with a little tension. It is how a melody starts to sound like jazz or soul, even with simple notes.</p>',
      task: 'Use the Approach note idea at the start of each bar (it finds the nearest chord tone for you). Show all notes is on, so the in-between notes appear.',
      setup: () => ({ key: 0, scale: 'Major (Ionian)', backing: 'axis', reps: 1, limit: null, chromatic: true, notes: [], tool: 'approach' }) },
    { t: '8. Develop one idea', b: '<p>Strong melodies repeat and change one <b>motif</b> instead of always playing new things. Four simple ways: <b>repeat</b> it, <b>sequence</b> it (same shape, one step higher), <b>displace</b> it (start it half a beat later) and <b>change the ending</b>.</p>',
      task: 'Bar 1 has a motif. Copy it to bar 3 (repeat), one scale step higher in bar 5 (sequence), half a beat later in bar 7 (displace), and change its last note in bar 9.',
      setup: () => ({ key: 9, scale: 'Minor pentatonic', backing: 'blues', reps: 1, limit: null, notes: [N8(0, 0, 1, 69), N8(0, 1, 1, 72), N8(0, 2, 2, 74), N8(0, 4, 4, 72)], tool: 'draw' }) },
    { t: '9. Shape a whole melody', b: '<p>Like a story, a melody has a <b>shape</b>: start low and sparse, climb in pitch and get busier, reach a peak (often about two thirds of the way through), then come back home. Change <b>register</b>, <b>density</b> and <b>expression</b> (on guitar: bends, slides, vibrato) as you go.</p>',
      task: 'Over the whole blues: bars 1–4 low and sparse, 5–8 higher, a peak around bars 9–10, and a calm ending on A in bar 11. Compare with the example melodies below.',
      setup: () => ({ key: 9, scale: 'Blues', backing: 'blues', reps: 1, limit: null, notes: [], tool: 'draw' }) },
  ];
  /* ----- example melodies (written for this site), with what each bar does ----- */
  const IM_EXAMPLES = [
    { id: 'blues', t: 'Minor-pentatonic blues in A', sub: '12-bar blues · A blues scale · 88 BPM',
      set: { key: 9, scale: 'Blues', backing: 'blues', reps: 1, bpm: 88, grid: 2, seventh: true },
      notes: [N8(0, 0, 1, 72), N8(0, 1, 1, 69), N8(0, 2, 2, 67), N8(0, 4, 4, 69),
        N8(1, 6, 1, 64), N8(1, 7, 1, 67),
        N8(2, 0, 1, 72), N8(2, 1, 1, 69), N8(2, 2, 2, 67), N8(2, 4, 2, 64), N8(2, 6, 1, 62), N8(2, 7, 1, 63),
        N8(3, 0, 2, 60), N8(3, 2, 6, 57),
        N8(4, 0, 2, 72), N8(4, 2, 1, 69), N8(4, 3, 1, 67), N8(4, 4, 4, 69),
        N8(5, 4, 1, 62), N8(5, 5, 1, 64), N8(5, 6, 2, 67),
        N8(6, 0, 2, 69), N8(6, 2, 1, 67), N8(6, 3, 1, 64), N8(6, 4, 4, 64),
        N8(7, 6, 1, 64), N8(7, 7, 1, 67),
        N8(8, 0, 1, 69), N8(8, 1, 1, 67), N8(8, 2, 2, 64), N8(8, 4, 4, 62),
        N8(9, 0, 4, 60), N8(9, 4, 2, 57), N8(9, 6, 1, 60), N8(9, 7, 1, 63),
        N8(10, 0, 2, 64), N8(10, 2, 1, 60), N8(10, 3, 5, 57),
        N8(11, 2, 1, 67), N8(11, 3, 1, 64), N8(11, 4, 2, 62), N8(11, 6, 2, 64)],
      bars: ['A7: the question. C over A7 is the "blue" minor 3rd against the chord\'s major 3rd (bend it a little on guitar); it settles on A, the root.',
        'Space. A two-note pickup leads into the next phrase.',
        'Repeat the opening (repetition makes it memorable), then a new ending: down through E and D, then up to E♭, the blue note.',
        'The answer: down to A, held. Question (bars 1–2) and answer (3–4).',
        'D7 arrives: C is the 7th of D7, a guide tone, and A is its 5th. The same notes as bar 1 in a new rhythm: the chord under them changed, so they sound different.',
        'Space, then a short climb from D (the root of D7).',
        'Back on A7: down to E, the 5th of A, held so the chord change is heard.',
        'Space and pickup again: breathing is part of the phrase.',
        'E7: the line falls to D, the 7th of E7 (a guide tone).',
        'D7: C is the 7th of D7, so the guide tone steps D → C. The blue note E♭ leads up again.',
        'Home: E down to A, the root, held for the end of the phrase.',
        'Turnaround on E7: a little phrase that ends on E, the root of E7, pointing back to bar 1.'] },
    { id: 'pop', t: 'Pop melody over I–V–vi–IV', sub: 'C major · major pentatonic plus B · 96 BPM, twice through',
      set: { key: 0, scale: 'Major pentatonic', backing: 'axis', reps: 2, bpm: 96, grid: 2, seventh: false },
      notes: [N8(0, 0, 2, 64), N8(0, 2, 2, 67), N8(0, 4, 1, 64), N8(0, 5, 1, 62), N8(0, 6, 2, 60),
        N8(1, 0, 3, 62), N8(1, 3, 1, 64), N8(1, 4, 2, 62),
        N8(2, 0, 2, 60), N8(2, 2, 2, 64), N8(2, 4, 4, 69),
        N8(3, 0, 2, 69), N8(3, 2, 1, 67), N8(3, 3, 1, 69), N8(3, 4, 4, 72),
        N8(4, 0, 2, 67), N8(4, 2, 1, 64), N8(4, 3, 1, 67), N8(4, 4, 4, 72),
        N8(5, 0, 2, 74), N8(5, 2, 2, 71), N8(5, 4, 4, 67),
        N8(6, 0, 1, 69), N8(6, 1, 1, 67), N8(6, 2, 2, 64), N8(6, 4, 2, 60), N8(6, 6, 2, 62),
        N8(7, 0, 2, 69), N8(7, 2, 2, 65), N8(7, 4, 1, 64), N8(7, 5, 1, 62), N8(7, 6, 2, 60)],
      bars: ['C: E and G, the 3rd and 5th of C, then down to the root. Every beat 1 in this melody is a chord tone.',
        'G: D is the 5th of G. A small neighbour-note wiggle (D–E–D), then space.',
        'Am: C (the 3rd of Am) climbs to A, the root, high and held: the emotional peak of the first half.',
        'F: A is the 3rd of F; the line reaches C, the 5th, held so the loop can start again.',
        'C again, second time: G and E (the 5th and 3rd of C), then up to the high C, an octave above where bar 1 ended. The melody lifts for the second half.',
        'G: D on top (5th of G), B (its 3rd, and the key’s leading note, which wants to rise to C) and G, the root. B is not in the pentatonic scale but it is in C major.',
        'Am: down the scale from A to C, then D: a long, falling phrase.',
        'F: A and F (3rd and root of F), then down E–D–C to finish on C, the home note of the key.'] },
    { id: 'jazz', t: 'Guide-tone line over a 2–5–1', sub: 'C major · Dm7 – G7 – Cmaj7, twice · 104 BPM',
      set: { key: 0, scale: 'Major (Ionian)', backing: '251', reps: 2, bpm: 104, grid: 2, seventh: true, chromatic: true },
      notes: [N8(0, 0, 1, 62), N8(0, 1, 1, 65), N8(0, 2, 1, 69), N8(0, 3, 1, 72), N8(0, 4, 1, 69), N8(0, 5, 1, 67), N8(0, 6, 2, 65),
        N8(1, 0, 2, 65), N8(1, 2, 1, 67), N8(1, 3, 1, 69), N8(1, 4, 2, 71), N8(1, 6, 1, 74), N8(1, 7, 1, 75),
        N8(2, 0, 3, 76), N8(2, 3, 1, 74), N8(2, 4, 1, 72), N8(2, 5, 3, 71),
        N8(3, 2, 1, 72), N8(3, 3, 1, 69), N8(3, 4, 4, 65),
        N8(4, 0, 2, 65), N8(4, 2, 1, 64), N8(4, 3, 1, 62), N8(4, 4, 2, 59), N8(4, 6, 1, 62), N8(4, 7, 1, 63),
        N8(5, 0, 4, 64), N8(5, 4, 1, 67), N8(5, 5, 3, 71)],
      bars: ['Dm7: straight up the chord (D F A C), then down the scale to F, its 3rd.',
        'G7: F stays (now the 7th of G7: a guide tone held over the change), climbs to B, the 3rd, then D and D♯, a chromatic approach.',
        'Cmaj7: D♯ resolves up to E, the 3rd of C. Down to B, the major 7th, for that soft jazz colour.',
        'Dm7 again: a rest first (space), then C (the 7th) down to F, the 3rd, held.',
        'G7: F again on beat 1 (the guide tone), down to B (3rd of G7), then D–D♯ approaching E.',
        'Cmaj7: E, the 3rd, held, then G and B. Guide tones in the whole line: F → F → E, twice.'] },
    { id: 'jpop', t: 'J-pop melody over the royal road', sub: 'C major · IV – V – iii – vi (F G Em Am) · 100 BPM',
      set: { key: 0, scale: 'Major (Ionian)', backing: 'royal', reps: 1, bpm: 100, grid: 2, seventh: false, chromatic: true },
      notes: [N8(0, 0, 2, 69), N8(0, 2, 2, 72), N8(0, 4, 1, 69), N8(0, 5, 1, 67), N8(0, 6, 2, 65),
        N8(1, 0, 2, 67), N8(1, 2, 2, 71), N8(1, 4, 2, 74), N8(1, 6, 1, 72), N8(1, 7, 1, 71),
        N8(2, 0, 2, 71), N8(2, 2, 2, 67), N8(2, 4, 2, 64), N8(2, 6, 1, 67), N8(2, 7, 1, 68),
        N8(3, 0, 6, 69)],
      bars: ['F (IV): A and C, the 3rd and 5th of F, then down to F. Starting away from home gives J-pop its "lifting" feel.',
        'G (V): G, B (the 3rd, the leading note) and D climb, then fall back to B, which wants to rise to C… but the progression does not go home.',
        'Em (iii): B, G and E outline Em. G♯ at the end is a chromatic approach that pulls hard into A.',
        'Am (vi): A held, the root of the minor chord. Landing on vi instead of I gives the bittersweet, "not finished" sound of the royal road.'] },
  ];
  /* ==================== Lessons: music theory basics and improvising, every idea with an example you can hear and watch ==================== */
  // a note in a demo: step (8ths), length, pitch, and optionally where it is played (s, f) and what to say while it sounds
  const LN = (step, len, midi, say, s, f) => { const n = { step, len, midi }; if (say) n.say = say; if (Number.isInteger(s)) { n.s = s; n.f = f; } return n; };
  const LB = (bar, st, len, midi, say) => LN(bar * 8 + st, len, midi, say);
  // a chord shape as notes that sound together (strummed a little, low to high)
  const LCH = (step, len, frets, say) => frets.map((f, s) => (f < 0 ? null : Object.assign(LN(step, len, OPEN[s] + f, s === frets.findIndex((x) => x >= 0) ? say : '', s, f), { off: s * 0.025 }))).filter(Boolean);
  const keyNameOf = (k) => ([1, 3, 6, 8, 10].includes(k) ? FLAT_NAMES : SHARP_NAMES)[k];
  // the backing for a demo: a common progression in a key (one chord per bar), like the Studio's
  function ldChords(prog, key, seventh, bars) {
    const d = COMMON_PROGS.find((x) => x.id === prog);
    if (!d) return [];
    const list = progChords(d, keyNameOf(key), seventh || d.id === 'blues').map((c) => { let sh = null; try { sh = chordShapes(c.tones, 4).best; } catch (e) {} return { name: c.name, tones: c.tones, beats: 4, frets: sh ? sh.frets.slice() : null }; });
    const out = [];
    while (out.length < (bars || list.length)) out.push(list[out.length % list.length]);
    return out;
  }
  const LT_BLUES = () => ldChords('blues', 9, true, 4);
  const LT_THEORY = [
    { id: 't1', t: '1. The twelve notes', b: '<p>Music uses just <b>12 notes</b>, then they repeat. On a guitar every fret is the next note. The letters A B C D E F G are the <b>natural</b> notes; between most of them sits one more note, called a <b>sharp</b> (♯, one fret up) or a <b>flat</b> (♭, one fret down). <b>B–C</b> and <b>E–F</b> have nothing in between.</p><p>Twelve frets up you reach the same note again, an <b>octave</b> higher: that is why the neck has the double dot at fret 12.</p>',
      demo: () => ({ bpm: 120, title: 'Up the A string, fret by fret', notes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((f, i) => LN(i, f === 12 ? 4 : 1, 45 + f, f === 12 ? 'A again: an octave higher' : SHARP_NAMES[(9 + f) % 12].replace('#', '♯') + (f ? '' : ' (open string)'), 1, f)),
        bars: ['Open A, then every fret is the next note: A, A♯, B, C, C♯, D, D♯, E…', '…F, F♯, G, G♯ and A again at fret 12, the octave.'] }),
      go: ['fretboard', 'e9', 'See all 12 notes on the neck'] },
    { id: 't2', t: '2. Half steps and whole steps', b: '<p>The distance between notes is counted in <b>steps</b>. One fret is a <b>half step</b> (a semitone), two frets are a <b>whole step</b> (a tone). Scales and chords are just patterns of half and whole steps, which is why the same shape works in every key.</p>',
      demo: () => ({ bpm: 76, title: 'One fret, then two frets', notes: [LN(0, 2, 48, 'C', 1, 3), LN(2, 2, 49, 'C♯: one fret = a half step', 1, 4), LN(6, 2, 48, 'C', 1, 3), LN(8, 2, 50, 'D: two frets = a whole step', 1, 5), LN(12, 2, 52, 'E', 1, 7), LN(14, 2, 53, 'F: E to F is only a half step', 1, 8)],
        bars: ['C to C♯: one fret, a half step.', 'C to D: two frets, a whole step. E to F: a half step, with no note between them.'] }),
      go: ['fretboard', 'e9', 'Open the chromatic scale'] },
    { id: 't3', t: '3. The major scale', b: '<p>The major scale is the pattern <b>whole, whole, half, whole, whole, whole, half</b> (W W H W W W H). Start it on C and you get C D E F G A B C, the white keys of a piano. Start it on any note and you get that note’s major scale.</p><p>Each note has a number, its <b>degree</b>: C is 1, D is 2, E is 3… Chords and melodies are described with these numbers.</p>',
      demo: () => ({ bpm: 92, title: 'C major, one octave up and back', notes: [[48, 1, 3, '1 · C'], [50, 1, 5, '2 · D: whole step'], [52, 2, 2, '3 · E: whole step'], [53, 2, 3, '4 · F: half step'], [55, 2, 5, '5 · G: whole step'], [57, 3, 2, '6 · A: whole step'], [59, 3, 4, '7 · B: whole step'], [60, 3, 5, '8 · C: half step, home']].map((x, i) => LN(i, i === 7 ? 4 : 1, x[0], x[3], x[1], x[2]))
        .concat([[59, 3, 4, '7'], [57, 3, 2, '6'], [55, 2, 5, '5'], [53, 2, 3, '4'], [52, 2, 2, '3'], [50, 1, 5, '2'], [48, 1, 3, '1 · home']].map((x, i) => LN(12 + i, i === 6 ? 4 : 1, x[0], x[3], x[1], x[2]))),
        bars: ['Up: W W H W W W H.', 'Down again to C, the home note (1).'] }),
      go: ['fretboard', 'e0', 'Open the major scale'] },
    { id: 't4', t: '4. Chords: notes stacked in thirds', b: '<p>A <b>chord</b> is three or more notes played together. The basic chord, a <b>triad</b>, takes every other note of the scale: <b>1, 3 and 5</b>. In C that is C, E and G. Every C chord shape on the guitar is just those three notes, repeated on different strings.</p>',
      demo: () => ({ bpm: 80, title: 'C, E and G, then all together', notes: [LN(0, 2, 48, '1 · C, the root', 1, 3), LN(2, 2, 52, '3 · E, the 3rd', 2, 2), LN(4, 2, 55, '5 · G, the 5th', 3, 0)].concat(LCH(8, 8, [-1, 3, 2, 0, 1, 0], 'Together: the C chord (C E G C E)')),
        bars: ['One by one: the root, the 3rd and the 5th.', 'All together: an open C chord is C, E, G, C and E.'] }),
      go: ['keys', null, 'See the chords of C'] },
    { id: 't5', t: '5. Major or minor: one fret', b: '<p>Move the <b>3rd</b> of a chord down one fret and a <b>major</b> chord becomes <b>minor</b>. That single note decides whether a chord sounds bright or sad. C major is C E G; C minor is C E♭ G.</p>',
      demo: () => ({ bpm: 80, title: 'C major, then C minor', notes: [LN(0, 1, 48, 'C', 1, 3), LN(1, 1, 52, 'E: the major 3rd', 2, 2), LN(2, 2, 55, 'G', 3, 0)].concat(LCH(4, 4, [-1, 3, 2, 0, 1, 0], 'C major: bright')).concat([LN(8, 1, 48, 'C', 1, 3), LN(9, 1, 51, 'E♭: the minor 3rd, one fret lower', 2, 1), LN(10, 2, 55, 'G', 3, 0)]).concat(LCH(12, 4, [-1, 3, 1, 0, 1, -1], 'C minor: darker')),
        bars: ['C major: the 3rd is E.', 'C minor: the 3rd drops one fret to E♭.'] }),
      go: ['keys', null, 'Compare major and minor keys'] },
    { id: 't6', t: '6. Chords in a key: I, IV, V and vi', b: '<p>Build a triad on every note of the major scale and you get the <b>chords of the key</b>, numbered with Roman numerals: big for major (I, IV, V), small for minor (ii, iii, vi), and vii° for the one diminished chord (B° in C, which works like a softer V). In C, <b>I</b> is C (home), <b>IV</b> is F, <b>V</b> is G (it wants to go home) and <b>vi</b> is Am (the sad one). Thousands of songs use only these four.</p>',
      demo: () => ({ bpm: 92, title: 'I – V – vi – IV in C', notes: LCH(0, 8, [-1, 3, 2, 0, 1, 0], 'I · C: home').concat(LCH(8, 8, [3, 2, 0, 0, 0, 3], 'V · G: tension, wants to go home')).concat(LCH(16, 8, [-1, 0, 2, 2, 1, 0], 'vi · Am: the sad relative')).concat(LCH(24, 8, [-1, -1, 3, 2, 1, 1], 'IV · F: open and hopeful')),
        bars: ['I: C, home.', 'V: G, tension.', 'vi: Am, the minor chord of the key.', 'IV: F, and back to the start.'] }),
      go: ['progression', null, 'Build a progression'] },
    { id: 't7', t: '7. The pentatonic box', b: '<p>The <b>pentatonic</b> scale has just 5 notes and no two of them are a half step apart, so nothing inside it rubs harshly. That is why most guitarists learn to improvise with it first. The <b>A minor pentatonic</b> is A C D E G; at the 5th fret it fits in one hand position, the famous “box”.</p>',
      demo: () => ({ bpm: 104, root: 9, title: 'A minor pentatonic, 5th position', chords: [0, 1, 2, 3].map(() => ({ name: 'Am', tones: [{ name: 'A', pc: 9, label: '1' }, { name: 'C', pc: 0, label: 'b3' }, { name: 'E', pc: 4, label: '5' }], beats: 4, frets: [5, 7, 7, 5, 5, 5] })),
        notes: (() => { const up = [[0, 5, 'A · 1'], [0, 8, 'C · ♭3'], [1, 5, 'D · 4'], [1, 7, 'E · 5'], [2, 5, 'G · ♭7'], [2, 7, 'A · 1'], [3, 5, 'C · ♭3'], [3, 7, 'D · 4'], [4, 5, 'E · 5'], [4, 8, 'G · ♭7'], [5, 5, 'A · 1'], [5, 8, 'C · ♭3']]; const seq = up.concat(up.slice(0, -1).reverse()); return seq.map((x, i) => LN(i, i === seq.length - 1 ? 4 : 1, OPEN[x[0]] + x[1], x[2], x[0], x[1])); })(),
        bars: ['Up the box: two notes on every string.', 'And back down to A, the root.', '', ''] }),
      go: ['fretboard', 'e5', 'Open the minor pentatonic'] },
    { id: 't8', t: '8. Beats and rhythm', b: '<p>Music moves on a steady <b>beat</b>, usually counted <b>1 2 3 4</b> (one bar). Split each beat in two and you get <b>8th notes</b>, counted <b>1 & 2 & 3 & 4 &</b>. Notes that start on the “&” instead of the number feel <b>syncopated</b>: that is where the groove comes from.</p>',
      demo: () => ({ bpm: 90, click: true, title: 'Quarters, 8ths, then off the beat', notes: [0, 2, 4, 6].map((s, i) => LN(s, 2, 57, String(i + 1))).concat([0, 1, 2, 3, 4, 5, 6, 7].map((s) => LN(8 + s, 1, 57, s % 2 ? '&' : String(s / 2 + 1)))).concat([LN(16, 1, 57, '1'), LN(17, 2, 60, '& (off the beat)'), LN(19, 1, 57, '& again'), LN(20, 1, 62, '3'), LN(21, 3, 64, '& held over 4')]),
        bars: ['Quarter notes: one note on every beat, 1 2 3 4.', '8th notes: two per beat, 1 & 2 & 3 & 4 &.', 'Syncopation: notes that start on the “&” push the groove forward.'] }),
      go: ['progression', null, 'Try strumming patterns'] },
    { id: 't9', t: '9. Intervals: the distance between two notes', b: '<p>An <b>interval</b> is the distance between two notes, counted in half steps (frets) and named by its size: a <b>major 3rd</b> is 4 frets, a <b>perfect 5th</b> 7 frets, an <b>octave</b> 12. Every chord and scale is a set of intervals measured from its root, which is where the numbers 1, ♭3, 5, ♭7 on this site come from.</p><p>On the guitar each interval is also a <b>shape</b> you can move anywhere: a 5th is one string up and two frets up (the power chord); an octave is two strings up and two frets up. Strings tuned E A D G B E sit a 4th apart, except G to B, a major 3rd, so any shape that crosses from the G string to the B string moves one fret higher.</p><p>Song openings help you hear them: a perfect 4th starts “Here Comes the Bride”, a perfect 5th starts “Twinkle, Twinkle”, an octave starts “Somewhere Over the Rainbow”.</p>',
      demo: () => ({ bpm: 96, title: 'Every interval up from C', notes: [[49, 1, 4, 'minor 2nd · 1 fret'], [50, 1, 5, 'major 2nd · 2 frets'], [51, 1, 6, 'minor 3rd · 3 frets'], [52, 2, 2, 'major 3rd · 4 frets'], [53, 2, 3, 'perfect 4th · 5 frets'], [54, 2, 4, 'tritone · 6 frets'], [55, 2, 5, 'perfect 5th · 7 frets'], [56, 2, 6, 'minor 6th · 8 frets'], [57, 3, 2, 'major 6th · 9 frets'], [58, 3, 3, 'minor 7th · 10 frets'], [59, 3, 4, 'major 7th · 11 frets'], [60, 3, 5, 'octave · 12 frets']].reduce((a, x, i) => a.concat([LN(i * 4, 2, 48, i ? '' : 'C, the root', 1, 3), LN(i * 4 + 2, 2, x[0], x[3], x[1], x[2])]), []),
        bars: ['C to D♭, then C to D: the 2nds.', 'C to E♭ and C to E: the minor and major 3rds that make a chord minor or major.', 'C to F, the perfect 4th, and C to F♯, the tritone (the most restless interval).', 'C to G, the perfect 5th (the power chord), and C to A♭.', 'C to A, then C to B♭: the ♭7 of a dominant chord.', 'C to B, the major 7th, and C to C, the octave.'] }),
      go: ['ear', null, 'Train your ear on intervals'] },
    { id: 't10', t: '10. Minor keys and the relative minor', b: '<p>Every major key has a <b>relative minor</b> that uses exactly the same notes, starting on its 6th note: C major and <b>A minor</b> share C D E F G A B. Only the home note changes, and with it the mood. The natural minor scale is <b>W H W W H W W</b>.</p><p>One problem: in natural minor the chord on the 5th note is <b>minor</b> (Em in A minor), and it pulls home only weakly, because G is a whole step below A. So songs in minor usually raise that note a half step (G becomes <b>G♯</b>), which makes the chord <b>E</b> or <b>E7</b>: a strong V that leads home. That raised 7th is the <b>harmonic minor</b> scale.</p><p>On the guitar the relative minor is three frets below the major: the A minor pentatonic box at fret 5 is also the C major pentatonic.</p>',
      demo: () => ({ bpm: 84, title: 'A minor: Em, then E7, going home', notes: LCH(0, 8, [-1, 0, 2, 2, 1, 0], 'i · Am: home in A minor').concat(LCH(8, 8, [0, 2, 2, 0, 0, 0], 'v · Em: natural minor, a weak pull')).concat(LCH(16, 8, [-1, 0, 2, 2, 1, 0], 'Am')).concat(LCH(24, 8, [0, 2, 0, 1, 0, 0], 'V7 · E7: G♯ is a half step below A')).concat(LCH(32, 8, [-1, 0, 2, 2, 1, 0], 'Am: home, and this time it lands')),
        bars: ['Am: the same notes as C major, but A is home.', 'Em: the 5th chord of natural minor. It barely pulls.', 'Back to Am.', 'E7: raise G to G♯ (harmonic minor) and the pull is strong.', 'Am: a real arrival.'] }),
      go: ['fretboard', 'e2', 'Open the harmonic minor'] },
    { id: 't11', t: '11. Seventh chords', b: '<p>Stack one more third on a triad and you get a <b>seventh chord</b>, with four notes: 1, 3, 5 and 7. Four kinds cover almost everything:</p><p><b>maj7</b> (1 3 5 7): soft and dreamy. <b>7</b>, the dominant 7th (1 3 5 ♭7): bluesy, and it wants to move on. <b>m7</b> (1 ♭3 5 ♭7): mellow minor. <b>m7♭5</b>, or half-diminished ø (1 ♭3 ♭5 ♭7): tense, and it leads to V in minor keys.</p><p>Build a 7th chord on every note of C major and you get <b>Cmaj7 Dm7 Em7 Fmaj7 G7 Am7 Bm7♭5</b>. Only one of them, the V, is a dominant 7th, which is why G7 points so clearly at C. The <b>ii–V–I</b> (Dm7 – G7 – Cmaj7) is the core move of jazz.</p>',
      demo: () => ({ bpm: 80, title: 'Four kinds of 7th chord, then a ii–V–I', notes: LCH(0, 8, [-1, 3, 2, 0, 0, 0], 'Cmaj7: 1 3 5 7, soft').concat(LCH(8, 8, [-1, 3, 2, 3, 1, 0], 'C7: the ♭7 adds a bluesy pull')).concat(LCH(16, 8, [-1, 3, 1, 3, 1, -1], 'Cm7: minor 3rd and ♭7, mellow')).concat(LCH(24, 8, [-1, 2, 3, 2, 3, -1], 'Bm7♭5: tense, half-diminished')).concat(LCH(32, 8, [-1, -1, 0, 2, 1, 1], 'ii · Dm7')).concat(LCH(40, 8, [3, 2, 0, 0, 0, 1], 'V · G7')).concat(LCH(48, 16, [-1, 3, 2, 0, 0, 0], 'I · Cmaj7: home')),
        bars: ['Cmaj7: a major 7th on top.', 'C7: the dominant 7th, with B♭.', 'Cm7: the minor 7th chord.', 'Bm7♭5: the half-diminished chord.', 'ii: Dm7.', 'V: G7, the only dominant 7th in the key.', 'I: Cmaj7, home.', ''] }),
      go: ['keys', null, 'See the 7th chords of any key'] },
    { id: 't12', t: '12. The circle of fifths', b: '<p>Go up a <b>perfect 5th</b> from C and you reach G; keep going and you pass through every key once before you come back to C: <b>C G D A E B F♯ / G♭ D♭ A♭ E♭ B♭ F</b>. That loop is the <b>circle of fifths</b>.</p><p>It does three jobs. Each step clockwise <b>adds one sharp</b> (G has F♯, D adds C♯…) and each step the other way adds one flat. Keys next to each other share six of their seven notes, so they are the easiest to <b>change key</b> to. And the <b>I, IV and V</b> of a key sit side by side: F, C and G for C major.</p><p>Chords also love to move <b>down a fifth</b> (counter-clockwise): Am – Dm – G – C walks home around the circle, and so does the ii–V–I.</p>',
      demo: () => ({ bpm: 88, title: 'Around the circle: Am – Dm – G7 – C', notes: LCH(0, 8, [-1, 0, 2, 2, 1, 0], 'vi · Am').concat(LCH(8, 8, [-1, -1, 0, 2, 3, 1], 'ii · Dm: a 5th down from A')).concat(LCH(16, 8, [3, 2, 0, 0, 0, 1], 'V · G7: a 5th down from D')).concat(LCH(24, 8, [-1, 3, 2, 0, 1, 0], 'I · C: a 5th down from G, home')),
        bars: ['Am, the vi chord.', 'Down a 5th: Dm.', 'Down a 5th: G7.', 'Down a 5th: C, home.'] }),
      go: ['keys', null, 'Explore the keys'] },
    { id: 't13', t: '13. Modes: one set of notes, a different home', b: '<p>Play the notes of C major but treat a different note as home and you get a <b>mode</b>. Each one has its own colour, and each is easiest to learn as the major or minor scale with one note changed:</p><p><b>Lydian</b>: major with a raised 4th (♯4), the brightest. <b>Ionian</b>: the major scale. <b>Mixolydian</b>: major with a ♭7, the sound of rock and of dominant 7th chords. <b>Dorian</b>: minor with a raised 6th, the sound of funk and soul vamps. <b>Aeolian</b>: the natural minor. <b>Phrygian</b>: minor with a ♭2, dark and Spanish-sounding. <b>Locrian</b>: minor with ♭2 and ♭5, the darkest and rarely used as a home.</p><p>To hear a mode, keep its home note sounding (a drone or one chord) and lean on its special note.</p>',
      demo: () => { const C = { name: 'C', tones: [{ name: 'C', pc: 0, label: '1' }, { name: 'E', pc: 4, label: '3' }, { name: 'G', pc: 7, label: '5' }], beats: 4, frets: [-1, 3, 2, 0, 1, 0] };
        const run = (from, sev, lab) => [[48, 1, 3, '1'], [50, 1, 5, '2'], [52, 2, 2, '3'], [53, 2, 3, '4'], [55, 2, 5, '5'], [57, 3, 2, '6'], [sev[0], 3, sev[1], sev[2]], [60, 3, 5, '1']].map((x, i) => LN(from + i, i === 7 ? 1 : 1, x[0], i === 0 ? lab : x[3], x[1], x[2]));
        return { bpm: 100, root: 0, title: 'C Ionian, then C Mixolydian', chords: [C, C, C, C], notes: run(0, [59, 4, '7'], 'C Ionian (major)').concat(run(8, [59, 4, '7'], '')).concat(run(16, [58, 3, '♭7: Mixolydian'], 'C Mixolydian')).concat(run(24, [58, 3, '♭7'], '')),
          bars: ['C major (Ionian), over a C chord.', 'Again: B, the 7th, leads up to C.', 'C Mixolydian: the same, with B♭.', 'The ♭7 makes it rock instead of resolve.'] }; },
      go: ['fretboard', 'e14', 'Open the Mixolydian mode'] },
    { id: 't14', t: '14. The CAGED system: one chord all over the neck', b: '<p>The open chords <b>C, A, G, E and D</b> are also five moveable shapes. Slide each one up the neck and it becomes a different chord, and the five shapes of any one chord <b>link up end to end</b> in that order: C, A, G, E, D, then C again an octave higher.</p><p>For a C chord: the open <b>C shape</b>, the <b>A shape</b> barred at fret 3, the <b>G shape</b> around fret 5, the <b>E shape</b> barred at fret 8, the <b>D shape</b> at fret 10. Each shape has its root in a known place, so once you know where the roots are you can find any chord anywhere. The same five areas hold five scale patterns and arpeggios, which is how CAGED maps the whole neck.</p><p>It works only in standard tuning, and the G and D shapes are awkward as full chords: players usually use just part of them.</p>',
      demo: () => ({ bpm: 76, title: 'One C chord in five places', notes: LCH(0, 8, [-1, 3, 2, 0, 1, 0], 'C shape · open').concat(LCH(8, 8, [-1, 3, 5, 5, 5, 3], 'A shape · fret 3')).concat(LCH(16, 8, [8, 7, 5, 5, 5, 8], 'G shape · fret 5')).concat(LCH(24, 8, [8, 10, 10, 9, 8, 8], 'E shape · fret 8')).concat(LCH(32, 8, [-1, -1, 10, 12, 13, 12], 'D shape · fret 10')),
        bars: ['The C shape: the open C chord.', 'The A shape: an A chord barred at fret 3 is C.', 'The G shape, around fret 5.', 'The E shape: an E chord barred at fret 8.', 'The D shape at fret 10. Next comes the C shape again at fret 12.'] }),
      go: ['progression', null, 'Try shapes on the chord page'] },
  ];
  // examples for the improvising lessons: short and over the same backing as the lesson
  const LT_IMPROV_DEMO = [
    () => ({ bpm: 88, chords: LT_BLUES(), title: 'Three notes, a rest, the same idea again', notes: [LB(0, 0, 2, 69, 'A'), LB(0, 2, 1, 72, 'C'), LB(0, 3, 1, 69, 'A'), LB(0, 4, 4, 64, 'E'), LB(2, 0, 2, 69, 'A'), LB(2, 2, 1, 72, 'C'), LB(2, 3, 1, 69, 'A'), LB(2, 4, 4, 64, 'E'), LB(3, 2, 1, 72, 'C'), LB(3, 3, 1, 69, 'A'), LB(3, 4, 4, 69, 'A: the root')],
      bars: ['A short idea with only A, C and E.', 'A whole bar of rest: let it breathe.', 'The same idea again: repeating makes it a melody.', 'A small ending that lands on A.'] }),
    () => ({ bpm: 88, chords: LT_BLUES(), title: 'Two questions, two answers', notes: [LB(0, 0, 1, 64), LB(0, 1, 1, 67), LB(0, 2, 1, 69), LB(0, 3, 3, 72, 'C: stops up high, unsettled'), LB(1, 0, 1, 72), LB(1, 1, 1, 69), LB(1, 2, 2, 67), LB(1, 4, 4, 69, 'A: comes home'), LB(2, 0, 1, 69), LB(2, 1, 1, 72), LB(2, 2, 2, 74), LB(2, 4, 4, 76, 'E: a higher question'), LB(3, 0, 1, 74), LB(3, 1, 1, 72), LB(3, 2, 2, 67), LB(3, 4, 4, 69, 'A: the answer')],
      bars: ['Question: rises and stops on C.', 'Answer: falls back to A, the root.', 'A new question, higher, ending on E.', 'Its answer, home on A again.'] }),
    () => ({ bpm: 88, chords: LT_BLUES(), title: 'One note, different rhythms', notes: [LB(0, 0, 1, 69), LB(0, 1, 2, 69), LB(0, 3, 1, 69), LB(0, 4, 2, 69), LB(1, 0, 1, 69), LB(1, 1, 2, 69), LB(1, 3, 1, 69), LB(1, 4, 2, 69), LB(2, 1, 1, 69, 'off the beat'), LB(2, 3, 1, 69), LB(2, 5, 2, 69), LB(3, 0, 1, 72), LB(3, 1, 2, 69), LB(3, 3, 1, 67), LB(3, 4, 4, 69)],
      bars: ['A rhythm on one note: short, long, short, long.', 'The same rhythm again: now it is a hook.', 'Moved off the beat: same note, new feel.', 'The first rhythm on other notes: C, A, G, A.'] }),
    () => ({ bpm: 88, chords: LT_BLUES(), title: 'Play, rest, play, rest', notes: [LB(0, 0, 1, 64), LB(0, 1, 1, 67), LB(0, 2, 2, 69), LB(0, 4, 2, 72), LB(0, 6, 2, 69), LB(2, 0, 1, 72), LB(2, 1, 1, 74), LB(2, 2, 2, 76), LB(2, 4, 4, 74)],
      bars: ['A phrase.', 'Silence: the listener hears what you played.', 'The next phrase lands harder after the space.', 'Silence again.'] }),
    () => ({ bpm: 96, chords: ldChords('axis', 0, false, 4), title: 'Every bar starts and ends on a chord tone', notes: [LB(0, 0, 2, 64, 'E: 3rd of C'), LB(0, 2, 2, 62), LB(0, 4, 4, 67, 'G: 5th of C'), LB(1, 0, 2, 67, 'G: root of G'), LB(1, 2, 1, 64), LB(1, 3, 1, 62, 'D: 5th of G'), LB(1, 4, 4, 67), LB(2, 0, 2, 69, 'A: root of Am'), LB(2, 2, 1, 67), LB(2, 3, 1, 64), LB(2, 4, 4, 60, 'C: 3rd of Am'), LB(3, 0, 2, 69, 'A: 3rd of F'), LB(3, 2, 1, 67), LB(3, 4, 4, 72, 'C: 5th of F')],
      bars: ['C: E (3rd) to G (5th).', 'G: G (root), through E, to D (5th).', 'Am: A (root) down to C (3rd).', 'F: A (3rd) up to C (5th).'] }),
    () => ({ bpm: 96, chords: ldChords('251', 0, true, 3), title: 'Guide tones: F, F, E', notes: [LB(0, 0, 1, 74), LB(0, 1, 1, 72), LB(0, 2, 1, 69), LB(0, 3, 1, 67), LB(0, 4, 4, 65, 'F: 3rd of Dm7'), LB(1, 0, 6, 65, 'F stays: now the 7th of G7'), LB(1, 6, 1, 67), LB(1, 7, 1, 66), LB(2, 0, 8, 64, 'E: 3rd of Cmaj7')],
      bars: ['Dm7: down to F, its 3rd.', 'G7: F holds over the change; it is now the 7th.', 'Cmaj7: F falls a half step to E, the 3rd.'] }),
    () => ({ bpm: 96, chords: ldChords('axis', 0, false, 4), title: 'A half step into every chord', notes: [LB(0, 0, 1, 63, 'D♯ (not in the key)'), LB(0, 1, 3, 64, 'into E, 3rd of C'), LB(0, 4, 2, 67), LB(0, 6, 2, 64), LB(1, 0, 1, 70, 'A♯'), LB(1, 1, 3, 71, 'into B, 3rd of G'), LB(1, 4, 4, 67), LB(2, 0, 1, 68, 'G♯'), LB(2, 1, 3, 69, 'into A, root of Am'), LB(2, 4, 4, 72), LB(3, 0, 1, 66, 'F♯, from above'), LB(3, 1, 3, 65, 'into F, root of F'), LB(3, 4, 4, 69)],
      bars: ['D♯ slides up into E.', 'A♯ slides up into B.', 'G♯ slides up into A.', 'F♯ slides down into F.'] }),
    () => ({ bpm: 88, chords: LT_BLUES(), title: 'One motif, four ways', notes: [LB(0, 0, 1, 69), LB(0, 1, 1, 72), LB(0, 2, 2, 74), LB(0, 4, 4, 72, 'the motif'), LB(1, 0, 1, 69), LB(1, 1, 1, 72), LB(1, 2, 2, 74), LB(1, 4, 4, 72, 'repeated'), LB(2, 0, 1, 72), LB(2, 1, 1, 74), LB(2, 2, 2, 76), LB(2, 4, 4, 74, 'one step higher'), LB(3, 1, 1, 69), LB(3, 2, 1, 72), LB(3, 3, 2, 74), LB(3, 5, 3, 69, 'later, with a new ending')],
      bars: ['The motif: A C D C.', 'Repeat it.', 'Sequence: the same shape one scale step higher.', 'Displace it (half a beat later) and change the ending.'] }),
    () => ({ bpm: 92, chords: LT_BLUES(), title: 'Low and calm → busy and high → home', notes: [LB(0, 0, 2, 57, 'low'), LB(0, 4, 4, 60), LB(1, 0, 1, 64), LB(1, 1, 1, 67), LB(1, 2, 2, 69), LB(1, 4, 1, 67), LB(1, 5, 1, 64), LB(1, 6, 2, 67), LB(2, 0, 1, 72), LB(2, 1, 1, 74), LB(2, 2, 1, 76), LB(2, 3, 1, 79, 'the peak'), LB(2, 4, 1, 76), LB(2, 5, 1, 74), LB(2, 6, 2, 76), LB(3, 0, 2, 74), LB(3, 2, 2, 72), LB(3, 4, 4, 69, 'home on A')],
      bars: ['Start low and sparse.', 'Climb and get busier.', 'The peak: highest and busiest.', 'Come back down and land on A.'] }),
  ];
  const LD = { id: null, timers: [], out: null, specs: {} };
  // note names spelled from the example's home note: ♭3, ♭5, ♭6, ♭7 and ♭2 with flats, the rest with sharps
  const ldName = (m, root) => { const r0 = ((root || 0) % 12 + 12) % 12, rel = ((m - r0) % 12 + 12) % 12; return ([5, 10, 3, 8, 1, 6].includes(r0) || [1, 3, 6, 8, 10].includes(rel) ? FLAT_NAMES : SHARP_NAMES)[((m % 12) + 12) % 12].replace('#', '♯'); };
  // one hand position for a list of notes (notes that say where they are played keep their place)
  function ldPositions(notes) {
    let hand = 5, prev = null;
    return notes.map((n) => {
      if (Number.isInteger(n.s)) { prev = { s: n.s, f: n.f }; if (n.f > 0) hand = hand * 0.6 + n.f * 0.4; return prev; }
      let best = null, bs = Infinity;
      for (let s = 0; s < 6; s++) {
        const f = n.midi - OPEN[s];
        if (f < 0 || f > MAX_FRET) continue;
        const sc = (f === 0 ? Math.max(0, hand - 3) * 0.8 + 0.4 : Math.abs(f - hand)) + (prev ? Math.abs(s - prev.s) * 0.35 : 0);
        if (sc < bs) { bs = sc; best = { s, f }; }
      }
      if (best && best.f > 0) hand = hand * 0.7 + best.f * 0.3;
      prev = best;
      return best;
    });
  }
  function ldDrawNeck(id) {
    const spec = LD.specs[id];
    const svg = document.querySelector('[data-ldneck="' + id + '"]');
    if (!spec || !svg) return;
    const pos = spec.pos;
    const seen = new Map();
    pos.forEach((p, i) => { if (p && !seen.has(p.s + ':' + p.f)) seen.set(p.s + ':' + p.f, { s: p.s, f: p.f, midi: spec.notes[i].midi }); });
    const places = Array.from(seen.values());
    const fr = places.map((p) => p.f);
    let rf = fr.length ? Math.max(0, Math.min.apply(null, fr) - 1) : 0, rt = fr.length ? Math.min(MAX_FRET, Math.max.apply(null, fr) + 1) : 12;
    if (rt - rf < 6) { rt = Math.min(MAX_FRET, rf + 6); rf = Math.max(0, rt - 6); }
    // fill the width: show more frets around the notes until the neck reaches the right edge (at a comfortable height)
    const xa = (f) => (f <= 0 ? 0 : Math.max(0, fx(f - 1) - 6)), xb = (f) => (f >= MAX_FRET ? VBW : fx(f) + 8);
    const cw = (svg.parentNode && svg.parentNode.clientWidth) || 0;
    if (cw > 0) {
      const want = VBH * cw / 250;
      while (xb(rt) - xa(rf) < want && (rf > 0 || rt < MAX_FRET)) { if (rt < MAX_FRET) rt++; if (xb(rt) - xa(rf) < want && rf > 0) rf--; }
    }
    const root = spec.root === undefined ? spec.notes[0].midi % 12 : spec.root;
    const dots = places.map((p) => ({ s: p.s, f: p.f, note: { pc: p.midi % 12, name: ldName(p.midi, root), label: '' }, chordRoot: p.midi % 12 === root }));
    const x0 = xa(rf), x1 = xb(rt);
    svg.setAttribute('viewBox', x0.toFixed(1) + ' 0 ' + (x1 - x0).toFixed(1) + ' ' + VBH);
    svg.style.minWidth = Math.round((x1 - x0) * 0.55) + 'px';
    svg.setAttribute('data-ldw', String(cw));
    const keep = S.labels; S.labels = 'note';
    svg.innerHTML = boardSvg(dots, []);
    S.labels = keep;
  }
  function ldSpec(id) {
    if (LD.specs[id]) return LD.specs[id];
    let spec = null;
    const t = LT_THEORY.find((x) => x.id === id);
    if (t) spec = t.demo();
    else if (/^i\d+$/.test(id)) spec = LT_IMPROV_DEMO[+id.slice(1)]();
    else if (/^st-/.test(id)) { const L = LT_STYLES.find((x) => 'st-' + x.id === id); if (L) spec = ldStyleSpec(L); }
    else if (/^s\d+$/.test(id)) { const S0 = LT_SONGS.find((x) => x.id === id); if (S0) spec = ldSongSpec(S0); }
    else if (/^x/.test(id)) {
      const e = IM_EXAMPLES.find((x) => 'x' + x.id === id);
      if (e) spec = { bpm: e.set.bpm || 92, chords: ldChords(e.set.backing, e.set.key, e.set.seventh, (e.set.reps || 1) * (COMMON_PROGS.find((d) => d.id === e.set.backing) || { steps: [] }).steps.length), notes: e.notes.map((n) => Object.assign({}, n)), bars: e.bars, root: e.set.key, title: e.t };
    }
    if (!spec) return null;
    spec.notes.sort((a, b) => a.step - b.step || a.midi - b.midi);
    spec.pos = ldPositions(spec.notes);
    const last = spec.notes.reduce((m, n) => Math.max(m, n.step + n.len), 0);
    spec.barsN = Math.max(spec.chords ? spec.chords.length : 0, Math.ceil(last / (4 * (spec.grid || 2))), (spec.bars || []).filter(Boolean).length);
    LD.specs[id] = spec;
    return spec;
  }
  // ---------------------------------------------------------------------------------------------
  // Ear training: the three drills aural-skills courses start with. Intervals; chord qualities; and scale degrees,
  // where a cadence first sets the key and then one note sounds (the order of Baylor's open ear-training course:
  // do, mi and sol first, then every degree). Questions you miss come back more often.
  const EAR_IV = { 1: ['m2', 'minor 2nd'], 2: ['M2', 'major 2nd'], 3: ['m3', 'minor 3rd'], 4: ['M3', 'major 3rd'], 5: ['P4', 'perfect 4th'], 6: ['TT', 'tritone'], 7: ['P5', 'perfect 5th'], 8: ['m6', 'minor 6th'], 9: ['M6', 'major 6th'], 10: ['m7', 'minor 7th'], 11: ['M7', 'major 7th'], 12: ['P8', 'octave'] };
  const EAR_SONG = { 2: '“Happy Birthday” (first two notes)', 4: '“When the Saints Go Marching In”', 5: '“Here Comes the Bride”', 7: '“Twinkle, Twinkle, Little Star”', 9: '“My Bonnie Lies over the Ocean”', 12: '“Somewhere Over the Rainbow”' };
  const EAR_CH = {
    maj: { iv: [0, 4, 7], n: 'major', feel: 'bright and settled' }, min: { iv: [0, 3, 7], n: 'minor', feel: 'darker, still settled' },
    dim: { iv: [0, 3, 6], n: 'diminished', feel: 'tight and unstable: it wants to move' }, aug: { iv: [0, 4, 8], n: 'augmented', feel: 'stretched and unresolved, like a question' },
    maj7: { iv: [0, 4, 7, 11], n: 'maj7', feel: 'soft and dreamy: a major chord with a gentle rub on top' }, dom7: { iv: [0, 4, 7, 10], n: '7 (dominant)', feel: 'bluesy and restless: it wants to go somewhere' },
    m7: { iv: [0, 3, 7, 10], n: 'm7', feel: 'mellow minor, relaxed' }, hd: { iv: [0, 3, 6, 10], n: 'm7♭5 (ø)', feel: 'dark and tense, a diminished chord with a softer top' },
  };
  const EAR_DG = { 0: ['1', 'do', 'home: completely at rest'], 2: ['2', 're', 'leans down to 1'], 4: ['3', 'mi', 'stable, part of the home chord'], 5: ['4', 'fa', 'leans down to 3'], 7: ['5', 'sol', 'stable, part of the home chord'], 9: ['6', 'la', 'leans down to 5'], 11: ['7', 'ti', 'the leading note: pulls hard up to 1'] };
  // progressions: the loops songs are built on (the Lessons' Part 5 has more songs for each)
  const EAR_PR = {
    p145: { n: 'I – IV – V – I', ch: [[0, 'M'], [5, 'M'], [7, 'M'], [0, 'M']], ex: 'the basic way home: the three main chords of a key, then back to I' },
    p1564: { n: 'I – V – vi – IV', ch: [[0, 'M'], [7, 'M'], [9, 'm'], [5, 'M']], ex: 'the four-chord loop of “Let It Be” and “With or Without You”' },
    p1645: { n: 'I – vi – IV – V', ch: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'M']], ex: 'the 1950s loop of “Stand by Me”' },
    p6415: { n: 'vi – IV – I – V', ch: [[9, 'm'], [5, 'M'], [0, 'M'], [7, 'M']], ex: 'the same four chords starting on the minor one, as in “Zombie”' },
    p251: { n: 'ii – V – I', ch: [[2, 'm'], [7, 'M'], [0, 'M'], [0, 'M']], ex: 'the core move of jazz' },
    mand: { n: 'i – ♭VII – ♭VI – V (minor)', minor: true, ch: [[0, 'm'], [10, 'M'], [8, 'M'], [7, 'M']], ex: 'the Andalusian cadence of “Hit the Road Jack”' },
    m145: { n: 'i – iv – V – i (minor)', minor: true, ch: [[0, 'm'], [5, 'm'], [7, 'M'], [0, 'm']], ex: 'a minor key going home through a major V' },
  };
  const EAR_SETS = {
    iv: [{ t: '4th, 5th, octave', items: [5, 7, 12] }, { t: '+ 2nds and 3rds', items: [2, 3, 4, 5, 7, 12] }, { t: '+ 6ths and 7ths', items: [2, 3, 4, 5, 7, 8, 9, 10, 11, 12] }, { t: 'All twelve', items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }],
    ch: [{ t: 'Major or minor', items: ['maj', 'min'] }, { t: '+ diminished, augmented', items: ['maj', 'min', 'dim', 'aug'] }, { t: 'Seventh chords', items: ['maj7', 'dom7', 'm7', 'hd'] }, { t: 'All eight', items: ['maj', 'min', 'dim', 'aug', 'maj7', 'dom7', 'm7', 'hd'] }],
    dg: [{ t: '1, 3 and 5', items: [0, 4, 7] }, { t: '1 to 5', items: [0, 2, 4, 5, 7] }, { t: 'All seven', items: [0, 2, 4, 5, 7, 9, 11] }],
    pr: [{ t: 'Three loops', items: ['p145', 'p1564', 'p1645'] }, { t: '+ vi–IV–I–V, ii–V–I', items: ['p145', 'p1564', 'p1645', 'p6415', 'p251'] }, { t: '+ two minor ones', items: ['p145', 'p1564', 'p1645', 'p6415', 'p251', 'mand', 'm145'] }],
    // melodies: write down a short tune that starts on 1, after the key is set (each level adds notes and length)
    me: [{ t: '3 notes: 1, 2, 3', items: [0, 2, 4], len: 3 }, { t: '4 notes: 1 to 5', items: [0, 2, 4, 5, 7], len: 4 }, { t: '4 notes: whole scale', items: [0, 2, 4, 5, 7, 9, 11], len: 4 }],
    // rhythms: which one-bar rhythm did you hear (8th notes, then 16ths)?
    rh: [{ t: '8th notes', items: [], cells: 8 }, { t: '16th notes', items: [], cells: 16 }],
  };
  const EAR = { mode: 'iv', lvl: { iv: 0, ch: 0, dg: 0, pr: 0, me: 0, rh: 0 }, dir: 'up', q: null, got: null, right: 0, total: 0, streak: 0, stats: {}, last: null };
  try { const sv = JSON.parse(localStorage.getItem('fretboard-ear') || 'null'); if (sv) { Object.assign(EAR.lvl, sv.lvl || {}); EAR.stats = sv.stats || {}; if (sv.dir) EAR.dir = sv.dir; if (EAR_SETS[sv.mode]) EAR.mode = sv.mode; } } catch (e) {}
  const earSave = () => { try { localStorage.setItem('fretboard-ear', JSON.stringify({ lvl: EAR.lvl, stats: EAR.stats, dir: EAR.dir, mode: EAR.mode })); } catch (e) {} try { progDirty(); } catch (e) {} };
  const earLabel = (mode, it) => (mode === 'iv' ? EAR_IV[it][1] : mode === 'ch' ? EAR_CH[it].n : mode === 'pr' ? EAR_PR[it].n : mode === 'rh' ? 'rhythm ' + it : EAR_DG[it][0] + ' · ' + EAR_DG[it][1]);
  const earShort = (mode, it) => (mode === 'iv' ? EAR_IV[it][0] : mode === 'ch' ? EAR_CH[it].n : mode === 'pr' ? EAR_PR[it].n : mode === 'rh' ? String.fromCharCode(64 + it) : EAR_DG[it][0]);
  // a rhythm as boxes, one per 8th (or 16th): filled where a note starts
  const earCells = (pat) => `<span class="earrh">${pat.map((v, i) => `<i class="${v ? 'on' : ''}${i % (pat.length / 4) === 0 ? ' beat' : ''}"></i>`).join('')}</span>`;
  function earPick() {
    const items = EAR_SETS[EAR.mode][EAR.lvl[EAR.mode]].items;
    if (EAR.mode === 'me' || EAR.mode === 'rh') return 0;
    // missed items come back more often (each item's weight grows with how often it was missed lately)
    const w = items.map((it) => { const s = EAR.stats[EAR.mode + ':' + it]; const miss = s ? (s.n - s.ok) / Math.max(1, s.n) : 0.5; return (it === EAR.last && items.length > 2 ? 0.3 : 1) * (1 + 3 * miss); });
    let r = Math.random() * w.reduce((a, b) => a + b, 0), k = 0;
    while (k < items.length - 1 && (r -= w[k]) > 0) k++;
    return items[k];
  }
  function earNew() {
    const it = earPick(), rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const q = { mode: EAR.mode, it };
    if (EAR.mode === 'iv') { q.root = rnd(48, 72 - it); q.dir = EAR.dir === 'mix' ? ['up', 'down', 'together'][rnd(0, 2)] : EAR.dir; }
    else if (EAR.mode === 'ch') q.root = rnd(45, 57);
    else if (EAR.mode === 'pr') q.tonic = rnd(0, 11);
    else if (EAR.mode === 'me') {
      const L = EAR_SETS.me[EAR.lvl.me], seq = [0];
      while (seq.length < L.len) { const prev = seq[seq.length - 1]; const near = L.items.filter((d) => d !== prev && Math.abs(L.items.indexOf(d) - L.items.indexOf(prev)) <= 2); seq.push(near[rnd(0, near.length - 1)]); }
      q.seq = seq; q.tonic = rnd(48, 59); q.picks = [0];   // the first note (1) is given
    } else if (EAR.mode === 'rh') {
      const n = EAR_SETS.rh[EAR.lvl.rh].cells, make = () => Array.from({ length: n }, (_, i) => (i === 0 ? 1 : Math.random() < (n === 8 ? 0.5 : 0.42) ? 1 : 0));
      const key = (a) => a.join('');
      const right = make(), opts = [right];
      // the wrong answers differ from the right one in one or two places, so you have to really listen
      let guard = 0;
      while (opts.length < 4 && guard++ < 200) { const o = right.slice(), k = rnd(1, 2); for (let j = 0; j < k; j++) { const i = rnd(1, n - 1); o[i] = 1 - o[i]; } if (!opts.some((x) => key(x) === key(o))) opts.push(o); }
      for (let i = opts.length - 1; i > 0; i--) { const j = rnd(0, i); [opts[i], opts[j]] = [opts[j], opts[i]]; }
      q.opts = opts; q.it = opts.indexOf(right) + 1; q.bpm = n === 8 ? 84 : 66;
    }
    else { q.tonic = rnd(48, 59); }
    if (EAR.mode === 'me' || EAR.mode === 'rh') q.it = q.it || 0;
    EAR.q = q; EAR.got = null; EAR.last = it;
    earRender(); earPlay();
  }
  // the sound of a question (or of any answer, for comparing)
  function earSound(q, it, at) {
    const c = audio();
    if (!c) return 0;
    const t0 = c.currentTime + 0.05 + (at || 0);
    if (q.mode === 'iv') {
      const a = q.root, b = q.root + it;
      if (q.dir === 'together') { pluckAt(a, t0, 1.6); pluckAt(b, t0, 1.6); return 1.7; }
      const [x, y] = q.dir === 'down' ? [b, a] : [a, b];
      pluckAt(x, t0, 1.0); pluckAt(y, t0 + 0.75, 1.3); return 2.1;
    }
    if (q.mode === 'ch') { EAR_CH[it].iv.forEach((v, i) => pluckAt(q.root + v, t0 + i * 0.035, 2)); return 2.1; }
    if (q.mode === 'pr') {
      // each chord: its root in the bass and the triad folded into one octave around middle C, a bar apart
      EAR_PR[it].ch.forEach(([d, qq], k) => {
        const r = (q.tonic + d) % 12, tri = [0, qq === 'm' ? 3 : 4, 7].map((v) => { let m = 55 + ((r + v - 55) % 12 + 12) % 12; return m; });
        pluckAt(40 + ((r - 40) % 12 + 12) % 12, t0 + k * 1.1, 1.2);
        tri.forEach((m, i) => pluckAt(m, t0 + k * 1.1 + 0.02 + i * 0.025, 1.1));
      });
      return 4.6;
    }
    if (q.mode === 'rh') {
      const n = q.opts[0].length, beat = 60 / q.bpm, cell = beat * 4 / n;
      for (let b = 0; b < 8; b++) clickAt(t0 + b * beat, b % 4 === 0);
      q.opts[it - 1].forEach((v, i) => { if (v) pluckAt(57, t0 + 4 * beat + i * cell, Math.min(0.5, cell * 1.6)); });
      return 8 * beat;
    }
    return 0;
  }
  function earCadence(q, at) {
    const c = audio();
    if (!c) return 0;
    const t = q.tonic, t0 = c.currentTime + 0.05 + (at || 0);
    [[t - 12, t, t + 4, t + 7], [t - 7, t, t + 5, t + 9], [t - 5, t - 1, t + 2, t + 7], [t - 12, t, t + 4, t + 7]].forEach((ch, k) => ch.forEach((m, i) => pluckAt(m, t0 + k * 0.6 + i * 0.02, 0.9)));
    return 2.6;
  }
  function earPlay(what) {
    const q = EAR.q;
    if (!q) return;
    if (q.mode === 'dg') {
      const c = audio();
      if (!c) return;
      const d = what === 'note' ? 0 : earCadence(q);
      pluckAt(q.tonic + q.it, c.currentTime + 0.05 + d + (d ? 0.35 : 0), 1.6);
      return;
    }
    if (q.mode === 'me') {
      const c = audio();
      if (!c) return;
      const d = what === 'note' ? 0 : earCadence(q) + 0.4;
      q.seq.forEach((g, i) => pluckAt(q.tonic + g, c.currentTime + 0.05 + d + i * 0.6, 0.9));
      return;
    }
    earSound(q, q.it);
  }
  function earShape(k) {
    // the same interval as a shape on the neck (strings a 4th apart; one fret more across the G and B strings)
    const opts = [[0, k], [1, k - 5], [2, k - 10]].filter(([, d]) => Math.abs(d) <= 4).sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]) || a[0] - b[0]);
    const say = ([n, d]) => (n === 0 ? `${d} fret${d === 1 ? '' : 's'} up the same string` : `${n === 1 ? 'one string' : 'two strings'} higher, ${d === 0 ? 'same fret' : Math.abs(d) + ' fret' + (Math.abs(d) === 1 ? '' : 's') + (d > 0 ? ' up' : ' back')}`);
    return opts.slice(0, 2).map(say).join(', or ') + (opts.some(([n]) => n) ? ' (one fret further up when the shape crosses from the G string to the B string)' : '');
  }
  function earAnswer(it) {
    const q = EAR.q;
    if (!q || EAR.got !== null) return;
    if (q.mode === 'me') {
      // a melody is answered note by note; it is marked once every note is in
      q.picks.push(it);
      pluckAt(q.tonic + it, audio() ? audio().currentTime + 0.02 : 0, 0.7);
      if (q.picks.length < q.seq.length) { earRender(); return; }
      it = q.picks.join(',');
      q.it = q.seq.join(',');
    }
    EAR.got = it;
    const ok = String(it) === String(q.it), key = q.mode + ':' + (q.mode === 'me' || q.mode === 'rh' ? 'L' + EAR.lvl[q.mode] : q.it);
    // each item remembers its last 20 answers, so the score follows how you hear it now
    const s = EAR.stats[key] || { h: '' };
    s.h = ((s.h || '') + (ok ? '1' : '0')).slice(-20); s.n = s.h.length; s.ok = s.h.replace(/0/g, '').length;
    EAR.stats[key] = s;
    EAR.total++; if (ok) { EAR.right++; EAR.streak++; } else EAR.streak = 0;
    earSave();
    earRender();
  }
  function earRender() {
    const el = $('earBody');
    if (!el) return;
    const sets = EAR_SETS[EAR.mode], lvl = sets[EAR.lvl[EAR.mode]] || sets[0], q = EAR.q && EAR.q.mode === EAR.mode ? EAR.q : null;
    const items = EAR.mode === 'rh' ? (q ? q.opts.map((_, i) => i + 1) : []) : lvl.items;
    const modeBtn = (m, t) => `<button type="button" data-earmode="${m}" aria-pressed="${EAR.mode === m}">${t}</button>`;
    const lvlBtns = sets.map((st, i) => `<button type="button" data-earlvl="${i}" aria-pressed="${EAR.lvl[EAR.mode] === i}">${esc(st.t)}</button>`).join('');
    const dirSeg = EAR.mode === 'iv' ? `<div class="seg" role="group" aria-label="How the two notes sound">${[['up', 'Up'], ['down', 'Down'], ['together', 'Together'], ['mix', 'Mixed']].map(([d, t]) => `<button type="button" data-eardir="${d}" aria-pressed="${EAR.dir === d}">${t}</button>`).join('')}</div>` : '';
    const ask = { iv: 'Which interval?', ch: 'Which kind of chord?', dg: 'Which note of the scale is the last one?', pr: 'Which progression?', me: 'Write down the rest of the tune, note by note (the first note, 1, is filled in).', rh: 'Which rhythm did you hear?' }[EAR.mode];
    const intro = { iv: 'You will hear two notes. Name the distance between them.', ch: 'You will hear one chord. Is it major, minor, or another kind?', dg: 'You will hear four chords that set the key (I – IV – V – I), then one note. Name its scale degree.', pr: 'You will hear four chords, one per bar. Name the progression: listen for where it starts and for the minor chord.', me: 'You will hear the key (I – IV – V – I), then a short tune that starts on 1. Tap its notes in order.', rh: 'You will hear four clicks to count you in, then a one-bar rhythm on one note. Pick the boxes that match: a filled box is a note starting.' }[EAR.mode];
    const answered = q && EAR.got !== null, ok = answered && String(EAR.got) === String(q.it);
    const ans = items.map((it, i) => {
      let cls = 'tapbtn earans' + (EAR.mode === 'pr' || EAR.mode === 'rh' ? ' wide' : '');
      if (answered && EAR.mode !== 'me' && String(it) === String(q.it)) cls += ' ok';
      else if (answered && EAR.mode !== 'me' && String(it) === String(EAR.got)) cls += ' no';
      const st = EAR.stats[EAR.mode + ':' + it];
      const big = EAR.mode === 'rh' ? earCells(q.opts[it - 1]) : esc(earShort(EAR.mode, it));
      const small = EAR.mode === 'iv' ? EAR_IV[it][1] : EAR.mode === 'dg' || EAR.mode === 'me' ? EAR_DG[it][1] : '';
      return `<button type="button" class="${cls}" data-earans="${it}"${!q || answered ? ' aria-disabled="true"' : ''}${EAR.mode === 'rh' ? ` aria-label="Rhythm ${String.fromCharCode(64 + it)}"` : ''}><b>${big}</b>${small ? `<small>${esc(small)}</small>` : ''}${st && st.n >= 3 ? `<em class="earpct">${Math.round(100 * st.ok / st.n)}%</em>` : ''}${i < 9 ? `<kbd>${i + 1}</kbd>` : ''}</button>`;
    }).join('');
    const KEYN = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
    const IVL = { 1: 'b2', 2: '2', 3: 'b3', 4: '3', 5: '4', 6: 'b5', 7: '5', 8: 'b6', 9: '6', 10: 'b7', 11: '7', 12: '1' };
    // the upper note spelled from the root (C to E♭ for a minor 3rd); a tritone is a ♯4 where ♭5 would need a double flat
    const up = (r, lab) => { try { let n = spell(r, lab).name; if (/♭♭|♯♯/.test(n) && lab === 'b5') n = spell(r, '#4').name; return n; } catch (e) { return ''; } };
    let picks = '';
    if (q && q.mode === 'me') picks = `<p class="earpicks">Your tune: ${q.seq.map((g, i) => (q.picks[i] !== undefined ? `<b class="${answered ? (q.picks[i] === g ? 'ok' : 'no') : ''}">${EAR_DG[q.picks[i]][0]}</b>` : '<b>_</b>')).join(' – ')}${q.picks.length > 1 && !answered ? ' <button type="button" class="tapbtn" data-earundo="1">Undo</button>' : ''}</p>`;
    let fb = '';
    if (answered) {
      let more = '';
      if (q.mode === 'iv') more = `${esc(KEYN[q.root % 12])} to ${esc(up(KEYN[q.root % 12], IVL[q.it]))}. On the guitar: ${esc(earShape(q.it))}.${EAR_SONG[q.it] ? ' Rising, it starts ' + esc(EAR_SONG[q.it]) + '.' : ''}`;
      else if (q.mode === 'ch') more = `${esc(KEYN[q.root % 12])} ${esc(EAR_CH[q.it].n)}: ${esc(EAR_CH[q.it].feel)}.`;
      else if (q.mode === 'dg') more = `In ${esc(KEYN[q.tonic % 12])} major the note was ${esc(up(KEYN[q.tonic % 12], EAR_DG[q.it][0]))}, degree ${EAR_DG[q.it][0]} (${EAR_DG[q.it][1]}): ${esc(EAR_DG[q.it][2])}.`;
      else if (q.mode === 'pr') { const pr = EAR_PR[q.it], kn = KEYN[q.tonic]; const DL = { 0: '1', 2: '2', 5: '4', 7: '5', 8: 'b6', 9: '6', 10: 'b7' }; more = `In ${esc(kn)}${pr.minor ? ' minor' : ''}: ${pr.ch.map(([d, qq]) => esc(up(kn, DL[d]) + (qq === 'm' ? 'm' : ''))).join(' – ')}. It is ${esc(pr.ex)}.`; }
      else if (q.mode === 'me') more = `The tune was ${q.seq.map((g) => EAR_DG[g][0]).join(' – ')} (${q.seq.map((g) => EAR_DG[g][1]).join(' ')}), in ${esc(KEYN[q.tonic % 12])} major: ${q.seq.map((g) => esc(up(KEYN[q.tonic % 12], EAR_DG[g][0]))).join(' ')}.`;
      else if (q.mode === 'rh') more = `Rhythm ${String.fromCharCode(64 + q.it)}: count it “${q.opts[q.it - 1].map((v, i) => { const n = q.opts[0].length, per = n / 4, k = i % per, b = Math.floor(i / per) + 1; const say = per === 2 ? [String(b), '&'][k] : [String(b), 'e', '&', 'a'][k]; return v ? say : '·'; }).join(' ')}”.`;
      const label = q.mode === 'me' ? '' : q.mode === 'rh' ? 'rhythm ' + String.fromCharCode(64 + q.it) : earLabel(q.mode, q.it);
      fb = `<div class="earfb ${ok ? 'ok' : 'no'}" role="status"><b>${ok ? 'Right!' : 'Not quite.' + (label ? ' The answer: ' + esc(label) + '.' : '')}</b> ${more}</div>`
        + `<div class="earrow">${!ok && ['iv', 'ch', 'pr', 'rh'].includes(q.mode) ? `<button type="button" class="tapbtn" data-earcmp="${q.it}">Hear the answer</button><button type="button" class="tapbtn" data-earcmp="${EAR.got}">Hear yours</button>` : ''}<button type="button" class="tapbtn key" data-earnext="1">Next question →</button></div>`;
    }
    const weak = items.map((it) => ({ it, s: EAR.stats[EAR.mode + ':' + it] })).filter((x) => x.s && x.s.n >= 3 && EAR.mode !== 'rh' && EAR.mode !== 'me').sort((a, b) => a.s.ok / a.s.n - b.s.ok / b.s.n)[0];
    const lvSt = (EAR.mode === 'rh' || EAR.mode === 'me') && EAR.stats[EAR.mode + ':L' + EAR.lvl[EAR.mode]];
    el.innerHTML = `<div class="earbar"><div class="seg" role="group" aria-label="Drill">${modeBtn('iv', 'Intervals')}${modeBtn('ch', 'Chords')}${modeBtn('dg', 'Scale degrees')}${modeBtn('pr', 'Progressions')}${modeBtn('me', 'Melodies')}${modeBtn('rh', 'Rhythms')}</div>${dirSeg}</div>`
      + `<div class="earbar"><span class="hint" style="margin:0">Level</span><div class="seg earlvl" role="group" aria-label="Level">${lvlBtns}</div></div>`
      + `<div class="earq"><div class="earrow">${q ? `<button type="button" class="play" data-earplay="all">${ICON.playf} Play again</button>${q.mode === 'dg' ? '<button type="button" class="tapbtn" data-earplay="note">Just the note</button>' : q.mode === 'me' ? '<button type="button" class="tapbtn" data-earplay="note">Just the tune</button>' : ''}` : `<button type="button" class="play" data-earstart="1">${ICON.playf} Start</button>`}<span class="earscore" aria-live="polite">${EAR.total ? `<b>${EAR.right}</b> of ${EAR.total} right${EAR.streak > 1 ? ` · ${EAR.streak} in a row` : ''}` : ''}</span></div>`
      + `<p class="earask">${q ? esc(ask) : esc(intro)}</p>${picks}`
      + `<div class="earans-grid${EAR.mode === 'pr' || EAR.mode === 'rh' ? ' wide' : ''}">${ans}</div>${fb}</div>`
      + (weak && weak.s.ok / weak.s.n < 0.8 ? `<p class="hint">Your hardest one at this level: <b>${esc(earLabel(EAR.mode, weak.it))}</b> (${Math.round(100 * weak.s.ok / weak.s.n)}% right). It comes up more often until it improves.</p>` : '')
      + (lvSt && lvSt.n >= 3 ? `<p class="hint">This level, your last ${lvSt.n}: ${Math.round(100 * lvSt.ok / lvSt.n)}% right.${lvSt.n >= 10 && lvSt.ok / lvSt.n >= 0.8 && EAR.lvl[EAR.mode] < sets.length - 1 ? ' Ready for the next level.' : ''}</p>` : '');
  }
  function earClick(t) {
    const host = t.closest && t.closest('#earPanel');
    if (!host) return false;
    const m = t.closest('[data-earmode]'); if (m) { EAR.mode = m.getAttribute('data-earmode'); EAR.q = null; earSave(); earRender(); return true; }
    const l = t.closest('[data-earlvl]'); if (l) { EAR.lvl[EAR.mode] = +l.getAttribute('data-earlvl'); EAR.q = null; earSave(); earRender(); return true; }
    const d = t.closest('[data-eardir]'); if (d) { EAR.dir = d.getAttribute('data-eardir'); earSave(); if (EAR.q && EAR.q.mode === 'iv' && EAR.got === null) { EAR.q.dir = EAR.dir === 'mix' ? EAR.q.dir : EAR.dir; } earRender(); return true; }
    if (t.closest('[data-earstart]') || t.closest('[data-earnext]')) { earNew(); return true; }
    const p = t.closest('[data-earplay]'); if (p) { earPlay(p.getAttribute('data-earplay')); return true; }
    const c = t.closest('[data-earcmp]'); if (c) { const v = c.getAttribute('data-earcmp'); earSound(EAR.q, EAR.q.mode === 'iv' || EAR.q.mode === 'rh' ? +v : v); return true; }
    if (t.closest('[data-earundo]')) { if (EAR.q && EAR.q.picks && EAR.q.picks.length > 1) EAR.q.picks.pop(); earRender(); return true; }
    const a = t.closest('[data-earans]'); if (a) { if (a.getAttribute('aria-disabled') === 'true') return true; const v = a.getAttribute('data-earans'); earAnswer(EAR.mode === 'ch' || EAR.mode === 'pr' ? v : +v); return true; }
    return false;
  }
  // keys: 1–9 answer, space plays again, Enter goes on
  function earKey(e) {
    if (PAGE !== 'ear' && LAYOUT === 'tabs') return false;
    // (a focused button handles its own Enter and Space)
    if (!$('earPanel') || e.ctrlKey || e.metaKey || e.altKey || (e.target && /INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY|A/.test(e.target.tagName))) return false;
    const items = EAR.mode === 'rh' ? (EAR.q ? EAR.q.opts.map((_, i) => i + 1) : []) : EAR_SETS[EAR.mode][EAR.lvl[EAR.mode]].items;
    if (/^[1-9]$/.test(e.key) && EAR.q && EAR.got === null && items[+e.key - 1] !== undefined) { earAnswer(items[+e.key - 1]); return true; }
    if (e.key === 'Enter' && (!EAR.q || EAR.got !== null)) { earNew(); return true; }
    if (e.key === ' ' && EAR.q && LAYOUT === 'tabs') { earPlay('all'); return true; }
    return false;
  }
  function ldDemoHtml(id, opts) {
    const spec = ldSpec(id);
    if (!spec) return '';
    const caps = (spec.bars || []).map((c, i) => (c ? `<li data-ldbar="${i}"><span>${spec.chords && spec.chords[i] ? esc(spec.chords[i].name) : 'Bar ' + (i + 1)}</span>${opts && opts.html ? c : esc(c)}</li>` : '')).join('');
    return `<div class="ldemo" data-ld="${id}"><div class="ldtop"><button type="button" class="play ldplay" data-ldplay="${id}" aria-pressed="false">${ICON.playf} Play example</button><div class="ldnow" aria-live="polite"><b>${esc(spec.title || 'Example')}</b><span>Press play to hear it and watch the neck.</span></div></div>`
      + `<div class="neck-scroll ldneckw"><svg class="ldneck" data-ldneck="${id}" role="img" aria-label="The example on the fretboard"></svg></div>`
      + (caps ? `<ol class="ldbars">${caps}</ol>` : '') + `</div>`;
  }
  function ldStop() {
    LD.timers.forEach(clearTimeout);
    LD.timers = [];
    const c = ac;
    if (LD.out && c) { const o = LD.out; try { o.gain.setTargetAtTime(0.0001, c.currentTime, 0.04); } catch (e) {} setTimeout(() => { try { o.disconnect(); } catch (e) {} }, 500); }
    LD.out = null;
    if (LD.id) {
      const box = document.querySelector('[data-ld="' + LD.id + '"]');
      if (box) {
        const b = box.querySelector('[data-ldplay]');
        if (b) { b.innerHTML = ICON.playf + ' Play example'; b.setAttribute('aria-pressed', 'false'); }
        qsa(box, '.dot').forEach((d) => d.classList.remove('lit'));
        qsa(box, '[data-ldbar]').forEach((li) => li.classList.remove('on'));
        box.classList.remove('playing');
      }
    }
    LD.id = null;
  }
  function ldPlay(id) {
    if (LD.id === id) { ldStop(); return; }
    ldStop();
    try { if (PL.on) stopProg(); } catch (e) {}
    try { if (IMP.on) imStop(); } catch (e) {}
    const spec = ldSpec(id), c = audio();
    if (!spec || !c) return;
    const box = document.querySelector('[data-ld="' + id + '"]');
    if (!box) return;
    if (!box.querySelector('.dot')) ldDrawNeck(id);
    LD.id = id;
    LD.out = c.createGain(); LD.out.gain.value = 1; LD.out.connect(busNode(c));
    const out = LD.out, bs = 60 / spec.bpm, sd = bs / (spec.grid || 2), t0 = c.currentTime + 0.15, bar = 4 * bs;
    // the backing, softly, one chord a bar
    (spec.chords || []).forEach((ch, i) => {
      if (!ch || !ch.tones) return;
      let plan = null;
      try { plan = slotPlan({ name: ch.name, tones: ch.tones, beats: 4, frets: ch.frets }, 'hold', bs, i * 4); } catch (e) { plan = null; }
      if (plan) plan.notes.forEach((n) => pluckAt(n.midi, t0 + i * bar + n.t, n.dur, { vol: n.vol * 0.4, sustain: true, dest: out, cut: n.cut }));
    });
    if (spec.click) for (let b = 0; b < spec.barsN * 4; b++) {
      const t = t0 + b * bs, o = c.createOscillator(), g = c.createGain();
      o.frequency.value = b % 4 ? 1000 : 1500; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(b % 4 ? 0.07 : 0.11, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.08);
    }
    const now = box.querySelector('.ldnow span');
    const dotAt = (p) => (p ? box.querySelector('.dot[data-s="' + p.s + '"][data-f="' + p.f + '"]') : null);
    const later = (ms, fn) => LD.timers.push(setTimeout(() => { if (LD.id === id) fn(); }, Math.max(0, ms)));
    const lead = (t0 - c.currentTime) * 1000;
    spec.notes.forEach((n, i) => {
      const t = t0 + n.step * sd + (n.off || 0), dur = Math.max(0.3, n.len * sd + 0.12);
      pluckAt(n.midi, t, dur, { vol: 0.32 * (n.v || 0.85), sustain: n.len >= 4, dest: out });
      const p = spec.pos[i];
      later(lead + (n.step * sd + (n.off || 0)) * 1000, () => {
        const d = dotAt(p);
        if (d) d.classList.add('lit');
        if (now && (n.say || !n.off)) now.textContent = n.say || ldName(n.midi, spec.root === undefined ? spec.notes[0].midi % 12 : spec.root);
      });
      later(lead + (n.step + n.len) * sd * 1000 - 30, () => { const d = dotAt(p); if (d) d.classList.remove('lit'); });
    });
    for (let b = 0; b < spec.barsN; b++) later(lead + b * bar * 1000, () => { qsa(box, '[data-ldbar]').forEach((li) => li.classList.toggle('on', +li.getAttribute('data-ldbar') === b)); });
    const end = spec.barsN * bar;
    later(lead + end * 1000 + 300, () => { if (now) now.textContent = 'Press play to hear it again.'; ldStop(); lessonDone(id); });
    const pb = box.querySelector('[data-ldplay]');
    if (pb) { pb.innerHTML = ICON.stopf + ' Stop'; pb.setAttribute('aria-pressed', 'true'); }
    box.classList.add('playing');
  }
  // ---- Progress: lessons whose example you played to the end, kept on this device and (signed in) in your account ----
  let DONE = {};
  try { DONE = JSON.parse(localStorage.getItem('fretboard-done') || '{}') || {}; } catch (e) { DONE = {}; }
  function lessonDone(id) {
    if (!id || DONE[id]) return;
    DONE[id] = Date.now();
    try { localStorage.setItem('fretboard-done', JSON.stringify(DONE)); } catch (e) {}
    paintDone();
    progDirty();
  }
  // a tick on every finished lesson, and a count for the theory part
  function paintDone() {
    qsa(document, '#lessonsWrap details[data-lsn], #lessonsWrap details').forEach((d) => {
      const box = d.querySelector('[data-ld]'), id = d.getAttribute('data-lsn') || (box && box.getAttribute('data-ld'));
      if (!id) return;
      const sm = d.querySelector('summary');
      if (!sm) return;
      let tk = sm.querySelector('.lsdone');
      if (DONE[id] && !tk) { tk = document.createElement('span'); tk.className = 'lsdone'; tk.textContent = '✓'; tk.title = 'You played this example to the end'; sm.appendChild(tk); }
      if (!DONE[id] && tk) tk.remove();
    });
    const c = $('lsnCount');
    if (c) { const n = LT_THEORY.filter((l) => DONE[l.id]).length; c.textContent = n ? `${n} of ${LT_THEORY.length} done` : ''; }
  }
  let lessonsDone = false;
  function renderLessons() {
    lessonsDone = true;
    const th = $('lsnTheory');
    if (th) th.innerHTML = LT_THEORY.map((l, i) => `<details class="imles lsn"${i === 0 ? ' open' : ''} data-lsn="${l.id}"><summary>${esc(l.t)}</summary><div class="imlesb">${l.b}${ldDemoHtml(l.id)}<div class="lsbtns"><button type="button" class="tapbtn key" data-lgo="${l.go[0]}${l.go[1] ? ':' + l.go[1] : ''}">${esc(l.go[2])} →</button></div></div></details>`).join('');
    renderImLearn();
    renderLessonsMore();
    // draw the necks of the lessons that are open; the others draw when they are opened
    qsa(document, '#lessonsWrap details[open] [data-ldneck]').forEach((s) => ldDrawNeck(s.getAttribute('data-ldneck')));
    paintDone();
  }
  function lessonClick(t) {
    const pl = t.closest('[data-ldplay]');
    if (pl) { ldPlay(pl.getAttribute('data-ldplay')); return true; }
    if (lessonMoreClick(t)) return true;
    const go = t.closest('[data-lgo]');
    if (go) {
      const [tab, ent] = go.getAttribute('data-lgo').split(':');
      ldStop();
      if (ent && ENTRIES.some((e) => e.id === ent)) { S.id = ent; S.key = ent === 'e5' ? 9 : 0; S.chord = 'none'; S.pat = 'all'; try { render(); } catch (e) {} }
      if (PAGES[tab] && TABS.indexOf(tab) < 0) setPage(tab); else setTab(tab);
      return true;
    }
    return false;
  }
  // a new window width: redraw the necks already drawn (not the one playing)
  let ldResizeT = 0;
  if (window.addEventListener) window.addEventListener('resize', () => {
    clearTimeout(ldResizeT);
    ldResizeT = setTimeout(() => qsa(document, '[data-ldneck][data-ldw]').forEach((svg) => {
      const id = svg.getAttribute('data-ldneck'), w = (svg.parentNode && svg.parentNode.clientWidth) || 0;
      if (id !== LD.id && w && Math.abs(w - +svg.getAttribute('data-ldw')) > 40) ldDrawNeck(id);
    }), 200);
  });
  document.addEventListener('toggle', (e) => {
    const d = e.target;
    if (!d || !d.open || !d.querySelector || !d.closest || !d.closest('#lessonsWrap')) return;
    const s = d.querySelector('[data-ldneck]');
    if (s && !s.querySelector('.dot')) ldDrawNeck(s.getAttribute('data-ldneck'));
  }, true);
  /* ==================== Practice game (Fretboard tab): patterns light up in time, one after another, through the positions of a scale; or call and
     response over a backing to practise improvising. Play along; let the microphone score you if you like. ==================== */
  const PG_LEVELS = {
    beginner: { name: 'Beginner', bpm: 60, per: 1, pats: ['updown'], positions: 1, ahead: 4, names: true, pcOk: true, tol: 0.22, mix: ['mpent', 'Mpent'], dens: 'sparse', desc: 'one position, one note per beat, the next four notes shown with their names' },
    intermediate: { name: 'Intermediate', bpm: 76, per: 2, pats: ['updown', 'thirds', 'threes'], positions: 2, ahead: 3, names: true, pcOk: true, tol: 0.17, mix: ['mpent', 'Mpent', 'blues', 'minor', 'major'], dens: 'medium', desc: 'two positions joined up, two notes per beat, thirds and groups of three' },
    advanced: { name: 'Advanced', bpm: 92, per: 2, pats: ['threes', 'fours', 'thirds', 'sixths', 'updown'], positions: 3, ahead: 2, names: false, pcOk: false, tol: 0.13, mix: ['mpent', 'Mpent', 'blues', 'minor', 'major', 'dorian', 'mixo', 'hminor'], dens: 'medium', desc: 'three positions, wider jumps (6ths), only the next two notes shown, no names' },
    expert: { name: 'Expert', bpm: 104, per: 4, pats: ['fours', 'sixths', 'zigzag', 'thirds', 'threes'], positions: 6, ahead: 1, names: false, pcOk: false, tol: 0.1, mix: ['mpent', 'blues', 'minor', 'major', 'dorian', 'mixo', 'hminor'], dens: 'busy', desc: 'the whole neck, sixteenth notes, only the very next note shown' },
  };
  const PG_PAT = { updown: 'up and back down', threes: 'in groups of three', fours: 'in groups of four', thirds: 'in thirds', sixths: 'in sixths', zigzag: 'three up, one back' };
  const PG_SCALE_NAME = { mpent: 'minor pentatonic', Mpent: 'major pentatonic', blues: 'blues scale', minor: 'natural minor', major: 'major scale', dorian: 'Dorian', mixo: 'Mixolydian', hminor: 'harmonic minor' };
  const PG = { on: false, mode: 'drill', level: 'beginner', bpm: 60, per: 0, source: 'board', sound: true, click: true, chord: true, listen: false, phones: false, ramp: false,
    t0: 0, ev: [], bars: [], genTo: 0, sched: 0, clickTo: -4, round: 0, cur: -1, posKey: '', timer: 0, raf: 0, mic: null, dets: [], score: null, msg: '', rounds: [] };
  try { const sv = JSON.parse(localStorage.getItem('fretboard-practice') || 'null'); if (sv) ['mode', 'level', 'bpm', 'per', 'source', 'sound', 'click', 'chord', 'phones', 'ramp'].forEach((k) => { if (sv[k] !== undefined) PG[k] = sv[k]; }); } catch (e) {}
  if (!PG_LEVELS[PG.level]) PG.level = 'beginner';
  PG.bpm = Math.max(30, Math.min(220, +PG.bpm || 60));
  const pgSave = () => { try { localStorage.setItem('fretboard-practice', JSON.stringify({ mode: PG.mode, level: PG.level, bpm: PG.bpm, per: PG.per, source: PG.source, sound: PG.sound, click: PG.click, chord: PG.chord, phones: PG.phones, ramp: PG.ramp })); } catch (e) {} };
  const pgLv = () => PG_LEVELS[PG.level];
  // the scale: the one on the fretboard, or a new one each round
  function pgScale() {
    const L = pgLv();
    if (PG.source === 'mix') {
      const sc = L.mix[Math.floor(Math.random() * L.mix.length)];
      const roots = sc === 'Mpent' || sc === 'major' || sc === 'mixo' ? [0, 7, 2, 9, 4] : [9, 4, 2, 7, 0];
      const root = roots[Math.floor(Math.random() * roots.length)];
      const pcs = HERO_SCALES[sc].map((i) => (root + i) % 12);
      return { root, pcs, name: SHARP_NAMES[root] + ' ' + PG_SCALE_NAME[sc], kind: sc };
    }
    const vm = current(), e = vm.entry;
    let notes = [];
    try { notes = buildPattern(e, S.key, S.flats).notes; } catch (err) { notes = []; }
    const pcs = Array.from(new Set(notes.map((n) => n.pc)));
    if (pcs.length < 3) return { root: 9, pcs: HERO_SCALES.mpent.map((i) => (9 + i) % 12), name: 'A minor pentatonic', kind: 'mpent' };
    return { root: S.key, pcs, name: (S.flats ? FLAT_NAMES : SHARP_NAMES)[S.key] + ' ' + e.name, kind: 'board' };
  }
  // the positions (boxes) of a scale up the neck: from each scale note on the low E string, 4 or 5 frets wide
  function pgPositions(pcs) {
    const span = pcs.length <= 6 ? 3 : 4, out = [], seen = new Set();
    for (let f0 = 0; f0 <= 15; f0++) {
      if (!pcs.includes((OPEN[0] + f0) % 12)) continue;
      const notes = [], used = new Set();
      for (let s = 0; s < 6; s++) for (let f = f0; f <= f0 + span; f++) { const m = OPEN[s] + f; if (pcs.includes(m % 12) && !used.has(m)) { used.add(m); notes.push({ s, f, m }); } }
      notes.sort((a, b) => a.m - b.m);
      const sig = notes.map((n) => n.m).join();
      if (notes.length < 7 || seen.has(sig)) continue;
      seen.add(sig);
      out.push({ lo: f0, hi: f0 + span, notes });
    }
    return out;
  }
  // a pattern through one position: the order of the notes, with a length for each (in beats)
  function pgPattern(pat, n, per, stepBig) {
    const seq = [], d = 1 / per;
    const push = (i, acc) => { if (i >= 0 && i < n) seq.push({ i, len: d, acc }); };
    if (pat === 'threes') { for (let i = 0; i + 2 < n; i++) for (let k = 0; k < 3; k++) push(i + k, k === 0); for (let i = n - 1; i - 2 >= 0; i--) for (let k = 0; k < 3; k++) push(i - k, k === 0); }
    else if (pat === 'fours') { for (let i = 0; i + 3 < n; i++) for (let k = 0; k < 4; k++) push(i + k, k === 0); for (let i = n - 1; i - 3 >= 0; i--) for (let k = 0; k < 4; k++) push(i - k, k === 0); }
    else if (pat === 'thirds') { for (let i = 0; i + 2 < n; i++) { push(i, true); push(i + 2, false); } for (let i = n - 1; i - 2 >= 0; i--) { push(i, true); push(i - 2, false); } }
    else if (pat === 'sixths') { for (let i = 0; i + stepBig < n; i++) { push(i, true); push(i + stepBig, false); } for (let i = n - 1; i - stepBig >= 0; i--) { push(i, true); push(i - stepBig, false); } }
    else if (pat === 'zigzag') { for (let i = 0; i + 2 < n; i++) { push(i, true); push(i + 1, false); push(i + 2, false); push(i + 1, false); } for (let i = n - 1; i >= 0; i--) push(i, (n - 1 - i) % 4 === 0); }
    else { for (let i = 0; i < n; i++) push(i, i % 4 === 0); for (let i = n - 2; i >= 0; i--) push(i, (n - 1 - i) % 4 === 0); }
    // land on a whole beat, the last note held
    const total = seq.reduce((a, x) => a + x.len, 0);
    seq[seq.length - 1].len += (Math.ceil(total - 1e-6) - total) + 1;
    return seq;
  }
  // the chords under each bar: the scale's home chord (patterns), or a loop in its key (improvising)
  function pgChords(sc) {
    const minor = sc.pcs.includes((sc.root + 3) % 12) && !sc.pcs.includes((sc.root + 4) % 12);
    const blues = sc.kind === 'blues';
    const nm = (pc, q) => (S.flats ? FLAT_NAMES : SHARP_NAMES)[pc] + q;
    if (PG.mode === 'drill') return [nm(sc.root, minor ? 'm' : '')];
    if (blues) return [nm(sc.root, '7'), nm((sc.root + 5) % 12, '7'), nm(sc.root, '7'), nm((sc.root + 7) % 12, '7')];
    if (sc.kind === 'dorian') return [nm(sc.root, 'm7'), nm((sc.root + 5) % 12, ''), nm(sc.root, 'm7'), nm((sc.root + 5) % 12, '')];
    if (sc.kind === 'mixo') return [nm(sc.root, ''), nm((sc.root + 10) % 12, ''), nm((sc.root + 5) % 12, ''), nm(sc.root, '')];
    if (minor) return [nm(sc.root, 'm'), nm((sc.root + 8) % 12, ''), nm((sc.root + 10) % 12, ''), nm(sc.root, 'm')];
    return [nm(sc.root, ''), nm((sc.root + 7) % 12, ''), nm((sc.root + 9) % 12, 'm'), nm((sc.root + 5) % 12, '')];
  }
  function pgChordInfo(name) {
    let ch = null;
    try { ch = chordSearch(name, S.flats)[0]; } catch (e) { ch = null; }
    if (!ch) return null;
    let sh = null;
    try { sh = chordShapes(ch.tones, 4).best; } catch (e) { sh = null; }
    return { name: ch.name, pcs: ch.tones.map((t) => t.pc), frets: sh ? sh.frets : null };
  }
  // one round: patterns through the positions (drill), or 4 bars of call and response (improvise)
  function pgRound() {
    const L = pgLv();
    const per = PG.per || L.per;
    const sc = PG.round === 0 || PG.source === 'mix' ? pgScale() : PG.sc;
    PG.sc = sc;
    const all = pgPositions(sc.pcs);
    if (!all.length) return false;
    // start near the 5th fret, on a box that has the key note on the low string
    let start = 0, bd = Infinity;
    all.forEach((p, i) => { const d = Math.abs(p.lo - 5) + ((OPEN[0] + p.lo) % 12 === sc.root ? -2 : 0); if (d < bd) { bd = d; start = i; } });
    const count = Math.min(all.length, L.positions);
    let from = Math.max(0, Math.min(start, all.length - count));
    if (count >= all.length) from = 0;
    const boxes = all.slice(from, from + count);
    const chordNames = pgChords(sc);
    let b = PG.genTo;
    const round = PG.round++;
    const stepBig = sc.pcs.length >= 7 ? 5 : 4;
    if (PG.mode === 'drill') {
      const pat = L.pats[round % L.pats.length];
      // up the neck through the positions, then back down (expert: the whole neck)
      const order = boxes.length > 1 ? boxes.concat(boxes.slice(1, -1).reverse()) : boxes;
      const round0 = b;
      order.forEach((box, bi) => {
        const seq = pgPattern(pat, box.notes.length, per, stepBig);
        seq.forEach((x) => { const n = box.notes[x.i]; PG.ev.push({ b, len: x.len, s: n.s, f: n.f, m: n.m, acc: x.acc, box, round, label: `${sc.name} · frets ${box.lo}–${box.hi} · ${PG_PAT[pat]}` }); b += x.len; });
        void bi;
      });
      b = Math.ceil(b / 4 - 1e-6) * 4;
      const info = pgChordInfo(chordNames[0]);
      for (let bb = round0; bb < b; bb += 4) PG.bars.push({ b: bb, ch: info });
      PG.rounds.push({ round, b0: round0, b1: b, name: `${sc.name}, ${PG_PAT[pat]}`, boxes });
    } else {
      // improvise: a 2-bar call on the neck, then 2 empty bars for your answer, over a 4-chord loop
      const box = boxes[round % boxes.length];
      const chords = chordNames.map(pgChordInfo);
      const bar0 = b;
      for (let k = 0; k < 4; k++) PG.bars.push({ b: bar0 + 4 * k, ch: chords[k], your: k >= 2 });
      const notes = box.notes;
      const cells = AI_CELLS[L.dens] || AI_CELLS.medium;
      const cellNames = Object.keys(cells);
      const rh = cells[cellNames[Math.floor(Math.random() * cellNames.length)]];
      const shapes = Object.keys(AI_SHAPES).filter((k) => !AI_SHAPES[k].arp);
      const shape = shapes[Math.floor(Math.random() * shapes.length)];
      const dir = Math.random() < 0.5 ? 1 : -1;
      const steps = AI_SHAPES[shape].f(rh.length, dir, stepBig > 4 ? 4 : 3);
      const near = (list, i) => { let best = 0, bv = Infinity; list.forEach((x) => { const v = Math.abs(x - i); if (v < bv) { bv = v; best = x; } }); return best; };
      const toneIdx = (ch) => notes.map((n, i) => (ch && ch.pcs.includes(n.m % 12) ? i : -1)).filter((i) => i >= 0);
      let anchor = near(toneIdx(chords[0]), Math.floor(notes.length / 2));
      const refl = (i) => { const top = notes.length - 1; let y = i; for (let q = 0; q < 4 && (y < 0 || y > top); q++) y = y < 0 ? -y : 2 * top - y; return Math.max(0, Math.min(top, y)); };
      [0, 1].forEach((barK) => {
        const ch = chords[barK], tones = toneIdx(ch);
        const st = barK === 0 ? steps : steps.map((x) => x + (Math.random() < 0.5 ? 1 : -1));
        rh.forEach(([s8, l8], j) => {
          let i = refl(anchor + st[j]);
          // chord notes on the strong beats, and to finish
          if ((s8 % 4 === 0 || (barK === 1 && j === rh.length - 1)) && tones.length) i = near(tones, i);
          const n = notes[i];
          PG.ev.push({ b: bar0 + barK * 4 + s8 / 2, len: l8 / 2, s: n.s, f: n.f, m: n.m, acc: s8 % 4 === 0, box, round, call: true, label: `${sc.name} · listen, then answer` });
        });
        anchor = refl(anchor + st[st.length - 1]);
      });
      PG.ev.push({ b: bar0 + 8, len: 8, rest: true, box, round, your: true, label: `${sc.name} · your turn: answer it` });
      b = bar0 + 16;
      PG.rounds.push({ round, b0: bar0, b1: b, name: `${sc.name}: call and response`, boxes: [box], answer: { b0: bar0 + 8, b1: bar0 + 16, chords: chords.slice(2) } });
    }
    PG.genTo = b;
    return true;
  }
  /* ----- running ----- */
  const pgSpb = () => 60 / PG.bpm;
  const pgNow = () => (ac ? (ac.currentTime - PG.t0) / pgSpb() : -99);
  const pgTime = (b) => PG.t0 + b * pgSpb();
  function pgStart() {
    const c = audio();
    if (!c) { say('This browser cannot play sound, so the practice game cannot keep time.'); return; }
    try { stopProg(); } catch (e) {}
    try { imStop(); } catch (e) {}
    Object.assign(PG, { on: true, ev: [], bars: [], genTo: 0, sched: 0, clickTo: -4, round: 0, cur: -1, posKey: '', dets: [], rounds: [], msg: '', score: { hit: 0, miss: 0, streak: 0, best: 0, notes: 0 }, judged: 0, answered: -1 });
    if (!pgRound()) { PG.on = false; say('This scale has too few notes to practise in positions. Pick a scale on the fretboard.'); return; }
    PG.t0 = c.currentTime + 0.25 + 4 * pgSpb();   // one bar to count in
    clearInterval(PG.timer);
    PG.timer = setInterval(pgTick, 25);
    cancelAnimationFrame(PG.raf);
    const loop = () => { if (!PG.on) return; pgPaint(); PG.raf = requestAnimationFrame(loop); };
    PG.raf = requestAnimationFrame(loop);
    if (PG.listen) pgListen(true);
    renderPractice();
    pgTick();
  }
  function pgStop(quiet) {
    if (!PG.on) return;
    PG.on = false;
    clearInterval(PG.timer); cancelAnimationFrame(PG.raf);
    pgListen(false);
    const sc = PG.score;
    if (!quiet && sc && sc.hit + sc.miss > 0) PG.msg = `Last run: ${sc.hit} of ${sc.hit + sc.miss} notes (${Math.round(100 * sc.hit / (sc.hit + sc.miss))}%), best streak ${sc.best}.` + (sc.hit / (sc.hit + sc.miss) >= 0.9 ? ` Ready for more: try ${PG.bpm + 6} BPM.` : sc.hit / (sc.hit + sc.miss) < 0.6 ? ` Slow it down a little (${Math.max(30, PG.bpm - 8)} BPM) and it will come.` : '');
    renderPractice();
  }
  function pgTick() {
    const c = ac;
    if (!PG.on || !c) return;
    const bNow = pgNow();
    while (PG.genTo < bNow + 16) if (!pgRound()) break;
    const until = bNow + 0.2 / pgSpb() + 0.1;
    // the count-in and the click: every beat, the first of each bar louder
    while (PG.clickTo < until) {
      const bb = PG.clickTo;
      if (bb < 0 || PG.click) { const w = pgTime(bb); if (w >= c.currentTime - 0.02) clickAt(Math.max(w, c.currentTime), ((bb % 4) + 4) % 4 === 0); }
      PG.clickTo++;
    }
    // the backing chord on each bar
    PG.bars.forEach((bar) => {
      if (bar.done || bar.b > until) return;
      bar.done = true;
      if (!PG.chord || !bar.ch || !bar.ch.frets) return;
      const w = pgTime(bar.b);
      if (w < c.currentTime - 0.05) return;
      const notes = bar.ch.frets.map((f, s) => (f >= 0 ? OPEN[s] + f : null)).filter((x) => x !== null);
      notes.forEach((m, j) => pluckAt(m, Math.max(w, c.currentTime) + j * 0.018, Math.min(4, 4 * pgSpb()), { vol: 0.07 }));
    });
    // the guide notes (muted while listening, unless you use headphones)
    const hearNotes = PG.sound && (!PG.listen || PG.phones);
    for (; PG.sched < PG.ev.length && PG.ev[PG.sched].b < until; PG.sched++) {
      const e = PG.ev[PG.sched];
      if (e.rest || !hearNotes) continue;
      const w = pgTime(e.b);
      if (w < c.currentTime - 0.03) continue;
      pluckAt(e.m, Math.max(w, c.currentTime), Math.min(2, Math.max(0.25, e.len * pgSpb() * 1.6)), { vol: e.acc ? 0.19 : 0.15 });
    }
    if (PG.listen && PG.mic) pgJudge(bNow);
    // a round finished: speed up a little if you asked for it (and, when listening, only if it went well)
    const done = PG.rounds.find((r) => !r.ended && bNow >= r.b1);
    if (done) {
      done.ended = true;
      if (PG.ramp) {
        const sc = PG.score, tot = sc.hit + sc.miss, good = !PG.listen || (tot && (sc.hit - (done.hit0 || 0)) / Math.max(1, tot - (done.tot0 || 0)) >= 0.85);
        if (good && PG.bpm < 220) pgSetBpm(PG.bpm + (PG.listen ? 4 : 2), true);
      }
      const nx = PG.rounds.find((r) => !r.ended);
      if (nx) { nx.hit0 = PG.score.hit; nx.tot0 = PG.score.hit + PG.score.miss; }
    }
  }
  // a new tempo, keeping your place
  function pgSetBpm(v, auto) {
    const nv = Math.max(30, Math.min(220, Math.round(v)));
    if (PG.on && ac) { const b = pgNow(); PG.bpm = nv; PG.t0 = ac.currentTime - b * pgSpb(); } else PG.bpm = nv;
    pgSave();
    const n = $('pgBpm'), r = $('pgBpmR');
    if (n) n.value = PG.bpm;
    if (r) r.value = PG.bpm;
    if (auto) { const m = $('pgMsg'); if (m) m.textContent = 'Speeding up: ' + PG.bpm + ' BPM'; }
  }
  /* ----- listening (optional): which note you play, and whether it is the one on the neck, on time ----- */
  async function pgListen(on) {
    if (!on) {
      if (PG.mic) { clearInterval(PG.mic.timer); try { PG.mic.stream.getTracks().forEach((t) => t.stop()); } catch (e) {} closeMic(PG.mic.c); PG.mic = null; }
      return;
    }
    if (PG.mic) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { PG.listen = false; PG.msg = micMsg(null); renderPractice(); return; }
    try {
      const stream = await micStream();
      const c = micTake();
      if (!c) { stream.getTracks().forEach((t) => t.stop()); throw new Error('nocontext'); }
      await micWake(c);
      const src = c.createMediaStreamSource(stream), an = c.createAnalyser();
      an.fftSize = 2048; src.connect(an); micPull(c, an);
      const buf = new Float32Array(an.fftSize);
      PG.mic = { c, stream, an, buf, timer: 0 };
      PG.ring = slRing();
      PG.mic.timer = setInterval(() => {
        if (!PG.mic || !ac) return;
        an.getFloatTimeDomainData(buf);
        let r;
        try { r = tunerPitch(buf, c.sampleRate); } catch (e) { r = null; }
        if (r && r.f > 0 && r.rms > 0.008 && r.clarity > 0.86) {
          const midi = Math.round(69 + 12 * Math.log2(r.f / 440));
          PG.dets.push({ t: ac.currentTime - 0.03, m: midi });
          PG.ring.see({ midi, f: r.f, q: 0 });
        } else if (r && r.rms > 0.008) {
          // not one clear note: often the last note is still ringing under the new one. Take the ringing notes out and listen again
          let en = 0;
          const hop = Math.floor(c.sampleRate * 0.02);
          for (let i = buf.length - hop; i < buf.length; i++) en += buf[i] * buf[i];
          const p = pitchOf(buf, c.sampleRate, 0, buf.length, 0.008, PG.ring.list(), 0, PG.ring.pluck(Math.sqrt(en / hop), 0.008));
          PG.ring.see(p);
          if (p && p.midi !== null && p.q < 0.15) PG.dets.push({ t: ac.currentTime - 0.03, m: p.midi });
        }
        const cut = ac.currentTime - 6;
        while (PG.dets.length && PG.dets[0].t < cut) PG.dets.shift();
      }, 25);
    } catch (e) {
      PG.listen = false;
      PG.msg = micMsg(e, 'You can still practise along without it.');
      renderPractice();
    }
  }
  function pgJudge(bNow) {
    const L = pgLv(), sc = PG.score, spb = pgSpb();
    for (; PG.judged < PG.ev.length; PG.judged++) {
      const e = PG.ev[PG.judged];
      if (e.rest || e.call) continue;
      const t0 = pgTime(e.b), t1 = t0 + Math.max(0.12, e.len * spb);
      if (ac.currentTime < t1 + L.tol) break;
      const ok = PG.dets.some((d) => d.t >= t0 - L.tol && d.t <= t1 && (d.m === e.m || (L.pcOk && d.m % 12 === e.m % 12)));
      e.res = ok ? 'hit' : 'miss';
      if (ok) { sc.hit++; sc.streak++; sc.best = Math.max(sc.best, sc.streak); } else { sc.miss++; sc.streak = 0; }
    }
    // your answer in the improvising game: how many notes, in the scale, and where you ended
    const r = PG.rounds.find((x) => x.answer && !x.judged && bNow >= x.answer.b1 - 0.05);
    if (r) {
      r.judged = true;
      const a = r.answer, t0 = pgTime(a.b0), t1 = pgTime(a.b1);
      const ds = PG.dets.filter((d) => d.t >= t0 && d.t < t1);
      const notes = [];
      ds.forEach((d) => { const l = notes[notes.length - 1]; if (l && l.m === d.m && d.t - l.t1 < 0.08) { l.t1 = d.t; l.n++; } else notes.push({ m: d.m, t0: d.t, t1: d.t, n: 1 }); });
      const real = notes.filter((n) => n.n >= 3);
      const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
      if (!real.length) PG.msg = 'I did not hear an answer. Play something in the two empty bars: even two or three notes is an answer.';
      else {
        const inS = real.filter((n) => PG.sc.pcs.includes(n.m % 12)).length;
        const last = real[real.length - 1], ch = a.chords[a.chords.length - 1];
        const land = ch && ch.pcs.includes(last.m % 12);
        PG.msg = `Your answer: ${real.length} note${real.length === 1 ? '' : 's'}, ${inS} in the scale (${Math.round(100 * inS / real.length)}%). ` + (land ? `You ended on ${names[last.m % 12]}, a note of ${ch.name}: it sounds finished. ` : ch ? `You ended on ${names[last.m % 12]}; ending on a note of ${ch.name} (${ch.pcs.map((p) => names[p]).join(', ')}) sounds more finished. ` : '') + (real.length > 14 ? 'Try fewer notes and leave some space.' : real.length < 3 ? 'Try a few more notes, or copy the rhythm of the call.' : 'Nice: a short answer with a shape.');
        sc.notes += real.length;
      }
      const m = $('pgMsg'); if (m) m.textContent = PG.msg;
    }
  }
  /* ----- drawing: the neck window, the notes coming up, the note now, and a tab strip that moves ----- */
  function pgWindow(boxes) {
    let lo = Math.min(...boxes.map((b) => b.lo)), hi = Math.max(...boxes.map((b) => b.hi));
    lo = Math.max(0, lo - 1); hi = Math.min(MAX_FRET, hi + 1);
    if (hi - lo < 6) { hi = Math.min(MAX_FRET, lo + 6); lo = Math.max(0, hi - 6); }
    return { lo, hi };
  }
  function pgPaint() {
    const svg = $('pgNeck');
    if (!svg || !ac) return;
    const bNow = pgNow(), L = pgLv();
    // the count-in
    const ci = $('pgCount');
    if (ci) { const show = bNow < 0 && bNow > -4.2; ci.hidden = !show; if (show) ci.textContent = String(Math.ceil(-bNow)); }
    let cur = -1;
    for (let i = Math.max(0, PG.cur - 2); i < PG.ev.length; i++) { const e = PG.ev[i]; if (e.b > bNow) break; if (bNow < e.b + e.len) cur = i; }
    const curEv = PG.ev[cur];
    const round = PG.rounds.find((r) => bNow >= r.b0 && bNow < r.b1) || PG.rounds[0];
    const key = round ? round.round + ':' + PG.level : '';
    if (key !== PG.posKey && round) {
      PG.posKey = key;
      const w = pgWindow(round.boxes);
      const x0 = w.lo <= 0 ? 0 : Math.max(0, fx(w.lo - 1) - 6), x1 = w.hi >= MAX_FRET ? VBW : fx(w.hi) + 8;
      svg.setAttribute('viewBox', x0.toFixed(1) + ' 0 ' + (x1 - x0).toFixed(1) + ' ' + VBH);
      svg.style.minWidth = Math.round((x1 - x0) * 0.6) + 'px';
      // on a small screen the neck is drawn small: make the dots and names bigger so they stay readable
      let shown = 0;
      try { shown = svg.getBoundingClientRect().width; } catch (e) {}
      PG.z = shown ? Math.min(1.4, Math.max(1, 0.8 / (shown / (x1 - x0)))) : 1;
      // every note of the scale in view, with its name, so you always see the whole scale; the notes of this round's positions a little brighter
      const inBox = new Set();
      round.boxes.forEach((bx) => bx.notes.forEach((n) => inBox.add(n.s + ':' + n.f)));
      const gNames = S.flats ? FLAT_NAMES : SHARP_NAMES;
      let dots = '';
      for (let s0 = 0; s0 < 6; s0++) for (let f = w.lo; f <= w.hi; f++) {
        const m = OPEN[s0] + f;
        if (!PG.sc.pcs.includes(m % 12)) continue;
        const x = dotX(f).toFixed(1), y = sy(s0);
        dots += `<g class="pg-ghost${m % 12 === PG.sc.root ? ' root' : ''}${inBox.has(s0 + ':' + f) ? '' : ' out'}" transform="translate(${x} ${y}) scale(${(PG.z || 1).toFixed(2)})"><circle r="10"/><text y="3.2" text-anchor="middle">${esc(gNames[m % 12])}</text></g>`;
      }
      svg.innerHTML = boardBase() + `<g>${dots}</g><g id="pgDots"></g>`;
      PG.cur = -2;
      const lab = $('pgLabel'); if (lab) lab.textContent = (curEv || PG.ev.find((e) => e.round === round.round) || {}).label || '';
    }
    if (cur !== PG.cur) {
      PG.cur = cur;
      const g = $('pgDots');
      if (g) {
        // the note now, the next few in order (they fade in one by one), and the last two fading out
        const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
        let h = '';
        const next = [];
        for (let i = cur + 1; i < PG.ev.length && next.length < Math.min(3, L.ahead); i++) if (!PG.ev[i].rest && PG.ev[i].b > bNow) next.push(PG.ev[i]);
        const P = (e) => [+dotX(e.f).toFixed(1), sy(e.s)];
        const z = (PG.z || 1).toFixed(2);
        // the last two notes, fading out
        for (let i = Math.max(0, cur - 2); i < cur; i++) { const e = PG.ev[i]; if (e.rest) continue; h += `<circle cx="${dotX(e.f).toFixed(1)}" cy="${sy(e.s)}" r="${(9 * z).toFixed(1)}" class="pg-trail${e.res ? ' ' + e.res : ''}"/>`; }
        // the next 2 or 3 notes: a soft highlight, fainter the further ahead (the furthest drawn first, so the nearest sits on top)
        for (let k = next.length - 1; k >= 0; k--) {
          const e = next[k], [x, y] = P(e);
          h += `<g transform="translate(${x} ${y}) scale(${z})"><g class="pg-next${k === next.length - 1 && next.length > 1 ? ' new' : ''}" style="--k:${k}"><circle r="${k === 0 ? 15 : 13}" class="pg-nc"/>${L.names ? `<text y="4" text-anchor="middle" font-size="11" font-weight="800" class="pg-nt">${esc(names[e.m % 12])}</text>` : ''}</g></g>`;
        }
        if (curEv && !curEv.rest) { const [x, y] = P(curEv); h += `<g transform="translate(${x} ${y}) scale(${z})"><g class="pg-now${curEv.call ? ' call' : ''}"><circle r="27" class="pg-ring"/><circle r="19" class="pg-nowc"/><text y="5.5" text-anchor="middle" font-size="16" font-weight="800" class="pg-nowt">${esc(names[curEv.m % 12])}</text></g></g>`; }
        // your turn (improvising): the chord's notes ringed, to aim at
        if (curEv && curEv.your) {
          const bar = PG.bars.filter((x) => x.b <= bNow).pop();
          if (bar && bar.ch) curEv.box.notes.forEach((n) => { if (bar.ch.pcs.includes(n.m % 12)) h += `<circle cx="${dotX(n.f).toFixed(1)}" cy="${sy(n.s)}" r="13" class="pg-aim"/>`; });
        }
        g.innerHTML = h;
      }
      const nowT = $('pgNow'), nextT = $('pgNext');
      const strName = ['low E', 'A', 'D', 'G', 'B', 'high E'];
      if (nowT) nowT.textContent = curEv && !curEv.rest ? `${(S.flats ? FLAT_NAMES : SHARP_NAMES)[curEv.m % 12]} · ${strName[curEv.s]} string, fret ${curEv.f}` : curEv && curEv.your ? 'Your turn: answer it' : bNow < 0 ? 'Get ready…' : '–';
      const nx = PG.ev.slice(cur + 1).find((e) => !e.rest);
      if (nextT) nextT.textContent = nx ? `${(S.flats ? FLAT_NAMES : SHARP_NAMES)[nx.m % 12]} (${strName[nx.s]}, fret ${nx.f})` : '';
      if (curEv) { const lab = $('pgLabel'); if (lab) lab.textContent = curEv.label; }
      const bar = PG.bars.filter((x) => x.b <= Math.max(0, bNow)).pop();
      const ct = $('pgChord'); if (ct) ct.textContent = bar && bar.ch ? bar.ch.name : '–';
      const sc = PG.score, st = $('pgScore');
      if (st && sc) st.textContent = PG.listen ? `${sc.hit} hit · ${sc.miss} missed · streak ${sc.streak} (best ${sc.best})` : `Round ${Math.max(1, (round ? round.round : 0) + 1)}`;
    }
    pgTab(bNow);
  }
  // the tab strip: the next bars of notes as tab, moving right to left past a "now" line
  function pgTab(bNow) {
    const svg = $('pgTab');
    if (!svg) return;
    const W = 1000, H = 120, now = 160, px = 70;   // 70 px per beat
    const top = 18, gap = 18;
    const key = Math.floor(bNow * 2);
    if (svg.dataset.k !== String(key)) {
      svg.dataset.k = String(key);
      let g = '';
      ['e', 'B', 'G', 'D', 'A', 'E'].forEach((n, r) => { g += `<line x1="0" x2="${W}" y1="${top + r * gap}" y2="${top + r * gap}" class="pg-tl"/>`; });
      let mv = '';
      const b0 = Math.floor(bNow) - 2, b1 = bNow + (W - now) / px + 1;
      for (let bb = Math.ceil(b0); bb < b1; bb++) mv += `<line x1="${now + bb * px}" x2="${now + bb * px}" y1="${top}" y2="${top + 5 * gap}" class="${((bb % 4) + 4) % 4 === 0 ? 'pg-bar' : 'pg-beat'}"/>`;
      PG.ev.forEach((e) => {
        if (e.rest) { if (e.b + e.len > b0 && e.b < b1) mv += `<rect x="${now + e.b * px}" y="${top - 6}" width="${e.len * px}" height="${5 * gap + 12}" class="pg-your"/><text x="${now + e.b * px + 8}" y="${top + 2.5 * gap + 5}" class="pg-yt">your turn</text>`; return; }
        if (e.b < b0 || e.b > b1) return;
        const x = now + e.b * px, y = top + (5 - e.s) * gap;
        mv += `<rect x="${x - 9}" y="${y - 8}" width="${Math.max(18, String(e.f).length * 10)}" height="16" rx="4" class="pg-tn${e.call ? ' call' : ''}${e.res ? ' ' + e.res : ''}"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" class="pg-tf">${e.f}</text>`;
      });
      ['e', 'B', 'G', 'D', 'A', 'E'].forEach((n, r) => { g += `<text x="4" y="${top + r * gap + 4}" class="pg-sn">${n}</text>`; });
      svg.innerHTML = g + `<g id="pgMove">${mv}</g><line x1="${now}" x2="${now}" y1="4" y2="${H - 8}" class="pg-nowl"/>`;
    }
    const mvG = $('pgMove');
    if (mvG) mvG.setAttribute('transform', `translate(${(-bNow * px).toFixed(1)} 0)`);
  }
  /* ----- the panel ----- */
  function renderPractice() {
    const box = $('pgBody');
    if (!box) return;
    const L = pgLv();
    const sc = PG.on && PG.sc ? PG.sc : (() => { try { return pgScale(); } catch (e) { return null; } })();
    const boardName = (() => { try { return (S.flats ? FLAT_NAMES : SHARP_NAMES)[S.key] + ' ' + current().entry.name; } catch (e) { return 'the scale on the fretboard'; } })();
    const seg2 = (attr, list, cur) => `<div class="seg" role="group">${list.map(([v, l]) => `<button type="button" data-${attr}="${v}" aria-pressed="${String(cur) === String(v)}"${PG.on && attr !== 'pgsound' ? '' : ''}>${l}</button>`).join('')}</div>`;
    const ck = (id, on, label, title) => `<label class="pg-ck" title="${esc(title || '')}"><input type="checkbox" id="${id}"${on ? ' checked' : ''}> ${label}</label>`;
    box.innerHTML = `<div class="pg-set">`
      + `<div class="pg-row"><span class="pg-lbl">Game</span>${seg2('pgmode', [['drill', 'Scale patterns'], ['improv', 'Improvise: call and response']], PG.mode)}</div>`
      + `<div class="pg-row"><span class="pg-lbl">Level</span>${seg2('pglevel', Object.keys(PG_LEVELS).map((k) => [k, PG_LEVELS[k].name]), PG.level)}<small class="pg-desc">${esc(L.desc)}</small></div>`
      + `<div class="pg-row"><span class="pg-lbl">Scale</span>${seg2('pgsrc', [['board', 'The one on the fretboard'], ['mix', 'Mix it up (a new one each round)']], PG.source)}<small class="pg-desc">${PG.source === 'board' ? esc(boardName) + ' <button type="button" class="tapbtn lssmall" data-page="scales">Pick another scale</button>' : 'Scales for this level, in different keys'}</small></div>`
      + `<div class="pg-row"><span class="pg-lbl">Tempo</span><button type="button" class="ib" data-pgbpm="-5" aria-label="5 BPM slower">${ICON.minus}</button><input type="range" id="pgBpmR" min="30" max="220" value="${PG.bpm}" aria-label="Tempo"><button type="button" class="ib" data-pgbpm="5" aria-label="5 BPM faster">${ICON.plus}</button><input type="number" id="pgBpm" min="30" max="220" value="${PG.bpm}" aria-label="Tempo in BPM"><span>BPM</span>`
      + `<label class="pg-sel"><span>Notes per beat</span><select id="pgPer">${[[0, 'Auto (' + L.per + ')'], [1, '1 (quarter notes)'], [2, '2 (eighths)'], [3, '3 (triplets)'], [4, '4 (sixteenths)']].map(([v, l]) => `<option value="${v}"${+PG.per === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`
      + `<button type="button" class="tapbtn" data-pglvbpm>Level tempo (${L.bpm})</button></div>`
      + `<div class="pg-row pg-cks">${ck('pgSound', PG.sound, 'Hear the notes')}${ck('pgClick', PG.click, 'Click')}${ck('pgChordCk', PG.chord, 'Backing chords')}${ck('pgRamp', PG.ramp, 'Speed up a little each round')}${ck('pgListenCk', PG.listen, 'Listen to me and score', 'Uses the microphone; nothing is recorded or sent anywhere')}${PG.listen ? ck('pgPhones', PG.phones, 'I use headphones (keep the guide notes on)') : ''}</div>`
      + `</div>`
      + `<div class="pg-stage">`
      + `<div class="pg-top"><button type="button" class="tapbtn strong pg-go" data-pggo>${PG.on ? ICON.stopf + '<span>Stop</span>' : ICON.playf + '<span>Start</span>'}</button>`
      + `<div class="pg-info"><b id="pgLabel">${esc(PG.on ? '' : sc ? sc.name + ' · ' + (PG.mode === 'drill' ? PG_PAT[L.pats[0]] : 'listen, then answer') : '')}</b><span>Now: <b id="pgNow">${PG.on ? '' : '–'}</b> · Next: <span id="pgNext"></span></span><span>Chord: <b id="pgChord">–</b> · <span id="pgScore"></span></span></div></div>`
      + `<div class="pg-neckw"><div class="neck-scroll"><svg id="pgNeck" role="img" aria-label="Practice neck: the note to play now is the big one; the next ones are numbered"></svg></div><div class="pg-count" id="pgCount" hidden></div></div>`
      + `<div class="pg-tabw"><svg id="pgTab" viewBox="0 0 1000 120" preserveAspectRatio="xMinYMid slice" role="img" aria-label="The notes coming up, as tab"></svg></div>`
      + `<p class="pg-msg" id="pgMsg" role="status">${esc(PG.msg || (PG.mode === 'drill' ? (PG.on ? 'Play each note as it lights up; the numbered ones are coming next. The tab strip below shows the same notes as string and fret.' : 'Press Start: after a one-bar count-in, the notes light up in time. Play each one as it lights. The numbered ones are coming next.') : (PG.on ? 'Watch and listen to the two-bar idea, then answer it in the two empty bars. Aim for the ringed notes: they belong to the chord.' : 'Press Start: the site plays a two-bar idea (watch it light up), then leaves two bars for you to answer. Aim for the ringed notes: they belong to the chord.')))}</p>`
      + `</div>`;
    if (!PG.on) pgPreview(sc);
  }
  // before you start: the first round's positions, still
  function pgPreview(sc) {
    const svg = $('pgNeck');
    if (!svg || !sc) return;
    const all = pgPositions(sc.pcs);
    if (!all.length) { svg.innerHTML = boardBase(); return; }
    let start = 0, bd = Infinity;
    all.forEach((p, i) => { const d = Math.abs(p.lo - 5) + ((OPEN[0] + p.lo) % 12 === sc.root ? -2 : 0); if (d < bd) { bd = d; start = i; } });
    const count = Math.min(all.length, pgLv().positions);
    const from = count >= all.length ? 0 : Math.max(0, Math.min(start, all.length - count));
    const boxes = all.slice(from, from + count);
    const w = pgWindow(boxes);
    const x0 = w.lo <= 0 ? 0 : Math.max(0, fx(w.lo - 1) - 6), x1 = w.hi >= MAX_FRET ? VBW : fx(w.hi) + 8;
    svg.setAttribute('viewBox', x0.toFixed(1) + ' 0 ' + (x1 - x0).toFixed(1) + ' ' + VBH);
    svg.style.minWidth = Math.round((x1 - x0) * 0.6) + 'px';
    const seen = new Set();
    let dots = '';
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    boxes.forEach((bx) => bx.notes.forEach((n) => { const k = n.s + ':' + n.f; if (seen.has(k)) return; seen.add(k); dots += `<circle cx="${dotX(n.f).toFixed(1)}" cy="${sy(n.s)}" r="12" class="pg-pre${n.m % 12 === sc.root ? ' root' : ''}"/><text x="${dotX(n.f).toFixed(1)}" y="${sy(n.s) + 4}" text-anchor="middle" font-size="11" font-weight="700" class="pg-pret">${esc(names[n.m % 12])}</text>`; }));
    svg.innerHTML = boardBase() + dots;
    const t = $('pgTab'); if (t) { t.dataset.k = ''; t.innerHTML = ''; }
  }
  function pgClick(t) {
    if (!t.closest || !t.closest('#pgPanel')) return false;
    if (t.closest('[data-pggo]')) { if (PG.on) pgStop(); else pgStart(); return true; }
    const restart = () => { if (PG.on) { pgStop(true); pgStart(); } else renderPractice(); };
    const md = t.closest('[data-pgmode]'); if (md) { PG.mode = md.getAttribute('data-pgmode'); pgSave(); PG.msg = ''; restart(); return true; }
    const lv = t.closest('[data-pglevel]'); if (lv) { PG.level = lv.getAttribute('data-pglevel'); if (!PG.on) PG.bpm = PG_LEVELS[PG.level].bpm; pgSave(); PG.msg = ''; restart(); return true; }
    const sr = t.closest('[data-pgsrc]'); if (sr) { PG.source = sr.getAttribute('data-pgsrc'); pgSave(); restart(); return true; }
    const bp = t.closest('[data-pgbpm]'); if (bp) { pgSetBpm(PG.bpm + +bp.getAttribute('data-pgbpm')); return true; }
    if (t.closest('[data-pglvbpm]')) { pgSetBpm(pgLv().bpm); return true; }
    return false;
  }
  document.addEventListener('change', (e) => {
    const id = e.target && e.target.id;
    if (!id || !/^pg/.test(id)) return;
    if (id === 'pgBpm' || id === 'pgBpmR') pgSetBpm(+e.target.value);
    else if (id === 'pgPer') { PG.per = +e.target.value; pgSave(); if (PG.on) { pgStop(true); pgStart(); } }
    else if (id === 'pgSound') { PG.sound = e.target.checked; pgSave(); }
    else if (id === 'pgClick') { PG.click = e.target.checked; pgSave(); }
    else if (id === 'pgChordCk') { PG.chord = e.target.checked; pgSave(); }
    else if (id === 'pgRamp') { PG.ramp = e.target.checked; pgSave(); }
    else if (id === 'pgPhones') { PG.phones = e.target.checked; pgSave(); }
    else if (id === 'pgListenCk') { PG.listen = e.target.checked; PG.msg = PG.listen ? (PG.phones ? 'Listening. Play along; the score counts each note you hit on time.' : 'Listening. The guide notes are muted so the microphone hears only you (tick “I use headphones” to keep them). The click and chords stay on.') : ''; if (PG.on) pgListen(PG.listen); renderPractice(); }
  });
  if (location.protocol === 'file:') window.__fbPg = { PG, judge: () => pgJudge(pgNow()), now: () => pgNow(), time: (b) => pgTime(b) };
  document.addEventListener('input', (e) => { if (e.target && e.target.id === 'pgBpmR') { const n = $('pgBpm'); if (n) n.value = e.target.value; } });

  /* ==================== Song analyzer: upload a song or a video, then see, hear and fix its chords, melody, scales and theory ====================
     The sound never leaves the device: it is decoded by the browser and analysed by songJob (theory.js), a little at a time. */
  const AS = { name: '', kind: '', url: null, x: null, sr: 0, res: null, first: null, prev: null, busy: false, stage: '', prog: 0, err: '', mode: 'both', rate: 1, volO: 0.9, volT: 0.8, view: 'chords', sel: -1, changed: [], edits: [], typing: false, note: '', demo: false };
  const AN_KEY = 'fretboard-song';
  const anFmt = (t) => { t = Math.max(0, t || 0); const m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + String(s).padStart(2, '0'); };
  const anNames = () => (AS.res && AS.res.flats ? FLAT_NAMES : SHARP_NAMES);
  const anChords = () => (AS.res ? AS.res.chords.filter((c) => !c.none) : []);
  // a chord's full description (tones for shapes and sound), cached by name
  const AN_CH = new Map();
  function anCh(name) {
    if (!AN_CH.has(name)) { let c = null; try { c = chordSearch(name, !!(AS.res && AS.res.flats))[0] || null; } catch (e) { c = null; } AN_CH.set(name, c); }
    return AN_CH.get(name);
  }
  function anShape(name) { const c = anCh(name); if (!c) return null; try { return chordShapes(c.tones, 4, Number.isInteger(c.bass) ? c.bass : undefined).best; } catch (e) { return null; } }
  function anSave() {
    try {
      if (!AS.res) { localStorage.removeItem(AN_KEY); return; }
      const r = AS.res;
      const lite = { dur: r.dur, tune: r.tune, bpm: r.bpm, beats: r.beats.map((b) => +b.toFixed(3)), meter: r.meter, down: r.down, key: r.key, flats: r.flats, bars: r.bars, weights: r.weights,
        chords: r.chords.map((c) => (c.none ? { none: true, start: c.start, end: c.end, b0: c.b0, b1: c.b1 } : { root: c.root, sym: c.sym, bass: c.bass, name: c.name, pcs: c.pcs, start: +c.start.toFixed(3), end: +c.end.toFixed(3), b0: c.b0, b1: c.b1, beats: c.beats, conf: +(c.conf || 0).toFixed(2), locked: !!c.locked, others: c.others || [] })),
        melody: r.melody.map((m) => ({ midi: m.midi, start: +m.start.toFixed(3), dur: +m.dur.toFixed(3), step: m.step, len: m.len })) };
      localStorage.setItem(AN_KEY, JSON.stringify({ name: AS.name, kind: AS.kind, demo: AS.demo, res: lite, edits: AS.edits }));
    } catch (e) {}
  }
  function anLoadSaved() {
    try {
      const sv = JSON.parse(localStorage.getItem(AN_KEY) || 'null');
      if (!sv || !sv.res || !Array.isArray(sv.res.chords) || !Array.isArray(sv.res.beats)) return;
      AS.res = sv.res; AS.name = String(sv.name || '').slice(0, 120); AS.kind = sv.kind === 'video' ? 'video' : 'audio'; AS.demo = !!sv.demo;
      AS.edits = Array.isArray(sv.edits) ? sv.edits : [];
      AS.note = 'This is your last analysis. To hear the original again or to recheck it, open the file once more.';
    } catch (e) {}
  }
  /* ----- opening a file ----- */
  function anDecode(buf) {
    const c = audio();
    if (!c) return Promise.reject(new Error('nosound'));
    return new Promise((res, rej) => {
      let done = false;
      const ok = (b) => { if (!done) { done = true; res(b); } }, no = (e) => { if (!done) { done = true; rej(e || new Error('decode')); } };
      try { const p = c.decodeAudioData(buf, ok, no); if (p && p.then) p.then(ok, no); } catch (e) { no(e); }
    });
  }
  function anMono(ab) {
    const n = ab.length, ch = ab.numberOfChannels, x = new Float32Array(n);
    for (let k = 0; k < ch; k++) { const d = ab.getChannelData(k); for (let i = 0; i < n; i++) x[i] += d[i] / ch; }
    return x;
  }
  async function anOpen(file) {
    if (!file) return;
    anStop();
    if (file.size > 500 * 1024 * 1024) { AS.err = 'That file is very large (over 500 MB). Try a shorter clip, or the song’s audio on its own (MP3 or M4A).'; renderSong(); return; }
    if (AS.url) { try { URL.revokeObjectURL(AS.url); } catch (e) {} }
    AS.name = file.name || 'Your file';
    AS.kind = /^video\//.test(file.type || '') || /\.(mp4|m4v|mov|webm|mkv|avi)$/i.test(AS.name) ? 'video' : 'audio';
    AS.url = URL.createObjectURL(file);
    AS.demo = false; AS.err = ''; AS.note = ''; AS.res = null; AS.first = null; AS.prev = null; AS.edits = []; AS.changed = []; AS.sel = -1;
    AS.busy = true; AS.stage = 'Opening the file'; AS.prog = 0;
    renderSong();
    try {
      const buf = await (file.arrayBuffer ? file.arrayBuffer() : new Response(file).arrayBuffer());
      AS.stage = 'Decoding the sound'; anProgress();
      const ab = await anDecode(buf);
      if (ab.duration > 15 * 60) { AS.busy = false; AS.err = 'That is over 15 minutes long. Try one song at a time.'; renderSong(); return; }
      AS.x = anMono(ab); AS.sr = ab.sampleRate;
      await anAnalyze({});
    } catch (e) {
      AS.busy = false;
      AS.err = AS.kind === 'video'
        ? 'This browser could not read the sound in that video. Try an MP4 video, or save the song’s audio as an MP3, M4A or WAV file and open that.'
        : 'This browser could not read that file. Try an MP3, M4A, WAV, OGG or FLAC file.';
      renderSong();
    }
  }
  // a short demo song, made right here (A minor: Am F C G, a melody, bass and drums), so you can see how it works without a file
  async function anDemo() {
    anStop();
    const sr = 22050, bpm = 96, beat = 60 / bpm, bars = 8, lead = 0.4, dur = lead + bars * 4 * beat + 1.5;
    const C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!C) { AS.err = 'This browser cannot make the demo song.'; renderSong(); return; }
    AS.busy = true; AS.stage = 'Making a demo song'; AS.prog = 0; AS.err = ''; AS.note = ''; AS.res = null; AS.edits = []; AS.changed = []; AS.sel = -1;
    renderSong();
    const oc = new C(1, Math.ceil(sr * dur), sr);
    const prog = [['Am', [57, 60, 64, 69], 45], ['F', [53, 57, 60, 65], 41], ['C', [55, 60, 64, 67], 48], ['G', [55, 59, 62, 67], 43]];
    const mel = [[69, 0, 1], [72, 1, 1], [71, 2, 0.5], [69, 2.5, 1.5], [69, 4, 1], [65, 5, 1], [64, 6, 2], [64, 8, 1], [67, 9, 1], [72, 10, 1.5], [71, 11.5, 0.5], [74, 12, 1], [71, 13, 1], [67, 14, 2]];
    const note = (f, t, d, v, type, cut) => {
      const o = oc.createOscillator(), g = oc.createGain(), lp = oc.createBiquadFilter();
      o.type = type; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = cut;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(lp); lp.connect(g); g.connect(oc.destination); o.start(t); o.stop(t + d + 0.05);
    };
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    for (let b = 0; b < bars; b++) {
      const [, notes, bass] = prog[b % 4], t0 = lead + b * 4 * beat;
      for (let k = 0; k < 8; k++) notes.forEach((m, j) => note(hz(m), t0 + k * beat / 2 + j * 0.012, beat * 0.9, k % 2 ? 0.022 : 0.034, 'triangle', 1800));
      [0, 2].forEach((k) => note(hz(bass - 12), t0 + k * beat, beat * 1.8, 0.28, 'sine', 600));
      [0, 2].forEach((k) => note(55, t0 + k * beat, 0.15, 0.5, 'sine', 300));
      mel.forEach(([m, s, d]) => { if (Math.floor(s / 4) === b % 4) note(hz(m), t0 + (s % 4) * beat, d * beat * 0.95, 0.2, 'sawtooth', 2600); });
    }
    let buf;
    try { buf = await new Promise((res, rej) => { oc.oncomplete = (e) => res(e.renderedBuffer); const p = oc.startRendering(); if (p && p.then) p.then(res, rej); }); } catch (e) { AS.busy = false; AS.err = 'The demo song could not be made here.'; renderSong(); return; }
    const x = Float32Array.from(buf.getChannelData(0));
    // as a WAV file too, so the original can be played like any upload
    const wav = new DataView(new ArrayBuffer(44 + x.length * 2));
    const str = (o, s) => { for (let i = 0; i < s.length; i++) wav.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); wav.setUint32(4, 36 + x.length * 2, true); str(8, 'WAVEfmt '); wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, 1, true);
    wav.setUint32(24, sr, true); wav.setUint32(28, sr * 2, true); wav.setUint16(32, 2, true); wav.setUint16(34, 16, true); str(36, 'data'); wav.setUint32(40, x.length * 2, true);
    for (let i = 0; i < x.length; i++) wav.setInt16(44 + i * 2, Math.max(-32767, Math.min(32767, Math.round(x[i] * 32767))), true);
    if (AS.url) { try { URL.revokeObjectURL(AS.url); } catch (e) {} }
    AS.url = URL.createObjectURL(new Blob([wav.buffer], { type: 'audio/wav' }));
    AS.name = 'Demo song (Am F C G)'; AS.kind = 'audio'; AS.demo = true;
    AS.x = x; AS.sr = sr;
    await anAnalyze({});
  }
  function anProgress() {
    const bar = $('anProg'), tx = $('anStage');
    if (bar) bar.style.width = Math.round(AS.prog * 100) + '%';
    if (tx) tx.textContent = AS.stage + '…';
    const pb = document.querySelector && document.querySelector('.an-progress');
    if (pb && pb.setAttribute) pb.setAttribute('aria-valuenow', String(Math.round(AS.prog * 100)));
  }
  let anRunId = 0;
  async function anAnalyze(extra) {
    if (!AS.x) return false;
    const id = ++anRunId;
    AS.busy = true; AS.err = ''; AS.prog = 0; AS.stage = extra.deep ? 'Taking a closer look' : 'Listening';
    renderSong();
    const job = songJob(AS.x, AS.sr, extra);
    while (!job.done) {
      job.step(28);
      if (id !== anRunId) return false;
      AS.prog = job.progress; AS.stage = job.stage; anProgress();
      await new Promise((r) => setTimeout(r, 0));
    }
    if (id !== anRunId) return false;
    AS.busy = false;
    if (job.error || !job.result) {
      AS.err = job.error && /beat|short/.test(job.error.message) ? 'There is not enough music in this file to find a beat (it needs at least a few seconds of playing).' : 'Something went wrong while listening to this file. Try another one.';
      renderSong();
      return false;
    }
    AS.res = job.result;
    if (!AS.first) AS.first = JSON.parse(JSON.stringify(AS.res));
    AS.sel = -1;
    anDerive();
    anSave();
    renderSong();
    say('Done: ' + anSummaryLine());
    return true;
  }
  // what you corrected by hand, as time ranges the next analysis keeps
  function anLockedFromRes() { return anChords().filter((c) => c.locked).map((c) => ({ start: c.start, end: c.end, root: c.root, sym: c.sym, bass: c.bass })); }
  async function anRecheck(how) {
    if (!AS.x || !AS.res) { say('Open the file again to recheck it.'); return; }
    const r = AS.res;
    const o = { locked: anLockedFromRes(), deep: how === 'deep', tune: r.tune };
    if (how === 'tempo2') o.bpm = r.bpm * 2;
    else if (how === 'tempo.5') o.bpm = r.bpm / 2;
    else if (AS.tempoSet) o.bpm = r.bpm;
    if (how === 'meter') o.meter = r.meter === 3 ? 4 : 3;
    else if (AS.meterSet) o.meter = r.meter;
    if (how === 'down+' || how === 'down-') { o.meter = r.meter; o.bpm = r.bpm; o.downbeat = r.down + (how === 'down+' ? 1 : -1); }
    if (how === 'tempo2' || how === 'tempo.5') AS.tempoSet = true;
    if (how === 'meter') AS.meterSet = true;
    const before = r.chords.map((c) => ({ start: c.start, end: c.end, name: c.none ? '' : c.name }));
    AS.prev = JSON.parse(JSON.stringify(r));
    const ok = await anAnalyze(o);
    if (!ok) return;
    // what changed: chords whose name differs from what sounded at the same time before
    AS.changed = [];
    AS.res.chords.forEach((c, i) => { if (c.none) return; const mid = (c.start + c.end) / 2; const b = before.find((x) => mid >= x.start && mid < x.end); if (!b || b.name !== c.name) AS.changed.push(i); });
    const n = AS.changed.length;
    AS.note = how === 'deep'
      ? (n ? `The closer look (drums set aside, a finer grid) changed ${n} chord${n === 1 ? '' : 's'}: they are marked. Listen with “Both” to compare, or go back to the first reading.` : 'The closer look agrees with the first reading. If a chord still sounds wrong, tap it and pick another or type the right one.')
      : `Done: ${anSummaryLine()}.${n ? ' ' + n + ' chord' + (n === 1 ? '' : 's') + ' changed (marked).' : ''}`;
    renderSong();
  }
  function anSummaryLine() {
    const r = AS.res;
    if (!r) return '';
    const k = r.key ? anNames()[r.key.tonic] + ' ' + r.key.mode : 'no clear key';
    return `${k}, about ${Math.round(r.bpm)} BPM, ${anChords().length} chords`;
  }
  /* ----- what follows from the chords: the key, each chord's number and job, the loop, the melody's notes ----- */
  let AD = null;
  function anDerive() {
    const r = AS.res;
    if (!r) { AD = null; return; }
    const list = anChords();
    const key = songKey(list.map((c) => ({ root: c.root, sym: c.sym, beats: c.beats }))) || r.key || { tonic: 0, mode: 'major' };
    r.key = key;
    const names = anNames();
    const scale = keyScale(key.tonic, key.mode), extra = key.mode === 'minor' ? [(key.tonic + 11) % 12] : [];
    const parallel = keyScale(key.tonic, key.mode === 'major' ? 'minor' : 'major');
    const info = list.map((c) => {
      const sym = chordSym(c.root, c.pcs);
      const roman = romanOf(c.root, sym, c.pcs, key.tonic);
      const rel = ((c.root - key.tonic) % 12 + 12) % 12;
      let kind = c.pcs.every((p) => scale.includes(p) || (extra.includes(p) && (rel === 7 || rel === 11))) ? 'diatonic' : 'chromatic';
      let label = roman;
      const dominantish = ['', '7', '9'].includes(sym);
      if (kind !== 'diatonic' && dominantish && !(key.blues && [0, 5, 7].includes(rel))) {
        const tr = (c.root + 5) % 12, trel = ((tr - key.tonic) % 12 + 12) % 12;
        if (scale.includes(tr) && trel !== 0) {
          // the chord it points at, as the key builds it (a minor 3rd above its root in the scale: a minor chord)
          const minorT = scale.includes((tr + 3) % 12) && !scale.includes((tr + 4) % 12);
          const tq = romanOf(tr, minorT ? 'm' : '', minorT ? [tr, (tr + 3) % 12, (tr + 7) % 12] : [tr, (tr + 4) % 12, (tr + 7) % 12], key.tonic);
          kind = 'secondary'; label = (sym === '7' ? 'V7/' : 'V/') + tq;
        }
      }
      if (key.blues && [0, 5, 7].includes(rel) && dominantish) kind = 'diatonic';
      if (kind === 'chromatic' && c.pcs.every((p) => parallel.includes(p))) kind = 'borrowed';
      const fn = kind === 'secondary' ? 'D' : key.mode === 'major' ? ({ 0: 'T', 4: 'T', 9: 'T', 2: 'PD', 5: 'PD', 7: 'D', 11: 'D', 8: 'PD', 10: 'PD', 3: 'T', 1: 'PD' }[rel] || '') : ({ 0: 'T', 3: 'T', 8: 'PD', 2: 'PD', 5: 'PD', 7: 'D', 11: 'D', 10: 'D', 1: 'PD' }[rel] || '');
      return { roman, label, kind, fn, rel };
    });
    let ana = null;
    try { ana = list.length ? analyzeProg(list.map((c) => ({ name: c.name, tones: c.pcs.map((pc) => ({ pc })), bass: c.bass, beats: c.beats })), { hk: key.tonic, hm: key.mode }) : null; } catch (e) { ana = null; }
    // where the analyzer reads the same key, take its finer labels: tritone subs, the Neapolitan, the Dorian IV
    if (ana && ana.key.tonic === key.tonic && ana.key.mode === key.mode && ana.chords.length === info.length) ana.chords.forEach((x, i) => { if (['tritone', 'neapolitan', 'modal'].includes(x.kind)) Object.assign(info[i], { kind: x.kind, label: x.label, fn: x.fn }); });
    // bars, with the chords sounding in each
    const bars = r.bars.map((b, i) => ({ i, start: b.start, end: b.end, pickup: b.pickup, chords: r.chords.map((c, ci) => ({ c, ci })).filter(({ c }) => c.end > b.start + 0.02 && c.start < b.end - 0.02) }));
    const barSig = bars.map((b) => b.chords.filter(({ c }) => !c.none).map(({ c }) => c.name).join(' '));
    // the main loop: the shortest pattern of bars that keeps coming back
    let loop = null;
    const startBar = bars.findIndex((b, i) => barSig[i] && !b.pickup);
    if (startBar >= 0) {
      for (let p = 1; p <= 8; p++) {
        let same = 0, n = 0;
        for (let i = startBar + p; i < bars.length; i++) { if (!barSig[i]) continue; n++; if (barSig[i] === barSig[i - p]) same++; }
        if (n >= p && same / n >= 0.7) { loop = { p, from: startBar, sig: barSig.slice(startBar, startBar + p), share: same / n }; break; }
      }
    }
    // how each chord moves to the next
    const moves = new Map();
    for (let i = 0; i + 1 < list.length; i++) { const k = list[i].name + '→' + list[i + 1].name; moves.set(k, (moves.get(k) || 0) + 1); }
    // the melody against the chords
    let chordTones = 0;
    const melInfo = r.melody.map((m) => { const c = list.find((x) => m.start + 0.02 >= x.start && m.start + 0.02 < x.end); const tone = c ? c.pcs.includes(m.midi % 12) : false; if (tone) chordTones++; return { tone, chord: c ? c.name : '' }; });
    const w = new Array(12).fill(0);
    r.melody.forEach((m) => { w[m.midi % 12] += m.dur; });
    list.forEach((c) => c.pcs.forEach((p) => { w[p] += 0.25 * (c.end - c.start); }));
    let mel = [];
    try { mel = r.melody.length ? scaleMatches(r.melody.reduce((a, m) => { a[m.midi % 12] += m.dur; return a; }, new Array(12).fill(0)), { first: r.melody[0].midi % 12, last: r.melody[r.melody.length - 1].midi % 12, lowest: key.tonic }) : []; } catch (e) { mel = []; }
    let prog = [];
    try { prog = progressionScales(list, key); } catch (e) { prog = []; }
    AD = { key, names, info, ana, bars, barSig, loop, moves, melInfo, chordTones, weights: w, melScales: mel, progScales: prog, fit: list.length ? Math.round(100 * info.filter((x) => x.kind === 'diatonic').length / list.length) : 0 };
  }
  /* ----- editing chords ----- */
  function anSetChord(ci, text, all) {
    const r = AS.res;
    const c0 = r.chords[ci];
    if (!c0) return false;
    const ch = (() => { try { return chordSearch(String(text || '').trim(), !!r.flats)[0]; } catch (e) { return null; } })();
    if (!ch) { say('I could not read “' + text + '” as a chord. Try names like Am, F♯m7, B♭maj7, Dsus4 or C/E.'); return false; }
    const sym = (ARP_ENTRIES[ch.q] || ARP_ENTRIES[0]).sym;
    const apply = (c) => { c.none = false; c.root = ch.root; c.sym = sym; c.bass = Number.isInteger(ch.bass) && ch.bass !== ch.root ? ch.bass : undefined; c.name = ch.name; c.pcs = ch.tones.map((t) => t.pc); c.locked = true; c.conf = 1; c.beats = c.b1 - c.b0 + 1; };
    const old = c0.none ? null : c0.name;
    if (all && old) r.chords.forEach((c) => { if (!c.none && c.name === old) apply(c); }); else apply(c0);
    anJoin();
    AS.changed = [];
    anDerive(); anSave(); anEventsDirty();
    return true;
  }
  // neighbours with the same name become one chord
  function anJoin() {
    const r = AS.res, out = [];
    r.chords.forEach((c) => { const l = out[out.length - 1]; if (l && !l.none && !c.none && l.name === c.name) { l.end = c.end; l.b1 = c.b1; l.beats = l.b1 - l.b0 + 1; l.locked = l.locked || c.locked; } else out.push(c); });
    r.chords = out;
  }
  // type the chords bar by bar: "Am | F | C | G" (two in a bar: "Am F"); the pattern repeats to the end if you like
  function anTypeChords(text, fromBar, repeat) {
    const r = AS.res;
    const bars = String(text || '').split(/\||\n|,/).map((s) => s.trim()).filter(Boolean);
    if (!bars.length) { say('Type at least one chord.'); return false; }
    const parsed = [];
    for (const b of bars) {
      const names = b.split(/\s+/).filter(Boolean);
      const list = names.map((n) => { try { return chordSearch(n, !!r.flats)[0] || null; } catch (e) { return null; } });
      const bad = names.find((n, i) => !list[i]);
      if (bad) { say('I could not read “' + bad + '” as a chord.'); return false; }
      parsed.push(list);
    }
    const out = [];
    const nb = r.beats.length;
    const bEnd = (i) => (i + 1 < nb ? r.beats[i + 1] : r.beats[i] + 60 / r.bpm);
    // before the bar you start from, keep what was there
    const startT = r.bars[fromBar] ? r.bars[fromBar].start : 0;
    r.chords.forEach((c) => { if (c.start < startT - 0.02) { const cc = Object.assign({}, c); if (cc.end > startT) { cc.end = startT; cc.b1 = Math.max(cc.b0, r.bars[fromBar].b0 - 1); cc.beats = cc.b1 - cc.b0 + 1; } out.push(cc); } });
    let k = 0;
    for (let bi = fromBar; bi < r.bars.length; bi++, k++) {
      if (!repeat && k >= parsed.length) {
        // the rest keeps the earlier reading
        r.chords.forEach((c) => { if (c.end > r.bars[bi].start + 0.02) { const cc = Object.assign({}, c); if (cc.start < r.bars[bi].start) { cc.start = r.bars[bi].start; cc.b0 = r.bars[bi].b0; cc.beats = cc.b1 - cc.b0 + 1; } out.push(cc); } });
        break;
      }
      const list = parsed[k % parsed.length], b = r.bars[bi], nbt = b.b1 - b.b0 + 1;
      list.forEach((ch, j) => {
        const b0 = b.b0 + Math.floor(j * nbt / list.length), b1 = b.b0 + Math.floor((j + 1) * nbt / list.length) - 1;
        if (b1 < b0) return;
        out.push({ root: ch.root, sym: (ARP_ENTRIES[ch.q] || ARP_ENTRIES[0]).sym, bass: Number.isInteger(ch.bass) && ch.bass !== ch.root ? ch.bass : undefined, name: ch.name, pcs: ch.tones.map((t) => t.pc), start: r.beats[b0], end: bEnd(b1), b0, b1, beats: b1 - b0 + 1, conf: 1, locked: true, others: [] });
      });
    }
    r.chords = out;
    anJoin();
    AS.sel = -1; AS.changed = [];
    anDerive(); anSave(); anEventsDirty();
    return true;
  }
  /* ----- playing: the original, the transcription (chords, bass and melody), or both, in step ----- */
  const AP = { on: false, timer: 0, raf: 0, idx: 0, next: 0, t0Ac: 0, t0Song: 0, gain: null, events: null, pos: 0 };
  const anMedia = () => $('anMedia');
  function anEventsDirty() { AP.events = null; }
  function anEvents() {
    if (AP.events) return AP.events;
    const r = AS.res, ev = [];
    if (!r) return (AP.events = ev);
    const nb = r.beats.length, bp = 60 / r.bpm;
    const posIn = (i) => (((i - r.down) % r.meter) + r.meter) % r.meter;
    anChords().forEach((c) => {
      const sh = anShape(c.name);
      for (let i = c.b0; i <= c.b1 && i < nb; i++) {
        const p = posIn(i);
        if (i !== c.b0 && p !== 0 && !(r.meter === 4 && p === 2)) continue;
        let nx = i + 1; while (nx <= c.b1 && posIn(nx) !== 0 && !(r.meter === 4 && posIn(nx) === 2)) nx++;
        const until = nx <= c.b1 ? r.beats[nx] : c.end;
        if (sh) ev.push({ t: r.beats[i], k: 'strum', frets: sh.frets, d: Math.min(3, until - r.beats[i] + 0.15), down: p === 0 || i === c.b0 });
        let bm = 36 + (Number.isInteger(c.bass) ? c.bass : c.root); if (bm > 44) bm -= 12;
        ev.push({ t: r.beats[i], k: 'bass', m: bm, d: Math.min(2.5, until - r.beats[i]) });
      }
      void bp;
    });
    r.melody.forEach((m) => ev.push({ t: m.start, k: 'mel', m: m.midi, d: m.dur }));
    ev.sort((a, b) => a.t - b.t);
    return (AP.events = ev);
  }
  function anLead(c, midi, t, dur, vol, dest) {
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    const out = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 2600;
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(vol, t + 0.015);
    out.gain.setValueAtTime(vol, t + Math.max(0.03, dur - 0.04));
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
    out.connect(lp); lp.connect(dest);
    [['sawtooth', 1, 0.5], ['triangle', 2, 0.35]].forEach(([type, mult, v]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.value = f * mult; g.gain.value = v;
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.12);
    });
  }
  function anSongNow() {
    const m = anMedia();
    if (m && AS.url && m.readyState >= 1) return m.currentTime;
    if (AP.on && ac) return AP.t0Song + (ac.currentTime - AP.t0Ac) * AS.rate;
    return AP.pos;
  }
  function anApplyMix() {
    const m = anMedia();
    if (m) { m.muted = AS.mode === 'trans'; try { m.volume = AS.volO; } catch (e) {} try { m.playbackRate = AS.rate; m.preservesPitch = true; m.webkitPreservesPitch = true; } catch (e) {} }
    if (AP.gain && ac) AP.gain.gain.setTargetAtTime(AS.mode === 'orig' ? 0 : AS.volT, ac.currentTime, 0.03);
  }
  function anPlay(from) {
    const c = audio();
    if (!c || !AS.res) return;
    if (AP.on) anPause();
    stopProg && stopProg();
    try { imStop(); } catch (e) {}
    const start = from !== undefined ? from : AP.pos >= AS.res.dur - 0.2 ? 0 : AP.pos;
    if (!AP.gain) { AP.gain = c.createGain(); AP.gain.connect(busNode(c)); }
    AP.on = true;
    AP.idx = 0;
    const ev = anEvents();
    while (AP.idx < ev.length && ev[AP.idx].t < start - 0.01) AP.idx++;
    AP.next = start;
    AP.t0Ac = c.currentTime + 0.05; AP.t0Song = start;
    const m = anMedia();
    anApplyMix();
    if (m && AS.url) {
      try { m.currentTime = start; } catch (e) {}
      const p = m.play();
      if (p && p.catch) p.catch(() => {});
    }
    clearInterval(AP.timer);
    AP.timer = setInterval(anTick, 40);
    anTick();
    cancelAnimationFrame(AP.raf);
    const loop = () => { if (!AP.on) return; anPaintNow(); AP.raf = requestAnimationFrame(loop); };
    AP.raf = requestAnimationFrame(loop);
    anPaintPlay();
  }
  function anPause() {
    if (!AP.on) return;
    AP.pos = anSongNow();
    AP.on = false;
    clearInterval(AP.timer); cancelAnimationFrame(AP.raf);
    const m = anMedia();
    if (m) { try { m.pause(); } catch (e) {} }
    if (AP.gain && ac) { AP.gain.gain.cancelScheduledValues(ac.currentTime); AP.gain.gain.setTargetAtTime(0, ac.currentTime, 0.02); const g = AP.gain; AP.gain = null; setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 400); }
    anPaintPlay();
    anPaintNow();
  }
  function anStop() { anPause(); AP.pos = 0; anPaintNow(); }
  function anSeek(t) {
    const was = AP.on;
    if (was) anPause();
    AP.pos = Math.max(0, Math.min(AS.res ? AS.res.dur : 0, t));
    const m = anMedia();
    if (m && AS.url) { try { m.currentTime = AP.pos; } catch (e) {} }
    if (was) anPlay(AP.pos); else anPaintNow();
  }
  function anTick() {
    const c = ac;
    if (!AP.on || !c || !AS.res) return;
    const now = anSongNow();
    const m = anMedia();
    if ((m && AS.url && m.ended) || now >= AS.res.dur) { anPause(); AP.pos = 0; anPaintNow(); return; }
    const ev = anEvents();
    if (Math.abs(now - AP.next) > 1.2) { AP.idx = 0; while (AP.idx < ev.length && ev[AP.idx].t < now - 0.01) AP.idx++; AP.next = now; }
    const ahead = now + 0.3 * AS.rate;
    if (AS.mode !== 'orig' && AP.gain) {
      for (; AP.idx < ev.length && ev[AP.idx].t < ahead; AP.idx++) {
        const e = ev[AP.idx];
        if (e.t < now - 0.05) continue;
        const when = c.currentTime + Math.max(0, (e.t - now) / AS.rate), d = e.d / AS.rate;
        if (e.k === 'strum') {
          const list = [];
          e.frets.forEach((f, s) => { if (f >= 0) list.push(OPEN[s] + f); });
          (e.down ? list : list.slice().reverse()).forEach((mm, j) => pluckAt(mm, when + j * 0.014, d, { vol: e.down ? 0.16 : 0.11, dest: AP.gain }));
        } else if (e.k === 'bass') bassAt(e.m, when, d, 0.3, AP.gain);
        else anLead(c, e.m, when, d, 0.07, AP.gain);
      }
    } else while (AP.idx < ev.length && ev[AP.idx].t < ahead) AP.idx++;
    AP.next = ahead;
  }
  // the playhead, the time and the chord sounding now
  let anLastNow = -1;
  function anPaintNow() {
    if (!AS.res) return;
    const t = AP.on ? anSongNow() : AP.pos;
    const tl = $('anTime');
    if (tl) tl.textContent = anFmt(t) + ' / ' + anFmt(AS.res.dur);
    const hd = $('anHead');
    if (hd && AD) { const x = anX(t); hd.setAttribute('x1', x); hd.setAttribute('x2', x); }
    const sc = $('anTlScroll');
    if (sc && AP.on && hd) { const x = anX(t) * (sc.scrollWidth / anTlW()); if (x < sc.scrollLeft + 40 || x > sc.scrollLeft + sc.clientWidth - 80) sc.scrollLeft = Math.max(0, x - 80); }
    const ci = AS.res.chords.findIndex((c) => t >= c.start && t < c.end);
    if (ci !== anLastNow) {
      anLastNow = ci;
      qsa(document, '[data-anchord]').forEach((el) => el.classList.toggle('now', +el.getAttribute('data-anchord') === ci && AP.on));
      const nowEl = $('anNowChord');
      const c = AS.res.chords[ci];
      if (nowEl) nowEl.textContent = c && !c.none ? c.name : '–';
    }
  }
  function anPaintPlay() {
    const b = $('anPlayBtn');
    if (b) { b.innerHTML = (AP.on ? ICON.stopf : ICON.playf) + `<span>${AP.on ? 'Pause' : 'Play'}</span>`; b.setAttribute('aria-pressed', String(AP.on)); }
  }
  function anHearChord(name) {
    const c = audio(), sh = anShape(name);
    if (!c || !sh) return;
    const t = c.currentTime + 0.03;
    sh.frets.forEach((f, s) => { if (f >= 0) pluckAt(OPEN[s] + f, t + s * 0.02, 2, { vol: 0.2 }); });
  }
  /* ----- drawings ----- */
  const anTlW = () => Math.max(640, (AS.res ? AS.res.bars.length : 8) * 92);
  function anX(t) { const r = AS.res; return r ? 40 + (t / Math.max(0.1, r.dur)) * (anTlW() - 50) : 0; }
  const AN_FN = { T: 'var(--an-t)', PD: 'var(--an-pd)', D: 'var(--an-d)' };
  function anTimeline() {
    const r = AS.res, W = anTlW(), H = 150;
    const mel = r.melody;
    const lo = mel.length ? Math.min(...mel.map((m) => m.midi)) - 1 : 55, hi = mel.length ? Math.max(...mel.map((m) => m.midi)) + 1 : 79;
    const y = (m) => 60 + (hi - m) / Math.max(1, hi - lo) * 80;
    let g = `<svg id="anTl" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Timeline: chords on top, melody below. Tap to play from that point.">`;
    g += `<rect x="0" y="0" width="${W}" height="${H}" fill="transparent"/>`;
    r.bars.forEach((b, i) => {
      const x = anX(b.start);
      g += `<line x1="${x}" x2="${x}" y1="0" y2="${H}" stroke="var(--line)" stroke-width="1"/><text x="${x + 3}" y="10" font-size="9" fill="var(--muted)">${i + 1}</text>`;
    });
    r.chords.forEach((c, i) => {
      if (c.none) return;
      const x0 = anX(c.start), x1 = anX(c.end), inf = AD && AD.info[anChords().indexOf(c)];
      g += `<g data-anchord="${i}" class="an-tlc"><rect x="${x0 + 1}" y="14" width="${Math.max(2, x1 - x0 - 2)}" height="34" rx="5" fill="${inf ? AN_FN[inf.fn] || 'var(--an-x)' : 'var(--an-x)'}" opacity="${inf && inf.kind !== 'diatonic' ? 0.55 : 0.85}"/>`
        + `<text x="${x0 + 6}" y="36" font-size="13" font-weight="700" fill="var(--an-ink)">${esc(c.name)}</text></g>`;
    });
    mel.forEach((m, i) => {
      const x0 = anX(m.start), x1 = anX(m.start + m.dur), tone = AD && AD.melInfo[i] && AD.melInfo[i].tone;
      g += `<rect x="${x0}" y="${y(m.midi) - 3}" width="${Math.max(2, x1 - x0)}" height="6" rx="2" fill="${tone ? 'var(--accent)' : 'var(--muted)'}"/>`;
    });
    g += `<line id="anHead" x1="${anX(AP.pos)}" x2="${anX(AP.pos)}" y1="0" y2="${H}" stroke="var(--root-dot)" stroke-width="2"/>`;
    return g + '</svg>';
  }
  // the circle of fifths: keys and chords, the song's key shaded, its chords filled, and its most common moves as arrows
  const AN_C5 = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5];
  const AN_C5_MAJ = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'D♭', 'A♭', 'E♭', 'B♭', 'F'], AN_C5_MIN = ['Am', 'Em', 'Bm', 'F♯m', 'C♯m', 'G♯m', 'E♭m', 'B♭m', 'Fm', 'Cm', 'Gm', 'Dm'];
  function anCircle5() {
    const D = AD, names = D.names, key = D.key, list = anChords();
    const cx = 170, cy = 170, R1 = 160, R2 = 112, R3 = 70;
    const ang = (i) => (i * 30 - 90) * Math.PI / 180;
    const wedge = (i, ra, rb) => { const a0 = ang(i) - Math.PI / 12, a1 = ang(i) + Math.PI / 12; const p = (r, a) => (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); return `M${p(ra, a0)} A${ra} ${ra} 0 0 1 ${p(ra, a1)} L${p(rb, a1)} A${rb} ${rb} 0 0 0 ${p(rb, a0)}Z`; };
    // how long each major and minor chord sounds (sevenths and others count as their triad)
    const tm = new Map();
    list.forEach((c) => { const minor = c.pcs.includes((c.root + 3) % 12) && !c.pcs.includes((c.root + 4) % 12); const k = c.root + (minor ? 'm' : ''); tm.set(k, (tm.get(k) || 0) + (c.end - c.start)); });
    const mx = Math.max(0.01, ...tm.values());
    const relMaj = key.mode === 'major' ? key.tonic : (key.tonic + 3) % 12;
    const ki = AN_C5.indexOf(relMaj);
    const inKey = (i) => [((ki - 1) + 12) % 12, ki, (ki + 1) % 12].includes(i);
    let g = `<svg viewBox="0 0 340 340" class="an-c5" role="img" aria-label="Circle of fifths with the song's key and chords">`;
    g += `<defs><marker id="anArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--root-dot)"/></marker></defs>`;
    let labels = '';
    AN_C5.forEach((pc, i) => {
      const minPc = (pc + 9) % 12;
      [[pc, '', R1, R2], [minPc, 'm', R2, R3]].forEach(([p, q, ra, rb]) => {
        const t = tm.get(p + q) || 0, home = p === key.tonic && (q === 'm') === (key.mode === 'minor');
        const big = t >= mx * 0.3, fill = t ? (big ? 'var(--an-fill)' : 'var(--an-fill2)') : inKey(i) ? 'var(--an-key)' : 'var(--panel)';
        g += `<g class="an-c5w" data-ancirc="${p}:${q}"><path d="${wedge(i, ra, rb)}" fill="${fill}" stroke="${home ? 'var(--root-dot)' : 'var(--line)'}" stroke-width="${home ? 3 : 1}"/>`;
        const a = ang(i), rr = (ra + rb) / 2;
        g += '</g>';
        labels += `<text class="an-lab${big ? ' on' : ''}" x="${(cx + rr * Math.cos(a)).toFixed(1)}" y="${(cy + rr * Math.sin(a) + 4).toFixed(1)}" text-anchor="middle" font-size="${q ? 11 : 13}" font-weight="${t ? 700 : 500}">${esc(q ? AN_C5_MIN[i] : AN_C5_MAJ[i])}</text>`;
      });
    });
    // the moves: arrows between the chords' places
    const posOf = (name) => { const c = anCh(name); if (!c) return null; const root = c.tones[0].pc, minor = c.tones.some((t) => t.pc === (root + 3) % 12) && !c.tones.some((t) => t.pc === (root + 4) % 12); const i = AN_C5.indexOf(minor ? (root + 3) % 12 : root); const r = minor ? (R2 + R3) / 2 : (R1 + R2) / 2; return { x: cx + r * Math.cos(ang(i)), y: cy + r * Math.sin(ang(i)) }; };
    const top = [...D.moves.entries()].sort((a, b) => b[1] - a[1]).slice(0, 7);
    const mm = top.length ? top[0][1] : 1;
    top.forEach(([k, n]) => {
      const [a, b] = k.split('→'), p = posOf(a), q = posOf(b);
      if (!p || !q || (Math.abs(p.x - q.x) < 1 && Math.abs(p.y - q.y) < 1)) return;
      const mx2 = (p.x + q.x) / 2, my2 = (p.y + q.y) / 2, k2 = 0.35;
      const c1x = mx2 + (cx - mx2) * k2, c1y = my2 + (cy - my2) * k2;
      g += `<path d="M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${c1x.toFixed(1)} ${c1y.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}" fill="none" stroke="var(--root-dot)" stroke-width="${(1.2 + 2.8 * n / mm).toFixed(1)}" opacity="0.85" marker-end="url(#anArr)"/>`;
    });
    g += `<g pointer-events="none">${labels}</g>`;
    g += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--fg)">${esc(names[key.tonic] + (key.mode === 'minor' ? 'm' : ''))}</text><text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="10" fill="var(--muted)">the key</text>`;
    return g + '</svg>';
  }
  // the key's own chords in fifths order (I IV vii° iii vi ii V): moving clockwise is "down a 5th", the strongest move
  function anMoveCircle() {
    const D = AD, key = D.key, names = D.names, list = anChords();
    const order = key.mode === 'major' ? [[0, 'I'], [5, 'IV'], [11, 'vii°'], [4, 'iii'], [9, 'vi'], [2, 'ii'], [7, 'V']] : [[0, 'i'], [5, 'iv'], [10, '♭VII'], [3, '♭III'], [8, '♭VI'], [2, 'ii°'], [7, 'V']];
    const cx = 160, cy = 160, R = 118;
    const pos = order.map((o, i) => { const a = (i * 360 / 7 - 90) * Math.PI / 180; return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), rel: o[0], rn: o[1] }; });
    const idxOf = (c) => { const rel = ((c.root - key.tonic) % 12 + 12) % 12; return order.findIndex((o) => o[0] === rel); };
    const used = new Map(), mv = new Map(), outside = new Map();
    list.forEach((c, i) => { const k = idxOf(c); const inf = D.info[i]; if (k >= 0 && inf.kind === 'diatonic') used.set(k, (used.get(k) || 0) + (c.end - c.start)); else outside.set(c.name, inf.label); });
    for (let i = 0; i + 1 < list.length; i++) { const a = idxOf(list[i]), b = idxOf(list[i + 1]); if (a >= 0 && b >= 0 && a !== b && D.info[i].kind === 'diatonic' && D.info[i + 1].kind === 'diatonic') mv.set(a + ':' + b, (mv.get(a + ':' + b) || 0) + 1); }
    const mmx = Math.max(1, ...mv.values()), umx = Math.max(0.01, ...used.values());
    let g = `<svg viewBox="0 0 320 320" class="an-mv" role="img" aria-label="How the chords move inside the key">`;
    g += `<defs><marker id="anArr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
    g += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--line)" stroke-dasharray="3 4"/>`;
    [...mv.entries()].forEach(([k, n]) => {
      const [a, b] = k.split(':').map(Number), p = pos[a], q = pos[b];
      const step = (b - a + 7) % 7;
      const col = step === 1 ? 'var(--root-dot)' : step === 6 ? 'var(--accent)' : 'var(--muted)';
      const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const sx = p.x + ux * 22, sy = p.y + uy * 22, ex = q.x - ux * 24, ey = q.y - uy * 24;
      const bend = step === 1 || step === 6 ? 0.18 : 0.08;
      const mx2 = (sx + ex) / 2 - uy * L * bend, my2 = (sy + ey) / 2 + ux * L * bend;
      g += `<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx2.toFixed(1)} ${my2.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(1.2 + 3 * n / mmx).toFixed(1)}" marker-end="url(#anArr2)"/>`;
    });
    pos.forEach((p, i) => {
      const u = used.get(i) || 0;
      const root = (key.tonic + p.rel) % 12;
      const q = /°/.test(p.rn) ? '°' : p.rn === p.rn.toLowerCase() ? 'm' : '';
      const big = u >= umx * 0.3, ink = big ? 'var(--an-fill-ink)' : 'var(--fg)';
      g += `<g data-ancirc="${root}:${q === '°' ? 'dim' : q}" class="an-c5w"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="21" fill="${u ? (big ? 'var(--an-fill)' : 'var(--an-fill2)') : 'var(--panel)'}" stroke="${i === 0 ? 'var(--root-dot)' : 'var(--line)'}" stroke-width="${i === 0 ? 3 : 1}"/>`
        + `<text x="${p.x.toFixed(1)}" y="${(p.y - 2).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="${ink}">${esc(p.rn)}</text><text x="${p.x.toFixed(1)}" y="${(p.y + 10).toFixed(1)}" text-anchor="middle" font-size="9" fill="${u ? ink : 'var(--muted)'}">${esc(names[root] + (q === '°' ? '°' : q))}</text></g>`;
    });
    g += `<text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="10" fill="var(--muted)">clockwise =</text><text x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="10" fill="var(--muted)">down a 5th</text>`;
    return { svg: g + '</svg>', outside: [...outside.entries()] };
  }
  // the twelve notes as a clock: how much each sounds in the song, with the key's scale drawn over them
  function anNoteClock() {
    const D = AD, names = D.names, w = D.weights, key = D.key;
    const mx = Math.max(0.001, ...w);
    const cx = 150, cy = 150;
    const ang = (pc) => ((((pc - key.tonic) % 12 + 12) % 12) * 30 - 90) * Math.PI / 180;
    const sc = keyScale(key.tonic, key.mode);
    let g = `<svg viewBox="0 0 300 300" class="an-clock" role="img" aria-label="The twelve notes: how much each one sounds, with the key's scale outlined">`;
    for (let pc = 0; pc < 12; pc++) {
      const a = ang(pc), len = 22 + 80 * w[pc] / mx;
      const x1 = cx + 30 * Math.cos(a), y1 = cy + 30 * Math.sin(a), x2 = cx + (30 + len) * Math.cos(a), y2 = cy + (30 + len) * Math.sin(a);
      g += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${sc.includes(pc) ? 'var(--accent)' : 'var(--muted)'}" stroke-width="14" stroke-linecap="round" opacity="${(0.35 + 0.65 * w[pc] / mx).toFixed(2)}"/>`;
      const lx = cx + 134 * Math.cos(a), ly = cy + 134 * Math.sin(a) + 4;
      g += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="12" font-weight="${pc === key.tonic ? 800 : sc.includes(pc) ? 600 : 400}" fill="${pc === key.tonic ? 'var(--root-dot)' : 'var(--fg)'}">${esc(names[pc])}</text>`;
    }
    const poly = sc.map((pc) => { const a = ang(pc); return (cx + 118 * Math.cos(a)).toFixed(1) + ',' + (cy + 118 * Math.sin(a)).toFixed(1); }).join(' ');
    g += `<polygon points="${poly}" fill="none" stroke="var(--root-dot)" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    return g + '</svg>';
  }
  // the melody on guitar: a string and fret for every note, keeping the hand in one area
  function anPositions(notes) {
    const cand = (m) => { let mm = m; while (mm < 40) mm += 12; while (mm > 86) mm -= 12; const out = []; for (let s = 0; s < 6; s++) { const f = mm - OPEN[s]; if (f >= 0 && f <= 17) out.push({ s, f }); } return out; };
    const C = notes.map((n) => cand(n.midi));
    // a short dynamic programme: the cheapest path, where moving the hand and high frets cost a little
    const cost = [], back = [];
    C.forEach((list, i) => {
      cost[i] = []; back[i] = [];
      list.forEach((p, k) => {
        const own = (p.f > 12 ? 0.3 : 0) + (p.f === 0 ? -0.2 : 0);
        if (!i) { cost[i][k] = own + Math.abs(p.f - 5) * 0.1; back[i][k] = -1; return; }
        let bv = Infinity, bk = 0;
        C[i - 1].forEach((q, j) => { const hand = Math.abs((p.f || q.f) - (q.f || p.f)); const v = cost[i - 1][j] + hand * 0.4 + (hand > 4 ? 2 : 0) + own; if (v < bv) { bv = v; bk = j; } });
        cost[i][k] = bv; back[i][k] = bk;
      });
    });
    const out = new Array(notes.length).fill(null);
    let i = notes.length - 1;
    if (i < 0 || !C[i].length) return out;
    let k = cost[i].indexOf(Math.min(...cost[i]));
    for (; i >= 0; i--) { out[i] = C[i][k] || null; k = back[i][k]; if (k < 0) k = 0; }
    return out;
  }
  function anTab() {
    const r = AS.res, names = anNames();
    if (!r.melody.length) return '';
    const pos = anPositions(r.melody);
    const lines = [];
    const perBar = (bi) => r.bars[bi] ? (r.bars[bi].b1 - r.bars[bi].b0 + 1) * 4 : r.meter * 4;
    for (let b0 = 0; b0 < r.bars.length; b0 += 4) {
      const group = r.bars.slice(b0, b0 + 4);
      const head = group.map((b, k) => { const ch = AD.bars[b0 + k].chords.filter(({ c }) => !c.none).map(({ c }) => c.name).join(' ') || '-'; return (String(b0 + k + 1) + ' ' + ch).padEnd(perBar(b0 + k) * 2 + 1); }).join('');
      const rows = ['e', 'B', 'G', 'D', 'A', 'E'].map(() => []);
      group.forEach((b, k) => {
        const cols = perBar(b0 + k), first = b.b0 * 4;
        const cells = Array.from({ length: 6 }, () => new Array(cols).fill('-'));
        r.melody.forEach((m, i) => { const st = m.step - first; if (st >= 0 && st < cols && pos[i]) cells[5 - pos[i].s][st] = String(pos[i].f); });
        for (let s = 0; s < 6; s++) rows[s].push(cells[s].map((v) => v.padEnd(2, '-')).join(''));
      });
      lines.push(head);
      rows.forEach((rw, s) => lines.push(['e', 'B', 'G', 'D', 'A', 'E'][s] + '|' + rw.join('|') + '|'));
      lines.push('');
    }
    void names;
    return lines.join('\n');
  }
  function anChartText() {
    const r = AS.res, D = AD;
    const lines = [`${AS.name || 'Song'} · key ${D.names[D.key.tonic]} ${D.key.mode} · ${Math.round(r.bpm)} BPM · ${r.meter}/4`];
    for (let b0 = 0; b0 < D.bars.length; b0 += 4) lines.push('| ' + D.bars.slice(b0, b0 + 4).map((b) => (b.chords.filter(({ c }) => !c.none).map(({ c }) => c.name).join(' ') || '-').padEnd(10)).join(' | ') + ' |');
    return lines.join('\n');
  }
  /* ----- the explanation ----- */
  function anExplain() {
    const r = AS.res, D = AD, n = D.names, key = D.key, list = anChords();
    const kn = n[key.tonic] + ' ' + key.mode;
    const P = [];
    let p1 = `<p><b>${esc(kn)}${key.blues ? ' (a blues)' : ''}</b>, about <b>${Math.round(r.bpm)} beats per minute</b> in <b>${r.meter}/4</b> (${r.meter} beats in each bar), ${D.bars.length} bars, ${anFmt(r.dur)} long. ${D.fit}% of the chords belong to the key`;
    p1 += D.fit >= 90 ? ', so almost everything comes from its seven notes.' : D.fit >= 60 ? '; the others borrow notes from outside it, for colour.' : '; many chords come from outside it, so treat the key as a home base rather than a rule.';
    if (key.blues) p1 += ' All three main chords are dominant 7ths (I7, IV7 and V7): that is the sound of the blues, where the 7th chords do not need to resolve.';
    const cents = Math.round((r.tune || 0) * 100);
    if (Math.abs(cents) >= 12) p1 += ` The recording is tuned about ${Math.abs(cents)} cents ${cents > 0 ? 'sharp' : 'flat'} of standard (A = 440)${Math.abs(cents) > 35 ? ', over a third of a half step: older records, a tape slowed down, or a band tuned to itself' : ''}. To play along, tune ${cents > 0 ? 'up' : 'down'} by that much, or the site’s notes will rub a little.`;
    P.push(p1 + '</p>');
    if (D.loop) {
      const lp = D.loop.sig.map((s) => s || '–').join(' | ');
      const rn = D.loop.sig.map((s) => s.split(' ').map((nm) => { const i = list.findIndex((c) => c.name === nm); return i >= 0 ? D.info[i].label : '?'; }).join(' ')).join(' | ');
      P.push(`<p><b>The loop.</b> Most of the song repeats ${D.loop.p === 1 ? 'one bar' : D.loop.p + ' bars'}: <b>${esc(lp)}</b> (${esc(rn)}), about ${Math.round(D.loop.share * 100)}% of the time. Learn these first and you can play along with most of it.</p>`);
    }
    const fnNames = { T: 'home (they rest)', PD: 'away from home (they move off)', D: 'tension (they pull back home)' };
    const byFn = { T: new Set(), PD: new Set(), D: new Set() };
    list.forEach((c, i) => { const f = D.info[i].fn; if (byFn[f]) byFn[f].add(c.name + ' (' + D.info[i].label + ')'); });
    const fnTxt = Object.keys(byFn).filter((f) => byFn[f].size).map((f) => `<b>${[...byFn[f]].slice(0, 6).map(esc).join(', ')}</b> ${fnNames[f]}`).join('; ');
    if (fnTxt) P.push(`<p><b>Each chord’s job.</b> ${fnTxt}. Songs move between these: home, away, tension, home again.</p>`);
    if (D.ana && D.ana.matches && D.ana.matches.length) P.push(`<p><b>Familiar progressions.</b> ${D.ana.matches.slice(0, 3).map((m) => `It uses the <b>${esc(m.name)}</b>${m.alt ? ' (' + esc(m.alt) + ')' : ''}${m.hint ? ': ' + esc(m.hint) : ''}`).join(' ')}</p>`);
    const notes = (D.ana && D.ana.notes || []).filter((x) => !/^half|^home/.test(x.kind)).slice(0, 5);
    if (notes.length) P.push(`<p><b>Cadences and colour.</b> ${notes.map((x) => esc(x.text)).join(' ')}</p>`);
    const out = list.map((c, i) => ({ c, inf: D.info[i] })).filter((x) => x.inf.kind !== 'diatonic');
    if (out.length) {
      const seen = new Set();
      const t = out.filter((x) => !seen.has(x.c.name) && seen.add(x.c.name)).slice(0, 5).map(({ c, inf }) => inf.kind === 'secondary' ? `<b>${esc(c.name)}</b> is a secondary dominant (${esc(inf.label)}): it acts as the V of the chord a 5th below it and pulls toward it.` : inf.kind === 'tritone' ? `<b>${esc(c.name)}</b> is a tritone substitute (${esc(inf.label)}): it stands in for a V7 and slides down a half step.` : inf.kind === 'neapolitan' ? `<b>${esc(c.name)}</b> is the Neapolitan (♭II), a predominant that leads to V.` : inf.kind === 'modal' ? `<b>${esc(c.name)}</b> (${esc(inf.label)}) is a major IV in a minor key, from the Dorian mode.` : inf.kind === 'borrowed' ? `<b>${esc(c.name)}</b> (${esc(inf.roman)}) is borrowed from ${esc(n[key.tonic])} ${key.mode === 'major' ? 'minor' : 'major'}: a ${key.mode === 'major' ? 'darker, bittersweet' : 'brighter'} colour.` : `<b>${esc(c.name)}</b> (${esc(inf.roman)}) is outside the key: a bold colour. Watch which notes you play over it.`).join(' ');
      P.push(`<p><b>Chords from outside the key.</b> ${t}</p>`);
    }
    if (r.melody.length) {
      const lo = Math.min(...r.melody.map((m) => m.midi)), hi = Math.max(...r.melody.map((m) => m.midi));
      const nm = (m) => n[m % 12] + (Math.floor(m / 12) - 1);
      const share = Math.round(100 * D.chordTones / r.melody.length);
      const ms = D.melScales[0];
      P.push(`<p><b>The melody.</b> ${r.melody.length} notes from ${nm(lo)} to ${nm(hi)} (${hi - lo} half steps, ${hi - lo <= 12 ? 'within an octave: easy to sing' : 'more than an octave: a wide tune'}). ${share}% of its notes are notes of the chord playing under them (shown in colour on the timeline); the rest are passing notes that lead from one chord note to the next.${ms ? ` Its notes fit the <b>${esc(n[ms.root] + ' ' + ms.name.toLowerCase())}</b> scale best (${Math.round(ms.cov * 100)}% of the time).` : ''}</p>`);
    }
    const ps = D.progScales.slice(0, 3);
    if (ps.length) P.push(`<p><b>To play along or improvise.</b> ${ps.map((s, i) => `${i ? '' : 'Start with '}<b>${esc(n[s.root] + ' ' + s.name.toLowerCase())}</b> (it fits ${s.full} of the ${s.n} chord${s.n === 1 ? '' : 's'} with no clashes)`).join('; ')}. Aim for the chord’s own notes on the strong beats, and land on ${esc(n[key.tonic])} at the end of phrases.</p>`);
    P.push(`<p class="an-honest"><b>How sure is this?</b> It is worked out automatically from the sound, so it is a strong first draft, not the final word: busy mixes, distorted guitars, loud drums and singing can hide a chord or a note. Press <b>Play</b> with <b>Both</b> to hear the original with the transcription on top; where they clash, tap the chord to pick another reading, type the right one, or press <b>Recheck</b> to take a closer look.</p>`);
    return P.join('');
  }
  /* ----- the page ----- */
  function renderSong() {
    const box = $('anBody');
    if (!box) return;
    const r = AS.res;
    const head = `<div class="an-drop" id="anDrop"><input type="file" id="anFile" accept="audio/*,video/*,.mp3,.m4a,.wav,.ogg,.flac,.aac,.mp4,.mov,.webm" hidden>`
      + `<button type="button" class="tapbtn strong an-open" data-an="open">${ICON.upload}<span>${r || AS.x ? 'Open another song or video' : 'Open a song or video'}</span></button>`
      + `<button type="button" class="tapbtn" data-an="demo">Try a demo song</button>`
      + `<p class="hint">MP3, M4A, WAV, OGG, FLAC, or a video (MP4, MOV, WebM). Or drop a file here. It is read on your device: nothing is uploaded.</p></div>`;
    let body = '';
    if (AS.busy) {
      body = `<div class="an-busy"><p id="anStage" class="an-stage" role="status">${esc(AS.stage)}…</p><div class="an-progress" role="progressbar" aria-label="Analysis progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(AS.prog * 100)}"><i id="anProg" style="width:${Math.round(AS.prog * 100)}%"></i></div><p class="hint">${esc(AS.name || '')}${AS.x ? ' · ' + anFmt(AS.x.length / AS.sr) : ''}. A long song takes a little while on a phone.</p><button type="button" class="tapbtn" data-an="cancel">Cancel</button></div>`;
    } else if (AS.err) body = `<p class="an-err" role="alert">${esc(AS.err)}</p>`;
    if (!r || AS.busy) { box.innerHTML = head + body + (AS.busy ? '' : anIntro()); anBindDrop(); return; }
    const D = AD || (anDerive(), AD);
    const n = D.names, key = D.key;
    const cents = Math.round((r.tune || 0) * 100);
    const media = AS.url ? (AS.kind === 'video' ? `<video id="anMedia" class="an-video" src="${AS.url}" playsinline preload="auto"></video>` : `<audio id="anMedia" src="${AS.url}" preload="auto"></audio>`) : '';
    const summary = `<div class="an-sum">`
      + `<div class="an-card"><small>Song</small><b title="${esc(AS.name)}">${esc(AS.name || 'Your song')}</b><span>${anFmt(r.dur)}</span></div>`
      + `<div class="an-card"><small>Key</small><b>${esc(n[key.tonic] + ' ' + key.mode)}</b><button type="button" class="an-link" data-an="keyopen">Explore this key</button></div>`
      + `<div class="an-card"><small>Tempo</small><b>${Math.round(r.bpm)} BPM</b><span class="an-mini"><button type="button" class="tapbtn" data-an="tempo.5" title="Half as fast (if every chord seems to last twice as long as it should)">½×</button><button type="button" class="tapbtn" data-an="tempo2" title="Twice as fast">2×</button></span></div>`
      + `<div class="an-card"><small>Time</small><b>${r.meter}/4</b><span class="an-mini"><button type="button" class="tapbtn" data-an="meter">${r.meter === 3 ? 'Make it 4/4' : 'Make it 3/4'}</button></span></div>`
      + `<div class="an-card"><small>Bar 1 starts</small><b>beat ${r.down + 1}</b><span class="an-mini"><button type="button" class="tapbtn" data-an="down-" aria-label="Bar lines one beat earlier">${ICON.earlier}</button><button type="button" class="tapbtn" data-an="down+" aria-label="Bar lines one beat later">${ICON.later}</button></span></div>`
      + `<div class="an-card"><small>Tuning</small><b>${Math.abs(cents) < 6 ? 'Standard' : (cents > 0 ? '+' : '−') + Math.abs(cents) + ' cents'}</b><span>${Math.abs(cents) < 6 ? 'A = 440' : 'from A = 440'}</span></div>`
      + `</div>`;
    const player = `<div class="an-player">${media}`
      + `<div class="an-prow"><button type="button" class="tapbtn strong" id="anPlayBtn" data-an="play" aria-pressed="false">${ICON.playf}<span>Play</span></button><button type="button" class="tapbtn" data-an="stop" aria-label="Back to the start">${ICON.stopf}</button><span class="an-time" id="anTime">${anFmt(AP.pos)} / ${anFmt(r.dur)}</span><span class="an-nowc" aria-live="off">Now: <b id="anNowChord">–</b></span></div>`
      + `<div class="an-prow"><span class="an-lbl">Hear</span><div class="seg" role="group" aria-label="What to hear">${[['orig', 'Original'], ['both', 'Both'], ['trans', 'Transcription']].map(([v, l]) => `<button type="button" data-anmode="${v}" aria-pressed="${AS.mode === v}"${v !== 'trans' && !AS.url ? ' disabled title="Open the file again to hear the original"' : ''}>${l}</button>`).join('')}</div>`
      + `<span class="an-lbl">Speed</span><div class="seg" role="group" aria-label="Speed">${[1, 0.75, 0.5].map((v) => `<button type="button" data-anrate="${v}" aria-pressed="${AS.rate === v}">${v * 100}%</button>`).join('')}</div></div>`
      + `<div class="an-prow an-vols"><label class="an-vol"><span>Original</span><input type="range" id="anVolO" min="0" max="1" step="0.05" value="${AS.volO}"${AS.url ? '' : ' disabled'}></label><label class="an-vol"><span>Transcription</span><input type="range" id="anVolT" min="0" max="1.5" step="0.05" value="${AS.volT}"></label></div>`
      + `<div class="an-tlscroll" id="anTlScroll">${anTimeline()}</div>`
      + `<p class="hint an-legend"><i style="background:var(--an-t)"></i> home chords <i style="background:var(--an-pd)"></i> away <i style="background:var(--an-d)"></i> tension · melody: <i style="background:var(--accent)"></i> chord notes <i style="background:var(--muted)"></i> passing notes. Tap the timeline to play from there.</p>`
      + `</div>`;
    const tools = `<div class="an-tools"><button type="button" class="tapbtn key" data-an="deep"${AS.x ? '' : ' disabled title="Open the file again first"'}>Recheck (take a closer look)</button>`
      + `<button type="button" class="tapbtn" data-an="type">Type the chords myself</button>`
      + (AS.prev ? `<button type="button" class="tapbtn" data-an="undo">Back to the reading before</button>` : '')
      + (AS.first && anChords().some((c) => c.locked) ? `<button type="button" class="tapbtn" data-an="reset">Undo all my changes</button>` : '')
      + `</div>`
      + (AS.typing ? `<div class="an-type"><label class="field"><span>Chords, bar by bar (separate bars with | or new lines; two chords in a bar: “Am F”)</span><textarea id="anTypeIn" rows="3" placeholder="Am | F | C | G">${esc(D.loop ? D.loop.sig.join(' | ') : '')}</textarea></label><div class="row"><label class="field"><span>Starting at bar</span><input type="number" id="anTypeFrom" min="1" max="${D.bars.length}" value="1"></label><label class="an-ck"><input type="checkbox" id="anTypeRep" checked> Repeat to the end</label><button type="button" class="tapbtn strong" data-an="typeok">Use these chords</button><button type="button" class="tapbtn" data-an="typeno">Cancel</button></div></div>` : '');
    const note = AS.note ? `<p class="an-note" role="status">${esc(AS.note)}</p>` : '';
    const views = [['chords', 'Chords'], ['melody', 'Melody and tab'], ['scales', 'Scales'], ['theory', 'Theory circles'], ['explain', 'Explanation']];
    const nav = `<div class="seg an-views" role="tablist" aria-label="What to show">${views.map(([v, l]) => `<button type="button" role="tab" data-anview="${v}" aria-selected="${AS.view === v}">${l}</button>`).join('')}</div>`;
    const exp = `<div class="an-export"><button type="button" class="tapbtn" data-an="toprog">Send the chords to Progression</button><button type="button" class="tapbtn" data-an="tostudio"${r.melody.length ? '' : ' disabled'}>Open the melody in the Studio</button><button type="button" class="tapbtn" data-an="copychart">${ICON.copy}<span>Copy chord chart</span></button><button type="button" class="tapbtn" data-an="copytab"${r.melody.length ? '' : ' disabled'}>${ICON.copy}<span>Copy melody tab</span></button><button type="button" class="tapbtn" data-an="clear">Clear</button></div>`;
    box.innerHTML = head + body + note + summary + player + tools + nav + `<div class="an-view" id="anView">${anViewHtml()}</div>` + exp;
    anBindDrop();
    anApplyMix();
    const m = anMedia();
    if (m) m.addEventListener('ended', () => { if (AP.on) { anPause(); AP.pos = 0; anPaintNow(); } });
    anLastNow = -2;
    anPaintPlay(); anPaintNow();
  }
  function anIntro() {
    return `<div class="an-intro"><p><b>What you get:</b> the key, the tempo and the bars; every chord (with 7ths, sus and slash chords) and its shape; the melody, written out and as guitar tab; the scales that fit; the circle of fifths and the moves between the chords; and an explanation of how it all works.</p><p><b>Check it by ear:</b> play the original and the transcription together. Wrong chord? Tap it to pick another or type the right one, or press <b>Recheck</b> for a closer look.</p><p class="hint">Works best on recordings where the chords are clear (guitar or piano with a voice or a lead instrument). Use songs you have the right to use; nothing leaves your device.</p></div>`;
  }
  function anViewHtml() {
    const r = AS.res, D = AD, n = D.names, list = anChords();
    if (AS.view === 'chords') {
      const bars = D.bars.map((b) => {
        const tot = Math.max(0.01, b.end - b.start);
        const cells = b.chords.map(({ c, ci }) => {
          if (c.none) return `<span class="an-bc none" style="flex:${Math.max(0.1, (Math.min(c.end, b.end) - Math.max(c.start, b.start)) / tot)}">–</span>`;
          const li = list.indexOf(c), inf = D.info[li] || {};
          const cont = c.start < b.start - 0.05;
          return `<button type="button" class="an-bc k-${inf.kind || 'x'}${cont ? ' cont' : ''}${c.locked ? ' locked' : ''}${AS.changed.includes(ci) ? ' changed' : ''}${AS.sel === ci ? ' sel' : ''}" data-anchord="${ci}" data-ansel="${ci}" style="flex:${Math.max(0.15, (Math.min(c.end, b.end) - Math.max(c.start, b.start)) / tot).toFixed(2)}" aria-label="Bar ${b.i + 1}: ${esc(c.name)}, ${esc(inf.label || '')}${c.locked ? ', set by you' : ''}. Tap to change it."><b>${esc(c.name)}</b><small>${esc(inf.label || '')}</small></button>`;
        }).join('');
        return `<div class="an-bar${b.pickup ? ' pickup' : ''}"><small class="an-bn">${b.pickup ? 'pickup' : b.i + 1}</small><div class="an-bcs">${cells || '<span class="an-bc none">–</span>'}</div></div>`;
      }).join('');
      const uniq = [];
      list.forEach((c) => { if (!uniq.includes(c.name)) uniq.push(c.name); });
      const shapes = uniq.slice(0, 24).map((nm) => { const ch = anCh(nm), sh = anShape(nm); return `<button type="button" class="an-shape" data-anhear="${esc(nm)}" aria-label="Hear ${esc(nm)}">${sh && ch ? shapeSvg(sh, ch.tones, nm) : ''}<b>${esc(nm)}</b>${sh ? `<small>${esc(tabText(sh))}</small>` : ''}</button>`; }).join('');
      return `<p class="hint">Tap a chord to hear it, see other readings, or change it. Colours: <i class="an-k k-diatonic"></i> in the key <i class="an-k k-borrowed"></i> borrowed <i class="an-k k-secondary"></i> secondary dominant <i class="an-k k-chromatic"></i> outside the key. A dot marks chords you set; a ring marks what a recheck changed.</p>`
        + `<div class="an-chart">${bars}</div>${anEditorHtml()}<h3 class="an-h3">Chord shapes</h3><div class="an-shapes">${shapes}</div>`;
    }
    if (AS.view === 'melody') {
      if (!r.melody.length) return '<p>No clear melody was found (this happens when nothing stands out above the chords). The chords are still there.</p>';
      const tab = anTab();
      const nm = (m) => n[m % 12] + (Math.floor(m / 12) - 1);
      const first = r.melody.slice(0, 24).map((m) => nm(m.midi)).join(' ');
      return `<p class="hint">The strongest pitch moment by moment: usually the voice or the lead instrument. ${r.melody.length} notes. Play it with <b>Transcription</b> to hear it on its own. Melody transcription is harder than chords, so trust your ear over the page where they differ.</p>`
        + `<p class="an-notes"><b>First notes:</b> ${esc(first)}${r.melody.length > 24 ? ' …' : ''}</p>`
        + `<h3 class="an-h3">Melody as guitar tab</h3><p class="hint">Bar numbers and chords on top; each dash is a 16th note. Frets are chosen to keep your hand in one place.</p><pre class="an-tab">${esc(tab)}</pre>`;
    }
    if (AS.view === 'scales') {
      const key = D.key;
      const entryId = (name) => { const e = mapEntry(name); return e ? e.id : ''; };
      const ps = D.progScales.slice(0, 5).map((s) => `<li><b>${esc(n[s.root] + ' ' + s.name)}</b> fits ${s.full} of ${s.n} chord${s.n === 1 ? '' : 's'} with no clashes ${entryId(s.name) ? `<button type="button" class="an-link" data-ana-scale="${entryId(s.name)}:${s.root}">Show on the fretboard</button>` : ''}</li>`).join('');
      const ms = D.melScales.slice(0, 4).map((s) => `<li><b>${esc(n[s.root] + ' ' + s.name)}</b>: ${Math.round(s.cov * 100)}% of the melody${s.missing.length ? `, not using ${esc(s.missing.map((p) => n[p]).join(', '))}` : ''}${s.extra.length ? `; the melody also has ${esc(s.extra.map((p) => n[p]).join(', '))}` : ''} <button type="button" class="an-link" data-ana-scale="${s.id}:${s.root}">Show on the fretboard</button></li>`).join('');
      const out = list.map((c, i) => ({ c, inf: D.info[i] })).filter((x) => x.inf.kind !== 'diatonic');
      const seen = new Set();
      const per = out.filter((x) => !seen.has(x.c.name) && seen.add(x.c.name)).slice(0, 6).map(({ c }) => {
        let sc = []; try { sc = chordScales({ root: c.root, pcs: c.pcs }, key, { names: n }) || []; } catch (e) { sc = []; }
        const top = Array.isArray(sc) ? sc.slice(0, 2) : [];
        return top.length ? `<li><b>${esc(c.name)}</b>: ${top.map((x) => `<b>${esc(n[x.root] + ' ' + x.name)}</b>`).join(' or ')}. ${esc(top[0].why || '')}</li>` : '';
      }).join('');
      return `<h3 class="an-h3">For the whole song (key of ${esc(n[key.tonic] + ' ' + key.mode)})</h3><ul class="an-list">${ps}</ul>`
        + (ms ? `<h3 class="an-h3">What the melody itself uses</h3><ul class="an-list">${ms}</ul>` : '')
        + (per ? `<h3 class="an-h3">Over the chords from outside the key</h3><ul class="an-list">${per}</ul>` : '')
        + `<p class="hint">Over any chord, its own notes are the safest; the scale fills the gaps between them.</p>`;
    }
    if (AS.view === 'theory') {
      const mc = anMoveCircle();
      const top = [...D.moves.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${esc(k.replace('→', ' → '))} (${v}×)`).join(', ');
      return `<div class="an-circles"><figure><div class="an-svg">${anCircle5()}</div><figcaption><b>Circle of fifths.</b> Keys next to each other share all but one note. The song’s key and its neighbours are shaded; its chords are filled (solid for the main ones); arrows show its most common moves${top ? ': ' + top : ''}. Tap a chord to hear it.</figcaption></figure>`
        + `<figure><div class="an-svg">${mc.svg}</div><figcaption><b>How the chords move in the key.</b> The key’s seven chords in fifths order. An orange arrow clockwise is a move down a 5th (like V → I or ii → V), the strongest move in tonal music; a blue one goes the other way; grey ones skip across.${mc.outside.length ? ' From outside the key: ' + mc.outside.map(([nm, lb]) => esc(nm + ' (' + lb + ')')).join(', ') + '.' : ''}</figcaption></figure>`
        + `<figure><div class="an-svg">${anNoteClock()}</div><figcaption><b>The twelve notes.</b> How much each note sounds in the song (melody and chords), starting from the key note at the top. The dashed shape is the ${esc(n[D.key.tonic] + ' ' + D.key.mode)} scale: notes outside it are the song’s colour notes.</figcaption></figure></div>`
        + `<div class="row"><button type="button" class="tapbtn key" data-an="keyopen">Open ${esc(n[D.key.tonic] + ' ' + D.key.mode)} in Keys and chords</button></div>`;
    }
    return `<div class="an-explain">${anExplain()}</div><p class="hint">Theory sources: Open Music Theory (harmonic functions, cadences, modal mixture, applied chords); key finding after Krumhansl and Kessler’s key profiles; chord and beat finding with standard music-information-retrieval methods.</p>`;
  }
  function anEditorHtml() {
    const r = AS.res, ci = AS.sel, c = r.chords[ci];
    if (!c || c.none) return '';
    const D = AD, li = anChords().indexOf(c), inf = D.info[li] || {};
    const sh = anShape(c.name), ch = anCh(c.name);
    const fnTxt = { T: 'home', PD: 'away from home', D: 'tension' }[inf.fn] || '';
    const kindTxt = { diatonic: 'in the key', borrowed: 'borrowed from the parallel key', secondary: 'a secondary dominant', chromatic: 'outside the key' }[inf.kind] || '';
    // other readings: what else the sound could be, then the plainer and richer forms of this chord
    const alts = [];
    (c.others || []).forEach((x) => { if (!alts.includes(x) && x !== c.name) alts.push(x); });
    const nm0 = D.names[c.root];
    ['', 'm', '7', 'maj7', 'm7', 'sus4', 'sus2'].forEach((q) => { const x = nm0 + q; if (x !== c.name && !alts.includes(x) && alts.length < 8) alts.push(x); });
    const first = AS.first ? AS.first.chords.find((x) => !x.none && (c.start + c.end) / 2 >= x.start && (c.start + c.end) / 2 < x.end) : null;
    return `<div class="an-edit" role="region" aria-label="Change ${esc(c.name)}">`
      + `<div class="an-edtop"><b class="an-edname">${esc(c.name)}</b><span>${esc(inf.label || '')}${fnTxt ? ' · ' + fnTxt : ''}${kindTxt ? ' · ' + kindTxt : ''} · ${anFmt(c.start)}–${anFmt(c.end)} · ${c.beats} beat${c.beats === 1 ? '' : 's'}${c.locked ? ' · set by you' : c.conf ? ' · ' + (c.conf > 0.6 ? 'clear' : c.conf > 0.3 ? 'fairly sure' : 'unsure') : ''}</span><button type="button" class="ib" data-an="edclose" aria-label="Close">${ICON.x}</button></div>`
      + `<div class="an-edrow"><button type="button" class="an-shape" data-anhear="${esc(c.name)}" aria-label="Hear ${esc(c.name)}">${sh && ch ? shapeSvg(sh, ch.tones, c.name) : ''}<small>${sh ? esc(tabText(sh)) : ''}</small></button>`
      + `<div class="an-edside"><p class="an-lbl">Other readings (tap to hear and use)</p><div class="an-alts">${alts.map((x) => `<button type="button" class="tapbtn" data-anpick="${esc(x)}">${esc(x)}</button>`).join('')}</div>`
      + `<div class="row"><label class="field"><span>Or type the chord</span><input type="text" id="anChordIn" value="${esc(c.name)}" autocomplete="off" spellcheck="false" placeholder="Am7, F♯m, C/E…"></label><button type="button" class="tapbtn strong" data-an="setchord">Use it</button></div>`
      + `<label class="an-ck"><input type="checkbox" id="anAll"${AS.all ? ' checked' : ''}> Change every ${esc(c.name)} in the song</label>`
      + `<div class="row"><button type="button" class="tapbtn" data-an="playhere">${ICON.playf}<span>Play from here</span></button>${c.locked && first ? `<button type="button" class="tapbtn" data-anpick="${esc(first.name)}">Back to ${esc(first.name)} (the first reading)</button>` : ''}</div></div></div></div>`;
  }
  function anBindDrop() {
    const d = $('anDrop');
    if (!d || d.dataset.bound) return;
    d.dataset.bound = '1';
    d.addEventListener('dragover', (e) => { e.preventDefault(); d.classList.add('over'); });
    d.addEventListener('dragleave', () => d.classList.remove('over'));
    d.addEventListener('drop', (e) => { e.preventDefault(); d.classList.remove('over'); const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) anOpen(f); });
    const fi = $('anFile');
    if (fi) fi.addEventListener('change', () => { const f = fi.files && fi.files[0]; if (f) anOpen(f); fi.value = ''; });
  }
  /* ----- sending it on ----- */
  function anToProg() {
    const list = anChords();
    if (!list.length) return;
    stopProg();
    const slots = [];
    list.forEach((c) => {
      const ch = anCh(c.name);
      if (!ch) return;
      let left = c.beats;
      while (left > 0 && slots.length < PROG_MAX) {
        const b = Math.min(8, left); left -= b;
        const sh = anShape(c.name);
        const slot = { name: ch.name, roman: '', tones: ch.tones.map((t) => ({ name: t.name, pc: t.pc, label: t.label, semis: t.semis || 0 })), frets: sh ? sh.frets.slice() : null, beats: b };
        if (Number.isInteger(ch.bass) && ch.bass !== ch.tones[0].pc) slot.bass = ch.bass;
        slots.push(slot);
      }
    });
    P.slots = slots;
    P.bpm = Math.max(40, Math.min(220, Math.round(AS.res.bpm)));
    saveProg(); renderProg();
    const cut = list.reduce((a, c) => a + Math.ceil(c.beats / 8), 0) > PROG_MAX;
    say(`Sent ${slots.length} chords at ${P.bpm} BPM to the Progression${cut ? ' (the first ' + PROG_MAX + ': the Progression holds no more)' : ''}.`);
    setTab('progression');
  }
  function anToStudio() {
    const r = AS.res;
    anToProg();
    // the melody, on the Studio's 16th-note grid, counted from the first beat the Progression starts on
    const first = anChords()[0];
    const s0 = first ? first.b0 * 4 : 0;
    const notes = r.melody.map((m) => ({ step: m.step - s0, len: Math.max(1, Math.min(16, m.len)), midi: Math.max(40, Math.min(88, m.midi)), v: 0.9 })).filter((m) => m.step >= 0);
    try {
      IM.key = AD.key.tonic;
      IM.scale = AD.key.mode === 'minor' ? 'Natural minor (Aeolian)' : 'Major (Ionian)';
      imApply({ notes, grid: 4, backing: 'mine', key: AD.key.tonic, scale: IM.scale, name: (AS.name || 'Song').replace(/\.[a-z0-9]+$/i, '').slice(0, 40) });
    } catch (e) {}
    say(`Opened ${notes.length} melody notes in the Studio, over the song’s chords.`);
    setTab('improv');
  }
  function anClick(t) {
    if (!t.closest) return false;
    if (!t.closest('#anPanel')) return false;
    const a = t.closest('[data-an]');
    if (a) {
      const v = a.getAttribute('data-an');
      if (v === 'open') { const f = $('anFile'); if (f) f.click(); return true; }
      if (v === 'demo') { anDemo(); return true; }
      if (v === 'cancel') { anRunId++; AS.busy = false; AS.err = AS.res ? '' : 'Stopped.'; if (!AS.res && AS.prev) AS.res = AS.prev; renderSong(); return true; }
      if (v === 'play') { if (AP.on) anPause(); else anPlay(); return true; }
      if (v === 'stop') { anStop(); return true; }
      if (v === 'deep' || v === 'tempo2' || v === 'tempo.5' || v === 'meter' || v === 'down+' || v === 'down-') { anPause(); anRecheck(v); return true; }
      if (v === 'type') { AS.typing = !AS.typing; renderSong(); const ta = $('anTypeIn'); if (ta) ta.focus(); return true; }
      if (v === 'typeno') { AS.typing = false; renderSong(); return true; }
      if (v === 'typeok') {
        const ta = $('anTypeIn'), fr = $('anTypeFrom'), rp = $('anTypeRep');
        if (anTypeChords(ta ? ta.value : '', Math.max(0, Math.min(AS.res.bars.length - 1, (fr ? +fr.value : 1) - 1)), rp ? rp.checked : true)) { AS.typing = false; AS.note = 'Your chords are in. Press Play with Both to check them against the song.'; renderSong(); }
        return true;
      }
      if (v === 'undo') { if (AS.prev) { AS.res = AS.prev; AS.prev = null; AS.changed = []; AS.note = 'Back to the reading before.'; anDerive(); anSave(); anEventsDirty(); renderSong(); } return true; }
      if (v === 'reset') { if (AS.first) { AS.res = JSON.parse(JSON.stringify(AS.first)); AS.prev = null; AS.changed = []; AS.sel = -1; AS.tempoSet = AS.meterSet = false; AS.note = 'Back to the first reading.'; anDerive(); anSave(); anEventsDirty(); renderSong(); } return true; }
      if (v === 'keyopen') { setHome(AD.key.tonic, AD.key.mode); setTab('keys'); return true; }
      if (v === 'edclose') { AS.sel = -1; renderSong(); return true; }
      if (v === 'setchord') { const inp = $('anChordIn'), all = $('anAll'); AS.all = !!(all && all.checked); const s0 = AS.res.chords[AS.sel]; const st = s0 ? s0.start : 0; if (inp && anSetChord(AS.sel, inp.value, AS.all)) { const c = AS.res.chords.find((x) => !x.none && st >= x.start - 0.01 && st < x.end); AS.sel = c ? AS.res.chords.indexOf(c) : -1; renderSong(); say('Changed to ' + (c ? c.name : inp.value) + '.'); } return true; }
      if (v === 'playhere') { const c = AS.res.chords[AS.sel]; if (c) anPlay(c.start); return true; }
      if (v === 'toprog') { anPause(); anToProg(); return true; }
      if (v === 'tostudio') { anPause(); anToStudio(); return true; }
      if (v === 'copychart') { copyText(anChartText(), 'Chord chart copied'); return true; }
      if (v === 'copytab') { copyText(anTab(), 'Melody tab copied'); return true; }
      if (v === 'clear') { anStop(); AS.res = null; AS.first = null; AS.prev = null; AS.x = null; AS.note = ''; AS.err = ''; if (AS.url) { try { URL.revokeObjectURL(AS.url); } catch (e) {} } AS.url = null; anSave(); renderSong(); return true; }
      return true;
    }
    const md = t.closest('[data-anmode]');
    if (md && !md.disabled) { AS.mode = md.getAttribute('data-anmode'); anApplyMix(); qsa(document, '[data-anmode]').forEach((b) => b.setAttribute('aria-pressed', String(b === md))); return true; }
    const rt = t.closest('[data-anrate]');
    if (rt) { const was = AP.on, pos = anSongNow(); if (was) anPause(); AS.rate = +rt.getAttribute('data-anrate'); qsa(document, '[data-anrate]').forEach((b) => b.setAttribute('aria-pressed', String(b === rt))); if (was) anPlay(pos); else anApplyMix(); return true; }
    const vw = t.closest('[data-anview]');
    if (vw) { AS.view = vw.getAttribute('data-anview'); qsa(document, '[data-anview]').forEach((b) => b.setAttribute('aria-selected', String(b === vw))); const v2 = $('anView'); if (v2) v2.innerHTML = anViewHtml(); anLastNow = -2; anPaintNow(); return true; }
    const sel = t.closest('[data-ansel]');
    if (sel) { const ci = +sel.getAttribute('data-ansel'); AS.sel = AS.sel === ci ? -1 : ci; const c = AS.res.chords[ci]; if (c && !c.none && AS.sel >= 0) anHearChord(c.name); const v2 = $('anView'); if (v2) v2.innerHTML = anViewHtml(); anLastNow = -2; anPaintNow(); const ed = document.querySelector('.an-edit'); if (ed && ed.scrollIntoView && AS.sel >= 0) ed.scrollIntoView({ block: 'nearest', behavior: calmMotion() ? 'auto' : 'smooth' }); return true; }
    const pk = t.closest('[data-anpick]');
    if (pk) { const nm = pk.getAttribute('data-anpick'); const all = $('anAll'); AS.all = !!(all && all.checked); anHearChord(nm); const s0 = AS.res.chords[AS.sel]; const st = s0 ? s0.start : 0; if (anSetChord(AS.sel, nm, AS.all)) { const c = AS.res.chords.find((x) => !x.none && st >= x.start - 0.01 && st < x.end); AS.sel = c ? AS.res.chords.indexOf(c) : -1; renderSong(); say('Changed to ' + nm + '.'); } return true; }
    const hr = t.closest('[data-anhear]');
    if (hr) { anHearChord(hr.getAttribute('data-anhear')); return true; }
    const cc = t.closest('[data-ancirc]');
    if (cc) { const [root, q] = cc.getAttribute('data-ancirc').split(':'); const nm = AD.names[+root] + (q === 'dim' ? '°' : q); anHearChord(nm); return true; }
    const tl = t.closest('#anTl');
    if (tl) return true;   // handled by the pointer (seek)
    return false;
  }
  // tapping the timeline plays from there
  document.addEventListener('pointerdown', (e) => {
    const tl = e.target && e.target.closest && e.target.closest('#anTl');
    if (!tl || !AS.res) return;
    const rc = tl.getBoundingClientRect();
    const x = (e.clientX - rc.left) * (anTlW() / rc.width);
    const t = (x - 40) / (anTlW() - 50) * AS.res.dur;
    anSeek(t);
    if (!AP.on) anPlay(Math.max(0, t));
  });
  document.addEventListener('input', (e) => {
    const id = e.target && e.target.id;
    if (id === 'anVolO') { AS.volO = +e.target.value; anApplyMix(); }
    else if (id === 'anVolT') { AS.volT = +e.target.value; anApplyMix(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.target && e.target.id === 'anChordIn' && e.key === 'Enter') { e.preventDefault(); const b = document.querySelector('[data-an="setchord"]'); if (b) b.click(); }
  });
  anLoadSaved();
  renderSong();
  function imApply(cfg) {
    imStop();
    const rest = Object.assign({}, cfg);
    delete rest.notes; delete rest.tracks;
    Object.assign(IM, { limit: null, chromatic: false, snap: true, reps: 1 }, rest);
    // a saved song brings all its tracks; a lesson or an example goes into the melody track
    if (Array.isArray(cfg.tracks) && cfg.tracks.length) { IM.tracks = imTracksFrom(cfg.tracks); IM.cur = 0; }
    else { imMelodyTrack(); IM.notes = (cfg.notes || []).map((n) => Object.assign({}, n)); }
    if (cfg.grid === 4) IM.grid = 4; else IM.grid = 2;
    IM.sel = -1;
    IM.selIds = new Set();
    IM.cursor = 0;
    IM.undo = [];
    imSave();
    renderImprov();
  }
  function renderImLearn() {
    const g = $('imGuide');
    if (g) {
      g.innerHTML = IM_LESSONS.map((l, i) => `<details class="imles lsn"${i === 0 ? ' open' : ''}><summary>${esc(l.t)}</summary><div class="imlesb">${l.b}${ldDemoHtml('i' + i)}<p class="imtask"><b>Your turn:</b> ${esc(l.task)}</p><button type="button" class="tapbtn strong" data-imlesson="${i}">Try it in the Studio</button></div></details>`).join('');
    }
    const ex = $('imExamples');
    if (ex) {
      ex.innerHTML = IM_EXAMPLES.map((e) => `<details class="imex lsn"><summary><b>${esc(e.t)}</b><small>${esc(e.sub)}</small></summary><div class="imexb">${ldDemoHtml('x' + e.id)}<div class="lsbtns"><button type="button" class="tapbtn key" data-imex="${e.id}">Open in the Studio to change it</button></div></div></details>`).join('');
    }
  }
  function imClick(t, e) {
    if (t.closest('#imRoll')) return true;   // the roll is edited with the pointer (pointerdown/move/up)
    if (t.closest('#mapNeck') && !t.closest('[data-mapdot]')) return true;
    const zm = t.closest('[data-imzoom]');
    if (zm) { IM.zoom = Math.max(0.5, Math.min(2.5, (IM.zoom || 1) * (zm.getAttribute('data-imzoom') === 'in' ? 1.25 : 0.8))); renderImRoll(); return true; }
    if (imTrackClick(t)) return true;
    const tool = t.closest('[data-imtool]');
    if (tool) { IM.tool = tool.getAttribute('data-imtool'); renderImprov(); return true; }
    const sg = t.closest('[data-seg^="im"]');
    if (sg) {
      const k = sg.getAttribute('data-seg'), v = sg.getAttribute('data-v');
      if (k === 'imgrid' && +v !== IM.grid) { const f = +v / IM.grid; IM.notes = IM.notes.map((n) => Object.assign({}, n, { step: Math.round(n.step * f), len: Math.max(1, Math.round(n.len * f)) })); IM.cursor = Math.round((IM.cursor || 0) * f); IM.grid = +v; }
      if (k === 'imstyle') IM.style = v;
      if (k === 'imlen') IM.len = +v;
      imSave(); renderImprov();
      return true;
    }
    if (t.closest('#imPlay')) { imPlay(); return true; }
    if (t.closest('#imRec')) { irStart(); return true; }
    const fm = t.closest('[data-imform]');
    if (fm) {
      const b = imBars()[+fm.getAttribute('data-imform')];
      if (b) { if (!IMP.on) { try { auditionSlot(b); } catch (err) {} } IM.cursor = b.start; renderImRoll(); }
      return true;
    }
    if (mapClick(t)) return true;
    if (t.closest('#imMine')) { imUseMine(); return true; }
    if (t.closest('#imUndo')) { if (IM.undo.length) { IM.redo = IM.redo || []; IM.redo.push(JSON.stringify(IM.notes)); IM.notes = JSON.parse(IM.undo.pop()); imSave(); renderImprov(); } return true; }
    if (t.closest('#imClear')) { if (IM.notes.length) { imPush(); IM.notes = []; imSave(); renderImprov(); } return true; }
    if (t.closest('#imSuggest')) {
      const kind = imTrack().kind;
      if (kind !== 'melody') { const n = imSuggestPart(kind); imSave(); renderImprov(); imRetime(); say(n ? (kind === 'bass' ? 'Added a bass line (root, then the fifth) to ' : 'Added chords to ') + n + (n === 1 ? ' empty bar' : ' empty bars') + '. Change any note you like.' : 'Every bar of this track already has notes. Clear some first.'); return true; }
      const n = imSuggest(); imSave(); renderImprov(); imRetime(); say(n ? 'Added a question and an answer to ' + n * 2 + ' empty bars. Change any note you like.' : 'No empty pair of bars left. Clear some bars first.'); return true;
    }
    if (t.closest('#imCopy')) {
      const txt = imTab();
      try { navigator.clipboard.writeText(txt).then(() => flash('Tab copied'), () => flash('Select the tab and copy it')); } catch (err) { flash('Select the tab and copy it'); }
      return true;
    }
    if (t.closest('#imSaveBtn')) {
      if (!IM.tracks.some((tr) => tr.notes.length)) { say('Put some notes in first.'); return true; }
      let list = [];
      try { list = JSON.parse(localStorage.getItem('fretboard-solos') || '[]'); } catch (err) {}
      const name = (IM.name || '').trim() || 'My melody ' + (list.length + 1);
      list = list.filter((s) => s.name !== name);
      list.push({ name, key: IM.key, scale: IM.scale, backing: IM.backing, seventh: IM.seventh, style: IM.style, grid: IM.grid, bpm: IM.bpm, reps: IM.reps, chromatic: IM.chromatic, notes: IM.notes, tracks: imTracksOut() });
      try { localStorage.setItem('fretboard-solos', JSON.stringify(list.slice(-30))); } catch (err) {} try { progDirty(); } catch (err) {}
      IM.name = name; renderImSaved(); flash('Saved “' + name + '”');
      return true;
    }
    const ld = t.closest('[data-imload]');
    if (ld) { let list = []; try { list = JSON.parse(localStorage.getItem('fretboard-solos') || '[]'); } catch (err) {} const s = list[+ld.getAttribute('data-imload')]; if (s) imApply(Object.assign({}, s)); return true; }
    const dl = t.closest('[data-imdel]');
    if (dl) { let list = []; try { list = JSON.parse(localStorage.getItem('fretboard-solos') || '[]'); } catch (err) {} list.splice(+dl.getAttribute('data-imdel'), 1); try { localStorage.setItem('fretboard-solos', JSON.stringify(list)); } catch (err) {} renderImSaved(); return true; }
    const ls = t.closest('[data-imlesson]');
    if (ls) {
      const v = ls.getAttribute('data-imlesson');
      if (v === 'close') { IM.lesson = null; IM.limit = null; renderImprov(); return true; }
      if (v === 'all') { IM.limit = null; renderImprov(); return true; }
      const l = IM_LESSONS[+v];
      ldStop();
      imApply(Object.assign(l.setup(), { bpm: 88, grid: 2 }));
      IM.lesson = l;
      setTab('improv');
      renderImprov();
      focusIn('#imPanel');
      return true;
    }
    const ex = t.closest('[data-imex]');
    if (ex) {
      const e2 = IM_EXAMPLES.find((x) => x.id === ex.getAttribute('data-imex'));
      if (e2) { ldStop(); imApply(Object.assign({}, e2.set, { notes: e2.notes, name: e2.t })); IM.lesson = { t: e2.t, task: 'Press Play to hear it. Then change it: move a note, delete a bar, or add your own answer.' }; setTab('improv'); renderImprov(); focusIn('#imPanel'); }
      return true;
    }
    return false;
  }
  function imChange(id, v, el) {
    if (id === 'imKey') { IM.key = +v; }
    else if (id === 'imScale') IM.scale = v;
    else if (id === 'imBacking') { if (v === 'mine') { imUseMine(); return true; } IM.backing = v; if (IM.style === 'mine') IM.style = 'strum'; }
    else if (id === 'imAiStart') { AI.start = v; return true; }
    else if (id === 'imAiEnd') { AI.end = v; return true; }
    else if (id === 'imAiBars') { AI.nBars = +v || 4; return true; }
    else if (id === 'imTrkName') { imTrack().name = String(v || '').trim().slice(0, 24) || IM_KINDS[imTrack().kind].name; imSave(); renderImTracks(); return true; }
    else if (id === 'imTrkVol') { imTrack().vol = Math.max(0, Math.min(1.5, (+v || 0) / 100)); imSave(); imRetime(); return true; }
    else if (id === 'imSnap') IM.snap = !!el.checked;
    else if (id === 'imChrom') IM.chromatic = !!el.checked;
    else if (id === 'imLoop') IM.loop = !!el.checked;
    else if (id === 'imReps') IM.reps = +v || 1;
    else if (id === 'imName') { IM.name = v; return true; }
    else if (id === 'imRecCount') { IREC.count = +v || 0; irSave(); return true; }
    else if (id === 'imRecHear') { IREC.hear = v; irSave(); return true; }
    else if (id === 'imRecReplace') { IREC.replace = !!el.checked; irSave(); return true; }
    else if (id === 'imMapOther') { if (v) { const plan = mapPlan(); const i = mapBarAt(plan); const [n, r] = v.split('|'); mapSet(i, { s: n, r: +r, pos: null, k: null }, plan[i].bar); imSave(); renderImRoll(); renderMap(); } return true; }
    else return false;
    if (IMP.on && id !== 'imLoop') imStop();
    imSave();
    renderImprov();
    return true;
  }

  /* ==================== Scale map: the scales that fit every chord, on the neck; building blocks; moving between chords ==================== */
  // IM.map[bar] = { n: chord name, s: scale name, r: scale root, k: pattern, pos: lowest fret of the position } (only what you picked)
  const MAP_TAG = { key: 'In the key', leads: 'Leads on', borrowed: 'Borrowed', easy: 'Easy', blues: 'Blues', color: 'Colour', tension: 'Tension', mine: 'Your pick' };
  const MAP_SRC = {
    omt: ['Open Music Theory: chord-scale theory', 'https://viva.pressbooks.pub/openmusictheory/chapter/chord-scale-theory/'],
    burton: ['Gary Burton (Berklee Online): essential jazz scales', 'https://online.berklee.edu/takenote/?p=14876'],
    yamaha: ['Yamaha: major and minor pentatonic scales', 'https://hub.yamaha.com/guitars/g-how-to/a-guitarists-guide-to-major-and-minor-pentatonic-scales'],
    yamahaDorian: ['Yamaha: the Dorian mode', 'https://hub.yamaha.com/guitars/g-how-to/major-scale-modes-part-2-dorian-mode'],
    pg: ['Premier Guitar: mixing major and minor pentatonics', 'https://www.premierguitar.com/lessons/blue-horizons-how-to-mix-major-and-minor-pentatonics'],
    mix: ['Open Music Theory: modal mixture', 'https://viva.pressbooks.pub/openmusictheory/chapter/modal-mixture/'],
    hmin: ['Harmonic minor scale', 'https://en.wikipedia.org/wiki/Harmonic_minor_scale'],
    guide: ['Berklee Online: voice leading (guide tones)', 'https://online.berklee.edu/takenote/voice-leading-for-guitar/'],
  };
  const mapSrc = (id) => { const s = MAP_SRC[id]; return s ? `<a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a>` : 'worked out from the notes themselves'; };
  const MAP_LIST = ['Major pentatonic', 'Minor pentatonic', 'Blues', 'Major (Ionian)', 'Natural minor (Aeolian)', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian', 'Locrian', 'Harmonic minor', 'Melodic minor', 'Lydian dominant', 'Altered', 'Phrygian dominant', 'Diminished (half-whole)', 'Diminished (whole-half)', 'Whole tone'];
  const mapShort = (name) => name.replace('Major (Ionian)', 'major').replace('Natural minor (Aeolian)', 'natural minor').replace(' pentatonic', ' pent.').replace('Major', 'major').replace('Minor', 'minor').replace('Harmonic', 'harmonic').replace('Melodic', 'melodic');
  const mapLabel = (c) => imNames()[c.root] + ' ' + mapShort(c.name);
  const mapFull = (c) => imNames()[c.root] + ' ' + c.name.replace('Major (Ionian)', 'major (Ionian)').replace('Natural minor (Aeolian)', 'natural minor (Aeolian)');
  // the key and mode the backing is in (a blues counts as major, with the blues choices first)
  function imKeyMode() {
    const minorish = ['Minor pentatonic', 'Blues', 'Natural minor (Aeolian)', 'Dorian', 'Harmonic minor', 'Melodic minor', 'Phrygian'];
    if (IM.backing === 'blues') return { tonic: IM.key, mode: 'major', blues: true };
    if (IM.backing === 'ai') return { tonic: IM.key, mode: IM.aiMode || 'major', blues: false };
    if (IM.backing === 'mine') {
      let a = null;
      try { a = analyzeProg(P.slots, { hk: S.hk, hm: S.hm }); } catch (e) { a = null; }
      const doms = new Set(P.slots.filter((s) => s.tones && s.tones.length && chordQuality(s.tones[0].pc, s.tones.map((t) => t.pc)) === 'dom').map((s) => s.tones[0].pc));
      const blues = doms.has(IM.key) && (doms.has((IM.key + 5) % 12) || doms.has((IM.key + 7) % 12));
      if (a && a.key && a.key.tonic === IM.key) return { tonic: IM.key, mode: blues ? 'major' : a.key.mode, blues };
      return { tonic: IM.key, mode: !blues && minorish.includes(IM.scale) ? 'minor' : 'major', blues };
    }
    const d = COMMON_PROGS.find((x) => x.id === IM.backing);
    return { tonic: IM.key, mode: d && d.mode === 'minor' ? 'minor' : 'major', blues: false };
  }
  const mapChord = (b) => ({ root: b.tones[0].pc, pcs: Array.from(new Set(b.tones.map((t) => t.pc))) });
  // every position (box) of a scale on the neck, low to high
  function mapWindows(name, root) {
    const e = mapEntry(name);
    if (!e) return [];
    const notes = buildPattern(e, root, S.flats).notes;
    const out = [];
    patternsFor(e, notes).forEach((p, k) => p.occurrences.forEach((o) => {
      if (o.max - o.min > 6 || o.min > 17) return;
      if (!out.some((w) => w.min === o.min && w.max === o.max)) out.push({ k, n: p.occurrences.length > 0 ? k + 1 : 0, label: p.label, min: o.min, max: o.max, dots: o.dots });
    }));
    out.sort((a, b) => a.min - b.min || a.k - b.k);
    return out;
  }
  // the plan for every bar: its chord, the scales that fit, the scale in use and the position on the neck
  function mapPlan() {
    const bars = imBars();
    if (!bars.length) return [];
    const key = imKeyMode();
    const names = imNames();
    let anchor = null;
    return bars.map((b, i) => {
      const nb = bars[(i + 1) % bars.length];
      const recs = chordScales(mapChord(b), key, { names, blues: key.blues, next: mapChord(nb) });
      const pick = IM.map && IM.map[i] && IM.map[i].n === b.name ? IM.map[i] : null;
      let choice = recs[0] || { name: IM.scale, root: IM.key, pcs: imScalePcs().map((n) => n.pc), tag: 'mine', why: '', src: '' };
      if (pick) {
        const r = recs.find((c) => c.name === pick.s && c.root === pick.r);
        choice = r || { name: pick.s, root: pick.r, pcs: scalePcsOf(pick.s, pick.r), tag: 'mine', why: 'A scale you picked. Amber dots show which of its notes are in the chord.', src: '' };
      }
      const wins = mapWindows(choice.name, choice.root);
      if (anchor === null) {
        const fr = (b.frets || []).filter((f) => f > 0);
        anchor = fr.length ? Math.min.apply(null, fr) : 5;
      }
      let win = null;
      if (pick && pick.pos !== undefined && pick.pos !== null) win = wins.find((w) => w.min === pick.pos && w.k === pick.k) || wins.find((w) => w.min === pick.pos) || null;
      if (!win && wins.length) win = wins.reduce((a, w) => (Math.abs(w.min - anchor) < Math.abs(a.min - anchor) ? w : a), wins[0]);
      if (win) anchor = win.min;
      return { i, bar: b, recs, choice, wins, win, picked: !!pick };
    });
  }
  // while the Studio plays, the map follows the bar that is sounding: a live guide to what fits right now
  const mapBarAt = (plan) => { if (IMP.on && IMP.lastBar >= 0 && plan[IMP.lastBar]) return IMP.lastBar; const c = IM.cursor || 0; const p = plan.find((x) => c >= x.bar.start && c < x.bar.start + x.bar.steps); return p ? p.i : 0; };
  function mapSet(i, patch, bar) {
    IM.map = IM.map || {};
    const prev = IM.map[i] && IM.map[i].n === bar.name ? IM.map[i] : {};
    IM.map[i] = Object.assign({}, prev, { n: bar.name }, patch);
  }
  // building blocks: pieces of the position you are in, low to high
  function mapBlocks(p) {
    const blocks = [];
    if (p.win) {
      const cells = p.win.dots.map((d) => ({ s: d.s, f: d.f, midi: OPEN[d.s] + d.f, pc: d.note.pc })).sort((a, b) => a.midi - b.midi || a.s - b.s)
        .filter((c, k, arr) => !k || c.midi !== arr[k - 1].midi);
      const tones = p.bar.tones.map((t) => t.pc);
      blocks.push({ id: 'all', name: 'Whole position', cells });
      blocks.push({ id: 'low', name: 'Low strings (6–4)', cells: cells.filter((c) => c.s <= 2) });
      blocks.push({ id: 'high', name: 'High strings (3–1)', cells: cells.filter((c) => c.s >= 3) });
      for (let a = 0; a < 5; a++) blocks.push({ id: 'p' + a, name: 'Strings ' + (6 - a) + '–' + (5 - a), cells: cells.filter((c) => c.s === a || c.s === a + 1) });
      blocks.push({ id: 'arp', name: 'Only chord notes', cells: cells.filter((c) => tones.includes(c.pc)) });
      blocks.push({ id: 'top', name: 'Top 4 notes', cells: cells.slice(-4) });
    }
    blocks.push({ id: 'mine', name: 'My block', cells: (IM.myBlock || []).map((c) => Object.assign({ midi: OPEN[c.s] + c.f, pc: (OPEN[c.s] + c.f) % 12 }, c)) });
    return blocks.filter((b) => b.id === 'mine' || b.cells.length);
  }
  function mapOrder(cells, dir, keepOrder) {
    let c = keepOrder ? cells.slice() : cells.slice().sort((a, b) => a.midi - b.midi);
    if (dir === 'down') c.reverse();
    if (dir === 'updown') c = c.concat(c.slice(0, -1).reverse());
    return c;
  }
  // put notes into the melody at the cursor, one after another, each as long as the note length you picked
  function mapInsert(cells, lens) {
    const bars = imBars(), total = imTotal(bars);
    if (!cells.length || !total) return 0;
    let t = Math.max(0, Math.min(total - 1, IM.cursor || 0));
    const placed = [];
    cells.forEach((c, k) => {
      if (t >= total) return;
      const L = lens ? lens[k] : IM.len;
      placed.push({ step: t, len: Math.min(L, total - t), midi: c.midi, s: c.s, f: c.f, v: 0.8 });
      t += L;
    });
    imPush();
    const s0 = placed[0].step, s1 = placed[placed.length - 1].step + placed[placed.length - 1].len;
    IM.notes = IM.notes.filter((n) => n.step + n.len <= s0 || n.step >= s1).concat(placed).sort((a, b) => a.step - b.step);
    IM.cursor = Math.min(total - 1, t);
    IM.selIds = new Set();
    imSave();
    return placed.length;
  }
  // a short run that leaves this chord through its scale and lands on a note of the next chord right on the change
  function mapBridge(plan, i) {
    const p = plan[i], q = plan[(i + 1) % plan.length];
    if (!p || !q) return 0;
    const bars = imBars(), total = imTotal(bars);
    const u = IM.grid / 2;   // an 8th
    const land = q.bar.start;
    const from = land - 3 * u;
    if (from < p.bar.start) return 0;
    const before = IM.notes.filter((n) => n.step < from).sort((a, b) => b.step - a.step)[0];
    const anchor = before ? before.midi : 64;
    const qc = mapChord(q.bar), qq = chordQuality(qc.root, qc.pcs);
    const rank = (pc) => { const r = toneRole(qc.root, pc, qq); return r === '3rd' ? 0 : r === 'root' ? 1 : r === '7th' ? 1.5 : 2; };
    let target = null, best = Infinity;
    for (let m = 52; m <= 79; m++) { if (!qc.pcs.includes(m % 12)) continue; const sc = Math.abs(m - anchor) + rank(m % 12) * 2.5; if (sc < best) { best = sc; target = m; } }
    if (target === null) return 0;
    const sp = p.choice.pcs;
    const down = anchor >= target;   // come from where you are
    const run = [];
    for (let m = target + (down ? 1 : -1); run.length < 3 && m > 30 && m < 100; m += down ? 1 : -1) if (sp.includes(((m % 12) + 12) % 12)) run.push(m);
    run.reverse();
    const notes = run.map((m, k) => ({ step: from + k * u, len: u, midi: m, v: 0.75 }));
    notes.push({ step: land, len: Math.min(2 * u, total - land), midi: target, v: 0.9 });
    imPush();
    const s0 = from, s1 = land + 2 * u;
    const wrap = land === 0;   // the last bar leads back to the first
    IM.notes = IM.notes.filter((n) => (n.step + n.len <= s0 || n.step >= (wrap ? total : s1)) && !(wrap && n.step < 2 * u)).concat(notes).sort((a, b) => a.step - b.step);
    imSave();
    return target;
  }
  function renderMap() {
    const box = $('mapBars');
    if (!box) return;
    const plan = mapPlan();
    const names = imNames();
    if (!plan.length) { box.innerHTML = '<p class="hint">Pick a backing in the Studio first.</p>'; ['mapScales', 'mapWhy', 'mapPos', 'mapBlocks', 'mapMove', 'mapTogether'].forEach((id) => { const el = $(id); if (el) el.innerHTML = ''; }); const sv = $('mapNeck'); if (sv) sv.innerHTML = ''; return; }
    const i = mapBarAt(plan);
    const p = plan[i];
    IM.mapI = i;
    // the bars, with the scale each one uses
    box.innerHTML = plan.map((x) => `<button type="button" class="mapbar${x.i === i ? ' on' : ''}${x.picked ? ' picked' : ''}" data-map="bar:${x.i}" aria-pressed="${x.i === i}"><b>${esc(x.bar.name)}</b><small>${esc(mapLabel(x.choice))}</small></button>`).join('');
    // the scales for this chord
    const recs = p.recs.slice();
    if (!recs.some((c) => c.name === p.choice.name && c.root === p.choice.root)) recs.unshift(p.choice);
    const others = [];
    [p.bar.tones[0].pc, IM.key].forEach((r) => MAP_LIST.forEach((n) => { if (!recs.some((c) => c.name === n && c.root === r) && !others.some((o) => o[0] === n + '|' + r)) others.push([n + '|' + r, names[r] + ' ' + n]); }));
    $('mapScales').innerHTML = `<div class="maprecs">${recs.map((c) => `<button type="button" class="maprec t-${c.tag}${c.name === p.choice.name && c.root === p.choice.root ? ' on' : ''}" data-map="scale:${esc(c.name)}|${c.root}" aria-pressed="${c.name === p.choice.name && c.root === p.choice.root}"><span class="maptag">${esc(MAP_TAG[c.tag] || '')}</span>${esc(mapFull(c))}</button>`).join('')}</div>`
      + `<div class="mapmore"><label class="field"><span>Any other scale</span><select id="imMapOther"><option value="">Choose…</option>${options(others, '')}</select></label>`
      + `<button type="button" class="tapbtn" data-map="same">Use for every ${esc(p.bar.name)}</button><button type="button" class="tapbtn" data-map="hear">Hear the scale</button></div>`;
    const chosen = p.choice;
    const inChord = chosen.pcs.filter((pc) => p.bar.tones.some((t) => t.pc === pc));
    $('mapWhy').innerHTML = `<b>${esc(mapFull(chosen))}</b> over <b>${esc(p.bar.name)}</b> (bar ${i + 1}). ${esc(chosen.why || '')} <span class="mapnotes">Notes: ${chosen.pcs.map((pc) => `<i class="${inChord.includes(pc) ? 'ct' : ''}">${esc(names[pc])}</i>`).join(' ')}</span>${chosen.src ? ` <small class="mapsrc">Source: ${mapSrc(chosen.src)}</small>` : chosen.tag !== 'mine' ? ' <small class="mapsrc">Worked out from the notes themselves.</small>' : ''}`;
    // positions
    $('mapPos').innerHTML = `<span class="maplab">Position</span>` + p.wins.map((w) => `<button type="button" class="mappos${!IM.mapAll && p.win === w ? ' on' : ''}" data-map="pos:${w.min}:${w.k}" aria-pressed="${!IM.mapAll && p.win === w}" title="${esc(w.label)}">${w.min === 0 ? 'Open' : 'Fret ' + w.min}<small>${w.min}–${w.max}</small></button>`).join('')
      + `<button type="button" class="mappos${IM.mapAll ? ' on' : ''}" data-map="all" aria-pressed="${!!IM.mapAll}" title="Every note of the scale, with no hand position picked">All positions</button>`
      + `<span class="mapview"><span class="maplab">View</span><span class="seg"><button type="button" data-map="view:close" aria-pressed="${IM.mapView !== 'whole'}">Close-up</button><button type="button" data-map="view:whole" aria-pressed="${IM.mapView === 'whole'}">Whole fretboard</button></span></span>`
      + `<span class="maplabs"><button type="button" class="tapbtn lssmall" data-map="labels" aria-pressed="${IM.mapLabels === 'deg'}">${IM.mapLabels === 'deg' ? 'Labels: degrees (R 3 5)' : 'Labels: note names'}</button></span>`;
    renderMapNeck(plan, i);
    renderMapLegend(p, plan[(i + 1) % plan.length]);
    // building blocks
    const blocks = mapBlocks(IM.mapAll ? Object.assign({}, p, { win: null }) : p);
    if (!blocks.some((b) => b.id === IM.mapBlock)) IM.mapBlock = blocks[0] ? blocks[0].id : null;
    const dir = IM.mapDir || 'up';
    const blk = blocks.find((b) => b.id === IM.mapBlock);
    const lenName = { 1: IM.grid === 4 ? '16ths' : '8ths', 2: IM.grid === 4 ? '8ths' : 'quarter notes', 4: IM.grid === 4 ? 'quarter notes' : 'half notes', 8: IM.grid === 4 ? 'half notes' : 'whole notes' }[IM.len] || '';
    const cur = imBars().find((b) => (IM.cursor || 0) >= b.start && (IM.cursor || 0) < b.start + b.steps);
    const beat = cur ? Math.floor(((IM.cursor || 0) - cur.start) / IM.grid) + 1 : 1;
    $('mapBlocks').innerHTML = `<div class="mapblist">${blocks.map((b) => `<button type="button" class="mapblk${b.id === IM.mapBlock ? ' on' : ''}" data-map="blk:${b.id}" aria-pressed="${b.id === IM.mapBlock}">${esc(b.name)}<small>${b.id === 'mine' && !b.cells.length ? 'tap dots' : b.cells.length + ' notes'}</small></button>`).join('')}</div>`
      + `<div class="mapbctl"><div class="seg" id="mapDir">${[['up', '↑ Up'], ['down', '↓ Down'], ['updown', '↑↓ Up and back']].concat(IM.mapBlock === 'mine' ? [['tap', 'As tapped']] : []).map(([v, l]) => `<button type="button" data-map="dir:${v}" aria-pressed="${v === dir}">${l}</button>`).join('')}</div>`
      + `<button type="button" class="shapeadd" data-map="add"${blk && blk.cells.length ? '' : ' disabled'}>Add to melody at bar ${i + 1}, beat ${beat}</button>`
      + `<button type="button" class="tapbtn" data-map="audition"${blk && blk.cells.length ? '' : ' disabled'}>Hear block</button>`
      + (IM.mapBlock === 'mine' && blk && blk.cells.length ? `<button type="button" class="tapbtn" data-map="clearmine">Clear my block</button>` : '') + `</div>`
      + `<p class="imhint">${IM.mapBlock === 'mine' ? 'Tap dots on the neck in the order you want them, then add them. Tap a dot again to take it out.' : `Each note is one ${esc(lenName.replace(/s$/, ''))} (change <b>Note length</b> in the Studio). After adding, the cursor moves on, so the next block follows straight after: snap blocks together, changing scale whenever the chord changes.`}</p>`;
    // moving to the next chord
    const q = plan[(i + 1) % plan.length];
    const tr = chordTransition(mapChord(p.bar), mapChord(q.bar), p.choice.pcs, q.choice.pcs);
    const nm = (pc) => names[pc];
    const moves = tr.moves.map((m) => `<li><b>${esc(nm(m.from))}</b> (${esc(m.fromRole)} of ${esc(p.bar.name)}) ${m.d === 0 ? `stays: it is the <b>${esc(m.toRole)}</b> of ${esc(q.bar.name)}` : `→ <b>${esc(nm(m.to))}</b> (${esc(m.toRole)} of ${esc(q.bar.name)}), ${Math.abs(m.d) === 1 ? 'a half step' : Math.abs(m.d) === 2 ? 'a whole step' : Math.abs(m.d) + ' half steps'} ${m.d < 0 ? 'down' : 'up'}`}</li>`).join('');
    const same = tr.change.length === 0;
    const chg = tr.change.map((c) => c.from !== null && c.to !== null ? `${esc(nm(c.from))} → ${esc(nm(c.to))}` : c.from !== null ? `drop ${esc(nm(c.from))}` : `add ${esc(nm(c.to))}`).join(', ');
    const last = i === plan.length - 1;
    $('mapMove').innerHTML = `<h3>${last ? 'Back to the start' : 'Into the next chord'}: ${esc(p.bar.name)} → ${esc(q.bar.name)}</h3><ul class="mapmv">`
      + `<li>${tr.common.length ? `<b>${tr.common.map(nm).map(esc).join(', ')}</b> ${tr.common.length > 1 ? 'are' : 'is'} in both chords: hold or repeat ${tr.common.length > 1 ? 'one' : 'it'} across the change and it sounds right on both.` : 'The two chords share no notes: move by a step into one of the new chord’s notes.'}</li>`
      + moves
      + `<li>${same ? `Same scale notes on both chords (${esc(mapLabel(p.choice))} → ${esc(mapLabel(q.choice))}): keep playing, just aim for ${esc(q.bar.name)}’s notes on the change.` : `Scale change (${esc(mapLabel(p.choice))} → ${esc(mapLabel(q.choice))}): ${chg}. Every other note stays.`}</li>`
      + `<li>Land on a note of ${esc(q.bar.name)} right on beat 1: the green rings on the neck. A note a half step below or above it slides in nicely.</li></ul>`
      + `<div class="lsbtns"><button type="button" class="tapbtn strong" data-map="bridge">Add a run into ${esc(q.bar.name)}</button></div>`
      + `<p class="mapsrc">The 3rd and 7th of a chord (its guide tones) usually move by a half or whole step, or stay, into the next chord. Source: ${mapSrc('guide')}.</p>`;
    // scales that go together
    const kmode = imKeyMode();
    const T = kmode.tonic, minorKey = kmode.mode === 'minor';
    const rel = minorKey ? (T + 3) % 12 : (T + 9) % 12;
    const pairs = [
      [`In a blues: ${nm(T)} minor pentatonic + ${nm(T)} major pentatonic`, 'Same root, minor and major, over dominant 7th chords: players use minor pentatonic away from the I chord and major pentatonic when the I chord comes back. Try a minor phrase answered by a major one.', 'pg'],
      [`${nm(minorKey ? T : rel)} minor pentatonic = ${nm(minorKey ? rel : T)} major pentatonic`, 'Relative pair: the very same five notes and shapes, only the home note changes. Learn one shape, get both.', 'yamaha'],
      [`Minor pentatonic + ♭5 = blues scale`, 'Add one passing “blue” note between the 4th and 5th.', 'yamaha'],
      [`Minor pentatonic + 2nd and 6th = Dorian`, 'Dorian is minor pentatonic with two notes filled in (the 6th is major). With a ♭6th instead you get natural minor.', ''],
      [`Major pentatonic + 4th and ♭7th = Mixolydian`, 'Mixolydian is major pentatonic plus the 4th and ♭7th, the sound of a dominant 7th. With a major 7th instead you get the major scale.', ''],
      [`${nm(minorKey ? T : (T + 9) % 12)} natural minor → harmonic minor over ${nm(((minorKey ? T : (T + 9) % 12) + 7) % 12)}7`, `${nm(((minorKey ? T : (T + 9) % 12) + 7) % 12)}7 is the V7 of ${nm(minorKey ? T : (T + 9) % 12)} minor. Raise one note, the 7th (${nm(((minorKey ? T : (T + 9) % 12) + 10) % 12)} → ${nm(((minorKey ? T : (T + 9) % 12) + 11) % 12)}), while it plays; go back afterwards.`, 'hmin'],
    ].concat(minorKey ? [] : [[`${nm(T)} major → ${nm(T)} minor over borrowed chords`, `Over chords borrowed from the parallel minor (iv, ♭VI, ♭VII in a major key, such as ${nm((T + 5) % 12)}m, ${nm((T + 8) % 12)} or ${nm((T + 10) % 12)}), swap to ${nm(T)} minor’s notes: the 3rd, 6th and 7th flatten.`, 'mix']]);
    const whole = progressionScales(plan.map((x) => mapChord(x.bar)), kmode).slice(0, 3);
    $('mapTogether').innerHTML = `<h3>Over the whole progression</h3><ul class="mapwhole">${whole.map((w) => `<li><b>${esc(mapFull(w))}</b><span>holds every note of ${w.full} of ${w.n} chords · no half-step rub over ${w.calm} of ${w.n}</span><button type="button" class="tapbtn lssmall" data-map="every:${esc(w.name)}|${w.root}">Use on every bar</button></li>`).join('')}</ul>`
      + `<p class="mapsrc">A “rub” is a scale note a half step above a note of the chord (and not in it): it sounds tense if you stop on it. Pentatonic scales have no half steps, which is why they rub least.</p>`
      + `<h3>Scales that go together</h3><ul class="mappairs">${pairs.map(([t, d, s]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span><small>${s ? 'Source: ' + mapSrc(s) : 'Worked out from the notes.'}</small></li>`).join('')}</ul>`;
  }
  // The neck: big amber = notes of the chord playing (land on these), a square = its root, small blue = other scale notes
  // (pass through them), a green ring = a note of the next chord, a white dot at the corner = a finger of your chord shape.
  const MAP_DEG = { root: 'R', '3rd': '3', '♭3rd': '♭3', '5th': '5', '♭5th': '♭5', '♯5th': '♯5', '7th': '7', '♭7th': '♭7', '9th': '9', '♭9': '♭9', '4th': '4', '6th': '6' };
  function renderMapNeck(plan, i) {
    const svg = $('mapNeck');
    if (!svg) return;
    const p = plan[i], q = plan[(i + 1) % plan.length];
    const names = imNames();
    const show = IM.mapShow || (IM.mapShow = { next: true, shape: true });
    const win = IM.mapAll ? null : p.win;
    const inWin = new Set(win ? win.dots.map((d) => d.s + ':' + d.f) : []);
    const tones = p.bar.tones.map((t) => t.pc), root = p.bar.tones[0].pc;
    const ntones = q && q !== p && q.bar.name !== p.bar.name && show.next ? q.bar.tones.map((t) => t.pc) : [];   // nothing to aim for when the chord stays
    const qq = chordQuality(root, tones);
    const shape = new Set();
    if (show.shape && p.bar.frets) p.bar.frets.forEach((f, s) => { if (Number.isInteger(f) && f >= 0) shape.add(s + ':' + f); });
    const blk = mapBlocks(IM.mapAll ? Object.assign({}, p, { win: null }) : p).find((b) => b.id === IM.mapBlock);
    const order = new Map();
    if (blk && (IM.mapPeek || blk.id === 'mine')) mapOrder(blk.cells, IM.mapDir === 'tap' ? 'up' : IM.mapDir, blk.id === 'mine').forEach((c, k) => { const key = c.s + ':' + c.f; if (!order.has(key)) order.set(key, k + 1); });
    let g = boardSvg([], []);
    if (win) {
      const x0 = win.min === 0 ? nutX - 50 : fx(win.min - 1) + 2, x1 = fx(win.max) - 2;
      g += `<rect class="mapwin" x="${x0.toFixed(1)}" y="${top - 18}" width="${(x1 - x0).toFixed(1)}" height="${5 * gap + 36}" rx="8"/>`;
      g += `<text class="mapwinlab" x="${((x0 + x1) / 2).toFixed(1)}" y="${top - 24}" text-anchor="middle">Your hand here: frets ${win.min}–${win.max}</text>`;
    }
    const nm = p.bar.name, qn = q ? q.bar.name : '';
    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= MAX_FRET; f++) {
        const pc = (OPEN[s] + f) % 12;
        if (!p.choice.pcs.includes(pc)) continue;
        const key = s + ':' + f;
        const dim = win && !inWin.has(key);
        const isTone = tones.includes(pc), isRoot = pc === root;
        const role = toneRole(root, pc, qq);
        const deg = MAP_DEG[role] || role;
        const lab = IM.mapLabels === 'deg' ? deg : names[pc];
        const x = dotX(f), y = sy(s);
        const tip = `${names[pc]} (${STRING_NAMES[s]} string, ${f === 0 ? 'open' : 'fret ' + f}): ` + (isRoot ? `the root of ${nm}, its home note. The strongest note to land on.` : isTone ? `the ${role} of ${nm}, a chord note. Safe to land on.` : `a scale note (the ${role} above ${names[root]}). Use it to move between chord notes; it sounds tense if you stop on it.`)
          + (ntones.includes(pc) && !dim ? ` Also in ${qn}, the next chord: aim here at the change.` : '') + (shape.has(key) ? ` Your ${nm} chord shape uses this one.` : '') + (dim ? ' (Outside the hand position you picked.)' : '');
        const cls = 'mapdot' + (isTone ? ' tone' : ' pass') + (isRoot ? ' croot' : '') + (dim ? (IM.mapView === 'whole' ? ' far' : ' dim') : '') + (order.has(key) ? ' sel' : '');
        g += `<g class="${cls}" data-mapdot="${s}:${f}"><title>${esc(tip)}</title>`;
        if (dim && IM.mapView !== 'whole') { g += `<circle cx="${x.toFixed(1)}" cy="${y}" r="6"/></g>`; continue; }
        const r = dim ? (isTone ? 11 : 8.5) : isTone ? 14 : 10.5;
        if (ntones.includes(pc) && !dim) g += `<circle class="mapnext" cx="${x.toFixed(1)}" cy="${y}" r="${r + 4}"/>`;
        if (isRoot) g += `<rect class="mapbody" x="${(x - r).toFixed(1)}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="5"/>`;
        else g += `<circle class="mapbody" cx="${x.toFixed(1)}" cy="${y}" r="${r}"/>`;
        g += `<text x="${x.toFixed(1)}" y="${y + (isTone ? 4.2 : 3.4)}" text-anchor="middle" font-size="${(dim ? 0.82 : 1) * (isTone ? (lab.length >= 3 ? 9.5 : 12) : (lab.length >= 3 ? 8 : 10))}">${esc(lab)}</text>`;
        if (shape.has(key)) g += `<circle class="mapfinger" cx="${(x - r + 1).toFixed(1)}" cy="${(y + r - 1).toFixed(1)}" r="4.6"/>`;
        if (order.has(key)) g += `<circle class="mapord" cx="${(x + r - 1).toFixed(1)}" cy="${(y - r + 1).toFixed(1)}" r="7.5"/><text class="mapordt" x="${(x + r - 1).toFixed(1)}" y="${(y - r + 4).toFixed(1)}" text-anchor="middle" font-size="9">${order.get(key)}</text>`;
        g += `</g>`;
      }
    }
    let x0 = 0, x1 = VBW;
    if (win && IM.mapView !== 'whole') { x0 = win.min <= 1 ? 0 : Math.max(0, fx(Math.max(0, win.min - 3)) - 10); x1 = Math.min(VBW, fx(Math.min(MAX_FRET, win.max + 3)) + 12); if (x1 - x0 < 620) { x1 = Math.min(VBW, x0 + 620); } }
    svg.setAttribute('viewBox', `${x0.toFixed(1)} 0 ${(x1 - x0).toFixed(1)} ${VBH}`);
    svg.style.minWidth = Math.round((x1 - x0) * 0.62) + 'px';
    svg.innerHTML = g + '<g id="mapLiveG"></g>';
    // the frets on screen, and the hand position: notes that play are shown here first
    let fLo = 0, fHi = MAX_FRET;
    for (let f = 0; f <= MAX_FRET; f++) { if (dotX(f) >= x0) { fLo = f; break; } }
    for (let f = MAX_FRET; f >= 0; f--) { if (dotX(f) <= x1) { fHi = f; break; } }
    MAPLIVE.view = { lo: fLo, hi: fHi, win: win ? { min: win.min, max: win.max } : null };
    mapLivePaint();
    svg.setAttribute('aria-label', `${mapFull(p.choice)} on the neck over ${p.bar.name}${win ? ', frets ' + win.min + ' to ' + win.max : ''}`);
  }
  // ----- the notes sounding right now, lit on the map: the Studio's melody while it plays, and the scale or block you hear -----
  const MAPLIVE = { on: new Map(), timers: [], view: null, last: null };
  // where on the neck to show a pitch: the place you put it if that is on screen, else inside your hand position, else close to the last note
  function mapPlace(midi, hint) {
    const v = MAPLIVE.view || { lo: 0, hi: MAX_FRET, win: null };
    if (hint && Number.isInteger(hint.s) && Number.isInteger(hint.f) && OPEN[hint.s] + hint.f === midi && hint.f >= v.lo && hint.f <= v.hi) return { s: hint.s, f: hint.f };
    let best = null, bc = Infinity;
    for (let st = 0; st < 6; st++) {
      const f = midi - OPEN[st];
      if (f < 0 || f > MAX_FRET) continue;
      let c = 0;
      if (f < v.lo || f > v.hi) c += 100;
      if (v.win) c += f < v.win.min ? (v.win.min - f) * 3 : f > v.win.max ? (f - v.win.max) * 3 : 0;
      if (MAPLIVE.last) c += Math.abs(f - MAPLIVE.last.f) * 0.6 + Math.abs(st - MAPLIVE.last.s) * 0.4;
      else c += f * 0.05;
      if (c < bc) { bc = c; best = { s: st, f }; }
    }
    return best;
  }
  function mapLivePaint() {
    const svg = $('mapNeck'), g = $('mapLiveG');
    if (!svg || !g) return;
    qsa(svg, '.mapdot.playing').forEach((el) => el.classList.remove('playing'));
    const names = imNames();
    let h = '';
    MAPLIVE.on.forEach((c, key) => {
      const x = dotX(c.f), y = sy(c.s);
      const dot = svg.querySelector('[data-mapdot="' + key + '"]');
      if (dot && dot.classList) dot.classList.add('playing');
      h += `<g class="maplive${dot ? '' : ' outside'}"><circle class="mlring" cx="${x.toFixed(1)}" cy="${y}" r="19"/>`
        + (dot ? '' : `<circle class="mlbody" cx="${x.toFixed(1)}" cy="${y}" r="12"/><text x="${x.toFixed(1)}" y="${y + 4}" text-anchor="middle" font-size="11">${esc(names[(OPEN[c.s] + c.f) % 12])}</text>`) + `</g>`;
    });
    g.innerHTML = h;
  }
  // light these notes now (replacing what was lit): cells are {midi, s?, f?}
  function mapLiveSet(cells) {
    MAPLIVE.on = new Map();
    cells.forEach((n) => { const c = mapPlace(n.midi, n); if (c) { MAPLIVE.on.set(c.s + ':' + c.f, c); MAPLIVE.last = c; } });
    mapLivePaint();
  }
  function mapLiveClear() {
    MAPLIVE.timers.forEach((t) => clearTimeout(t));
    MAPLIVE.timers = [];
    MAPLIVE.on = new Map(); MAPLIVE.last = null;
    mapLivePaint();
  }
  // light notes as they sound: each {midi, s?, f?} at an audio time, for a length in seconds
  function mapLiveSchedule(list) {
    const c = ac;
    if (!c) return;
    list.forEach((n) => {
      const on = Math.max(0, (n.when - c.currentTime) * 1000), off = on + Math.max(120, n.dur * 1000);
      MAPLIVE.timers.push(setTimeout(() => {
        const cell = mapPlace(n.midi, n);
        if (!cell) return;
        const key = cell.s + ':' + cell.f;
        MAPLIVE.on.set(key, cell); MAPLIVE.last = cell; mapLivePaint();
        MAPLIVE.timers.push(setTimeout(() => { if (MAPLIVE.on.get(key) === cell) { MAPLIVE.on.delete(key); mapLivePaint(); } }, off - on));
      }, on));
    });
  }
  // the key above the neck: each item is drawn exactly as on the neck; the last two switch their layer on and off
  function renderMapLegend(p, q) {
    const box = $('mapLegend');
    if (!box) return;
    const show = IM.mapShow || (IM.mapShow = { next: true, shape: true });
    const sw = (inner) => `<svg viewBox="0 0 36 36" width="26" height="26" aria-hidden="true"><rect x="0" y="0" width="36" height="36" rx="7" fill="var(--board)"/>${inner}</svg>`;
    const item = (svgIn, title, sub, act, on) => act
      ? `<button type="button" class="mapleg${on ? '' : ' off'}" data-map="${act}" aria-pressed="${on}">${sw(svgIn)}<span><b>${title}</b><small>${sub}</small></span><i class="maplegsw">${on ? 'On' : 'Off'}</i></button>`
      : `<div class="mapleg">${sw(svgIn)}<span><b>${title}</b><small>${sub}</small></span></div>`;
    const nm = esc(p.bar.name), qn = esc(q && q !== p && q.bar.name !== p.bar.name ? q.bar.name : '');
    box.innerHTML = item(`<rect class="lg-root" x="5" y="5" width="26" height="26" rx="5"/><text x="18" y="22.5" class="lg-t">R</text>`, 'Root of ' + nm, 'the chord’s home note')
      + item(`<circle class="lg-tone" cx="18" cy="18" r="13"/><text x="18" y="22.5" class="lg-t">3</text>`, 'Notes of ' + nm, 'big amber: safe to land on')
      + item(`<circle class="lg-pass" cx="18" cy="18" r="9.5"/>`, 'Other scale notes', 'small blue: pass through them')
      + (qn ? item(`<circle class="lg-pass" cx="18" cy="18" r="9"/><circle class="lg-next" cx="18" cy="18" r="13.5"/>`, 'Next chord: ' + qn, 'green ring: aim here at the change', 'show:next', show.next) : '')
      + (p.bar.frets ? item(`<circle class="lg-tone" cx="18" cy="18" r="12"/><circle class="lg-finger" cx="8" cy="28" r="5"/>`, 'Your ' + nm + ' shape', 'white dot: a finger of the chord', 'show:shape', show.shape) : '');
  }
  function mapHear(cells) {
    const c = audio();
    if (!c || !cells.length) return;
    const d = noteStep();
    if (!IMP.on) mapLiveClear();
    cells.forEach((x, k) => pluckAt(x.midi, c.currentTime + 0.05 + k * d, d * 1.6, { vol: 0.3 }));
    mapLiveSchedule(cells.map((x, k) => ({ midi: x.midi, s: x.s, f: x.f, when: c.currentTime + 0.05 + k * d, dur: d * 0.95 })));
  }
  function mapClick(t) {
    const el = t.closest('[data-map]');
    const dot = t.closest('[data-mapdot]');
    if (!el && !dot) return false;
    const plan = mapPlan();
    if (!plan.length) return true;
    const i = mapBarAt(plan), p = plan[i];
    if (dot) {
      const [s, f] = dot.getAttribute('data-mapdot').split(':').map(Number);
      pluck(OPEN[s] + f, 0, 0.8);
      if (!IMP.on) { try { mapLiveClear(); const c0 = audio(); if (c0) mapLiveSchedule([{ midi: OPEN[s] + f, s, f, when: c0.currentTime, dur: 0.5 }]); } catch (e) {} }
      IM.myBlock = IM.myBlock || [];
      const k = IM.myBlock.findIndex((c) => c.s === s && c.f === f);
      if (k >= 0) IM.myBlock.splice(k, 1); else IM.myBlock.push({ s, f });
      IM.mapBlock = 'mine';
      if (IM.mapDir === undefined || IM.mapDir === 'up') IM.mapDir = 'tap';
      renderMap();
      return true;
    }
    const v = el.getAttribute('data-map');
    if (/^(bar|scale|every|same|pos|all):?/.test(v)) IM.mapPeek = false;
    const [cmd, arg] = [v.split(':')[0], v.slice(v.indexOf(':') + 1)];
    if (cmd === 'bar') { const b = plan[+arg]; if (b) { IM.cursor = b.bar.start; renderImRoll(); renderMap(); } return true; }
    if (cmd === 'scale' || cmd === 'every') {
      const [name, r] = arg.split('|');
      const list = cmd === 'every' ? plan : [p];
      list.forEach((x) => mapSet(x.i, { s: name, r: +r, pos: null, k: null }, x.bar));
      imSave(); renderImRoll(); renderMap();
      if (cmd === 'scale') { const np = mapPlan()[i]; const b = np ? mapBlocks(np).find((x) => x.id === 'all') : null; if (b) mapHear(mapOrder(b.cells, 'up')); }
      return true;
    }
    if (cmd === 'same') {
      plan.filter((x) => x.bar.name === p.bar.name).forEach((x) => mapSet(x.i, { s: p.choice.name, r: p.choice.root, pos: p.win ? p.win.min : null, k: p.win ? p.win.k : null }, x.bar));
      imSave(); renderImRoll(); renderMap(); flash('Every ' + p.bar.name + ' uses ' + mapLabel(p.choice));
      return true;
    }
    if (cmd === 'hear') { const b = mapBlocks(p).find((x) => x.id === 'all'); mapHear(b ? mapOrder(b.cells, 'updown') : []); return true; }
    if (cmd === 'pos') { const [mn, k] = arg.split(':').map(Number); IM.mapAll = false; mapSet(i, { s: p.choice.name, r: p.choice.root, pos: mn, k }, p.bar); imSave(); renderMap(); return true; }
    if (cmd === 'all') { IM.mapAll = !IM.mapAll; renderMap(); return true; }
    if (cmd === 'view') { IM.mapView = arg === 'whole' ? 'whole' : 'close'; try { localStorage.setItem('fretboard-mapview', IM.mapView); } catch (e) {} renderMap(); return true; }
    if (cmd === 'show') { IM.mapShow = IM.mapShow || { next: true, shape: true }; IM.mapShow[arg] = !IM.mapShow[arg]; renderMap(); return true; }
    if (cmd === 'labels') { IM.mapLabels = IM.mapLabels === 'deg' ? 'note' : 'deg'; renderMap(); return true; }
    if (cmd === 'blk') { IM.mapPeek = true; IM.mapBlock = arg; if (arg !== 'mine' && IM.mapDir === 'tap') IM.mapDir = 'up'; renderMap(); const b = mapBlocks(IM.mapAll ? Object.assign({}, p, { win: null }) : p).find((x) => x.id === arg); if (b && b.cells.length) mapHear(mapOrder(b.cells, IM.mapDir === 'tap' ? 'up' : IM.mapDir || 'up', arg === 'mine')); return true; }
    if (cmd === 'dir') { IM.mapPeek = true; IM.mapDir = arg; renderMap(); return true; }
    if (cmd === 'clearmine') { IM.myBlock = []; renderMap(); return true; }
    if (cmd === 'audition' || cmd === 'add') {
      const b = mapBlocks(IM.mapAll ? Object.assign({}, p, { win: null }) : p).find((x) => x.id === IM.mapBlock);
      if (!b || !b.cells.length) return true;
      const cells = mapOrder(b.cells, IM.mapDir === 'tap' ? 'up' : IM.mapDir || 'up', b.id === 'mine');
      if (cmd === 'audition') { mapHear(cells); return true; }
      if (IMP.on) imStop();
      const n = mapInsert(cells);
      renderImprov();
      const np = mapPlan(), ni = mapBarAt(np);
      say(`Added ${n} notes of ${mapLabel(p.choice)}.${ni !== i ? ` The cursor is now in bar ${ni + 1} (${np[ni].bar.name}): pick its scale and add the next block.` : ''}`);
      return true;
    }
    if (cmd === 'bridge') {
      if (IMP.on) imStop();
      const tg = mapBridge(plan, i);
      if (!tg) { say('This bar is too short for a run. Try it on a longer bar.'); return true; }
      renderImprov();
      const q = plan[(i + 1) % plan.length];
      say(`Added a run that walks through ${mapLabel(p.choice)} and lands on ${imNoteName(tg)}, a note of ${q.bar.name}, right on the change.`);
      return true;
    }
    return true;
  }

  /* ==================== Record your guitar into the Studio ==================== */
  // The microphone is read sample by sample; the pitch is measured every 10 ms (the tuner's method) and cut into notes,
  // which land on the grid from the cursor. A count-in comes first; you can hear a click or the backing (use headphones).
  const irSave = () => { try { localStorage.setItem('fretboard-irec', JSON.stringify({ count: IREC.count, hear: IREC.hear, replace: IREC.replace })); } catch (e) {} };
  const irSay = (m) => { const el = $('imRecMsg'); if (el) el.textContent = m || ''; };
  // a short noise tick: no pitch, so the recorder never mistakes it for a note
  function irClick(c, when, accent, dest) {
    if (!IREC.noise || IREC.noise.sampleRate !== c.sampleRate) {
      const b = c.createBuffer(1, Math.floor(c.sampleRate * 0.03), c.sampleRate);
      const d = b.getChannelData(0); let s = 99;
      for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647 * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.006)); }
      IREC.noise = b;
    }
    const src = c.createBufferSource(); src.buffer = IREC.noise;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = accent ? 2500 : 4000;
    const g = c.createGain(); g.gain.value = accent ? 0.9 : 0.55;
    src.connect(hp); hp.connect(g); g.connect(dest || busNode(c));
    src.start(when);
  }
  function irBlocked(e) {
    irStop(false);
    irSay(micMsg(e, 'Recording needs it to hear your guitar.'));
  }
  async function irStart() {
    if (IREC.on) { irStop(true); return; }
    if (!(window.AudioContext || window.webkitAudioContext)) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { irBlocked(); return; }
    if (LS.live) lsStop();
    if (SL.live) slStop();
    if (GTR.on) gtrStop(false);
    if (TU.live) tuStop();
    if (PL.on) stopProg();
    imStop();
    const bars = imBars();
    if (!bars.length) { irSay('Pick a backing first.'); return; }
    const c = audio();
    if (!c) return;
    irSay('Asking to use the microphone…');
    let stream;
    try { stream = await micStream(); } catch (e) { irBlocked(e); return; }
    const mc = micTake();
    if (!mc) { stream.getTracks().forEach((t) => t.stop()); irBlocked(); return; }
    await micWake(mc);
    const total = imTotal(bars);
    const from = Math.max(0, Math.min(total - 1, IM.cursor || 0));
    const bs = 60 / songEff(), stepDur = bs / IM.grid;
    const countBeats = IREC.count * (bars[0].beats || 4);
    const maxSec = countBeats * bs + (total - from) * stepDur + 3;
    Object.assign(IREC, { on: true, mc, stream, sr: mc.sampleRate, data: new Float32Array(Math.ceil(mc.sampleRate * Math.min(240, maxSec))), n: 0, frames: [], hopAt: 0, take: [], from, endStep: total, stepDur, mcAt: null, ring: null });
    IREC.src = mc.createMediaStreamSource(stream);
    IREC.proc = mc.createScriptProcessor(2048, 1, 1);
    IREC.sink = mc.createGain(); IREC.sink.gain.value = 0;
    IREC.src.connect(IREC.proc); IREC.proc.connect(IREC.sink); IREC.sink.connect(mc.destination);
    IREC.proc.onaudioprocess = (e) => {
      if (!IREC.on) return;
      const d = e.inputBuffer.getChannelData(0);
      // the time (on the microphone's clock) of the first sample we keep
      if (IREC.mcAt === null) IREC.mcAt = e.playbackTime - 2 * d.length / IREC.sr - (mc.baseLatency || 0);
      const room = IREC.data.length - IREC.n;
      if (room > 0) { IREC.data.set(room >= d.length ? d : d.subarray(0, room), IREC.n); IREC.n += Math.min(room, d.length); }
    };
    // the two clocks (playback and microphone) meet through performance.now()
    const pNow = performance.now(), acNow = c.currentTime, mcNow = mc.currentTime;
    const outLat = (c.outputLatency || 0) + (c.baseLatency || 0);
    const t0 = acNow + 0.25;
    const songAc = t0 + countBeats * bs;    // the cursor's step sounds here
    IREC.songMc = mcNow + (songAc - acNow) + outLat;   // ...and you hear it, and play to it, at this moment on the mic's clock
    void pNow;
    IREC.out = c.createGain(); IREC.out.gain.value = 1; IREC.out.connect(busNode(c));
    for (let k = 0; k < countBeats; k++) irClick(c, t0 + k * bs, k % (bars[0].beats || 4) === 0, IREC.out);
    const endAc = songAc + (total - from) * stepDur;
    if (IREC.hear === 'click') {
      let beat = 0;
      bars.forEach((b) => { for (let k = 0; k < b.beats; k++, beat++) { const t = songAc + (beat * IM.grid - from) * stepDur; if (t >= songAc - 0.001) irClick(c, t, k === 0, IREC.out); } });
    } else if (IREC.hear === 'backing') {
      keepListening = true;
      let beat = 0;
      bars.forEach((b) => {
        const slot = { name: b.name, tones: b.tones, beats: b.beats, frets: b.frets, bass: b.bass };
        const plan = slotPlan(slot, IM.style === 'mine' ? (b.style || P.style) : IM.style === 'hold' ? 'hold' : 'strum', bs, beat);
        plan.notes.forEach((n) => { const t = songAc + (b.start - from) * stepDur + n.t; if (t >= songAc - 0.01) pluckAt(n.midi, t, n.dur, { vol: n.vol * 0.5, sustain: true, dest: IREC.out, cut: n.cut }); });
        beat += b.beats;
      });
      IM.tracks.forEach((tr, ti) => {
        if (ti === IM.cur || tr.mute) return;
        tr.notes.forEach((n) => { const t = songAc + (n.step - from) * stepDur; if (t >= songAc - 0.01 && n.step < (IREC.endStep || Infinity)) imVoice(tr.kind, n.midi, t, Math.max(0.25, n.len * stepDur + 0.15), (n.v || 0.8) * (tr.vol === undefined ? 1 : tr.vol) * 0.8, IREC.out); });
      });
      keepListening = false;
    }
    IREC.endAc = endAc;
    IREC.timer = setInterval(irTick, 50);
    const draw = () => {
      if (!IREC.on || !ac) return;
      const step = from + (ac.currentTime - songAc) / stepDur;
      const h = $('imHead');
      if (h && step >= from) { const x = IM_LW + step * imCw(); h.setAttribute('x1', x); h.setAttribute('x2', x); h.style.display = ''; }
      const bi = step >= from ? bars.findIndex((b) => step >= b.start && step < b.start + b.steps) : -1;
      if (bi !== IREC.lastBar) { IREC.lastBar = bi; imFormsMark(bi); syncDock(); }
      if (ac.currentTime > endAc + 0.35) { irStop(true); return; }
      IREC.raf = requestAnimationFrame(draw);
    };
    IREC.lastBar = -2;
    IREC.raf = requestAnimationFrame(draw);
    irSay(IREC.count ? `Count-in: ${countBeats} clicks, then play. Recording from bar ${(bars.findIndex((b) => from >= b.start && from < b.start + b.steps) + 1)}.` : 'Recording: play now.');
    renderIrec();
  }
  // measure the pitch of everything new, then turn the whole take into notes on the grid
  function irTick() {
    if (!IREC.on || !IREC.data) return;
    const W = 2048, hop = Math.max(256, Math.round(IREC.sr / 100));
    let added = false;
    for (; IREC.hopAt + W <= IREC.n; IREC.hopAt += hop) {
      const seg = IREC.data.subarray(IREC.hopAt, IREC.hopAt + W);
      let e2 = 0;
      for (let i = 0; i < W; i++) e2 += seg[i] * seg[i];
      const p = { rms: Math.sqrt(e2 / W) };
      let f = 0, clarity = 0;
      if (!IREC.ring) IREC.ring = slRing();
      if (p.rms > 0.004) {
        // the scale listener's reading: it hears a new note while the last one still rings, and fixes octave slips from the harmonics
        let en = 0;
        for (let i = W - hop; i < W; i++) en += seg[i] * seg[i];
        const q = pitchOf(seg, IREC.sr, 0, W, 0.004, IREC.ring.list(), 0, IREC.ring.pluck(Math.sqrt(en / hop), 0.004));
        IREC.ring.see(q);
        if (q && q.midi !== null) { f = q.f; clarity = 1 - q.q; }
      }
      IREC.frames.push({ t: (IREC.hopAt + W * 0.5) / IREC.sr, f, rms: p.rms, clarity });
      added = true;
    }
    if (!added || IREC.mcAt === null) return;
    IREC.take = irNotes();
    renderImRoll();
    const sec = Math.max(0, (IREC.mcAt + IREC.n / IREC.sr) - IREC.songMc);
    if (sec > 0) irSay(`Recording… ${IREC.take.length} note${IREC.take.length === 1 ? '' : 's'} so far. Press Stop when you are done.`);
  }
  function irNotes() {
    const raw = notesFromPitch(IREC.frames, { a4: 440 });
    const out = [];
    raw.forEach((n) => {
      if (n.midi > 88 || n.midi < 38) return;
      const t0 = IREC.mcAt + n.t0 - 0.012 - IREC.songMc, t1 = IREC.mcAt + n.t1 - IREC.songMc;
      const step = IREC.from + Math.round(t0 / IREC.stepDur);
      if (step < IREC.from || step >= IREC.endStep) return;
      const len = Math.max(1, Math.round((t1 - t0) / IREC.stepDur));
      const prev = out[out.length - 1];
      if (prev && prev.step === step) { if (n.v > prev.v) Object.assign(prev, { midi: n.midi, v: n.v }); return; }
      if (prev && prev.step + prev.len > step) prev.len = Math.max(1, step - prev.step);
      out.push({ step, len: Math.min(len, IREC.endStep - step), midi: n.midi, v: n.v });
    });
    return out;
  }
  function irStop(keep) {
    const was = IREC.on;
    IREC.on = false;
    clearInterval(IREC.timer); cancelAnimationFrame(IREC.raf);
    try { if (IREC.proc) IREC.proc.onaudioprocess = null; } catch (e) {}
    try { if (IREC.src) IREC.src.disconnect(); } catch (e) {}
    try { if (IREC.proc) IREC.proc.disconnect(); } catch (e) {}
    try { if (IREC.stream) IREC.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
    closeMic(IREC.mc);
    if (IREC.out && ac) { const o = IREC.out; o.gain.setTargetAtTime(0.0001, ac.currentTime, 0.03); setTimeout(() => { try { o.disconnect(); } catch (e) {} }, 400); }
    Object.assign(IREC, { mc: null, stream: null, src: null, proc: null, sink: null, out: null });
    const hh = $('imHead'); if (hh) hh.style.display = 'none';
    if (was && keep) {
      if (IREC.frames.length && IREC.mcAt !== null) IREC.take = irNotes();
      const take = IREC.take;
      if (take.length) {
        imPush();
        const s0 = IREC.from, s1 = take[take.length - 1].step + take[take.length - 1].len;
        if (IREC.replace) IM.notes = IM.notes.filter((n) => n.step + n.len <= s0 || n.step >= s1);
        IM.notes = IM.notes.concat(take.map((n) => Object.assign({}, n))).sort((a, b) => a.step - b.step);
        IM.selIds = new Set();
        imSave();
        irSay(`Recorded ${take.length} note${take.length === 1 ? '' : 's'} into the melody. Edit them like any other notes; Undo takes the whole take out.`);
      } else irSay('No notes heard. Play a little louder or closer to the microphone, one note at a time.');
    }
    IREC.take = [];
    IREC.data = null;
    renderImprov();
  }
  function renderIrec() {
    const b = $('imRec');
    if (b) { b.innerHTML = IREC.on ? ICON.stopf + ' Stop recording' : '<span class="recdot" aria-hidden="true"></span> Record guitar'; b.setAttribute('aria-pressed', String(IREC.on)); b.classList.toggle('on', IREC.on); }
    const cnt = $('imRecCount'); if (cnt) cnt.innerHTML = options([[0, 'None'], [1, '1 bar'], [2, '2 bars']], IREC.count);
    const hr = $('imRecHear'); if (hr) hr.innerHTML = options([['click', 'A click'], ['backing', 'The backing (headphones)'], ['none', 'Nothing']], IREC.hear);
    const rp = $('imRecReplace'); if (rp) rp.checked = IREC.replace;
  }

  /* ---------- Pick notes on the scale and send them to the chord creator ---------- */
  const NP = { on: false, picks: [] };   // picks: {s, f, midi, pc} in the order tapped
  function pkPaint() {
    const neck = $('neck');
    if (neck && neck.querySelectorAll) qsa(neck, '.dot').forEach((el) => el.classList.toggle('picked', NP.on && NP.picks.some((p) => String(p.s) === el.getAttribute('data-s') && String(p.f) === el.getAttribute('data-f'))));
    const btn = $('pickBtn');
    if (btn) { btn.setAttribute('aria-pressed', String(NP.on)); btn.textContent = NP.on ? 'Picking notes…' : 'Pick notes'; }
    const bar = $('pickBar');
    if (!bar) return;
    bar.hidden = !NP.on;
    if (!NP.on) { bar.innerHTML = ''; return; }
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    const r = pkResult();
    const ch = r ? lsFresh(r) : null;
    const sorted = NP.picks.slice().sort((a, b) => a.midi - b.midi);
    bar.innerHTML = `<div class="pkhead">${ch ? `<b>${esc(ch.name)}</b><span>${esc(ch.inKey ? ch.roman + ' in ' + homeName() : 'not in ' + homeName())}</span>` : '<b>Pick notes</b>'}`
      + `<span>${NP.picks.length ? 'Tap more notes on the neck, or tap a picked one again to drop it.' : 'Tap notes on the neck to pick them. Pick two or more to make a chord.'}</span></div>`
      + (sorted.length ? `<div class="pknotes">${sorted.map((p) => `<button type="button" class="pknote" data-pk="drop:${p.s}:${p.f}" title="Remove this note">${esc(names[p.pc])}<small>${esc(STRING_NAMES[p.s])} string, ${p.f === 0 ? 'open' : 'fret ' + p.f} ×</small></button>`).join('')}</div>` : '')
      + `<div class="lsbtns"><button type="button" class="tapbtn" data-pk="hear"${NP.picks.length ? '' : ' disabled'}>Hear them</button>`
      + `<button type="button" class="shapeadd" data-pk="send"${NP.picks.length ? '' : ' disabled'}>Open in chord creator</button>`
      + `<button type="button" class="tapbtn" data-pk="add"${ch ? '' : ' disabled'}>+ Add to progression</button>`
      + `<button type="button" class="tapbtn" data-pk="clear"${NP.picks.length ? '' : ' disabled'}>Clear</button>`
      + `<button type="button" class="tapbtn" data-pk="done">Done</button></div>`;
  }
  // the lowest picked note is the bass; the chord is named from it when the notes make a known chord on it
  function pkResult() {
    if (!NP.picks.length) return null;
    const sorted = NP.picks.slice().sort((a, b) => a.midi - b.midi);
    const pcs = Array.from(new Set(sorted.map((p) => p.pc)));
    const r = nameNotes(pcs, sorted[0].pc);
    if (r && sorted[0].pc !== r.root) r.bass = sorted[0].pc;
    return r;
  }
  // one finger per string, like a real guitar: when a string has two picks, the later one wins
  function pkFrets() {
    const fr = [-1, -1, -1, -1, -1, -1];
    NP.picks.forEach((p) => { fr[p.s] = p.f; });
    return fr;
  }
  const pkOnePerString = () => new Set(NP.picks.map((p) => p.s)).size === NP.picks.length;
  function pkToggle(s, f, midi, pc) {
    const at = NP.picks.findIndex((p) => p.s === s && p.f === f);
    if (at >= 0) NP.picks.splice(at, 1);
    else { NP.picks.push({ s, f, midi, pc }); pluck(midi, 0, 1.2); }
    pkPaint();
  }
  function pkClick(t) {
    if (t.closest('#pickBtn')) { NP.on = !NP.on; pkPaint(); return true; }
    const b = t.closest('[data-pk]');
    if (!b) return false;
    const a = b.getAttribute('data-pk');
    if (a.indexOf('drop:') === 0) { const [s, f] = a.slice(5).split(':').map(Number); NP.picks = NP.picks.filter((p) => !(p.s === s && p.f === f)); pkPaint(); return true; }
    if (a === 'clear') { NP.picks = []; pkPaint(); return true; }
    if (a === 'done') { NP.on = false; pkPaint(); return true; }
    if (a === 'hear') {
      NP.picks.slice().sort((x, y) => x.midi - y.midi).forEach((p, k) => pluck(p.midi, k * STRUM_GAP, 2.0));
      return true;
    }
    const r = pkResult();
    if (!r) return true;
    if (a === 'add') { const ch = lsFresh(r); if (ch) addToProg(ch, pkOnePerString() ? { frets: pkFrets() } : null); return true; }
    if (a === 'send') {
      leOpen(null, 'pwEdit', true);
      try { localStorage.removeItem('fretboard-pw-closed'); } catch (e) {}
      const pcs = Array.from(new Set(NP.picks.slice().sort((x, y) => x.midi - y.midi).map((p) => p.pc)));
      const one = pkOnePerString();   // two picks on one string can't both be fingered: let the creator find a playable shape
      Object.assign(LE, { pcs, root: r.root, bass: Number.isInteger(r.bass) ? r.bass : -1, frets: one ? pkFrets() : null, stale: !one });
      if (one) lePlace();
      renderLsEdit();
      setTab('progression');
      focusIn('#pwEdit');
      say('Sent ' + pcs.length + ' note' + (pcs.length === 1 ? '' : 's') + ' to the chord creator' + (lsFresh(r) ? ': ' + lsFresh(r).name : '') + '.');
      return true;
    }
    return false;
  }

  /* ---------- Chord editor / creator: fix a heard chord, or build one note by note ---------- */
  const LE = { open: false, target: null, root: 0, pcs: [], host: 'lsEdit', bass: -1, frets: null, pos: 1, stale: true, ghost: false };
  try { LE.ghost = localStorage.getItem('fretboard-le-ghost') === '1'; } catch (e) {}
  function leOpen(target, host, quiet) {
    if ((host || 'lsEdit') === 'pwEdit' && !quiet) { try { localStorage.removeItem('fretboard-pw-closed'); } catch (e) {} }
    let src = null;
    let bass = -1;
    if (target && target.kind === 'slot') { const sl = P.slots[target.i]; if (sl) { const pcs = sl.tones.map((t) => t.pc); src = nameNotes(pcs, pcs[0]); if (Number.isInteger(sl.bass)) bass = sl.bass; } }
    if (target && target.kind === 'cap') src = LS.cap[target.i];
    else if (target && target.kind === 'seg') src = LS.track && LS.track.segs[target.i];
    else if (target && target.kind === 'cur') src = LS.cur;
    if (!src) src = LS.cur || { root: S.hk, sym: S.hm === 'minor' ? 'm' : '' };
    if (LE.open && LE.host !== (host || 'lsEdit')) { const old = $(LE.host); if (old) { old.hidden = true; old.innerHTML = ''; } }
    if (bass < 0 && src && Number.isInteger(src.bass)) bass = src.bass;
    Object.assign(LE, { open: true, target: target || null, root: src.root, pcs: chordPcs(src), host: host || 'lsEdit', bass, frets: null, stale: true });
    if (target && target.kind === 'slot' && P.slots[target.i] && P.slots[target.i].frets) { LE.frets = P.slots[target.i].frets.slice(); LE.stale = false; lePlace(); }
    renderLsEdit();
    if (!quiet) focusIn('#' + LE.host);
  }
  function leResult() { const r = nameNotes(LE.pcs, LE.root); if (r && LE.bass >= 0 && LE.bass !== r.root) r.bass = LE.bass; return r; }
  function renderLsEdit() {
    ['lsEdit', 'pwEdit'].forEach((id) => { if (id !== LE.host) { const o = $(id); if (o) { o.hidden = true; o.innerHTML = ''; } } });
    const box = $(LE.host);
    if (!box) return;
    box.hidden = !LE.open;
    if (!LE.open) { box.innerHTML = ''; return; }
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    if (LE.stale) leSyncShape();
    const r = LE.pcs.length ? leResult() : null;
    const ch = r ? lsFresh(r) : null;
    const tgt = LE.target ? (LE.target.kind === 'cap' ? 'captured chord ' + (LE.target.i + 1) : LE.target.kind === 'seg' ? 'chord ' + (LE.target.i + 1) + ' of the clip' : LE.target.kind === 'slot' ? 'chord ' + (LE.target.i + 1) + ' of your progression' : 'the heard chord') : '';
    const qi = r && !r.custom ? ARP_ENTRIES.findIndex((e) => e.sym === r.sym) : -1;
    box.innerHTML = `<div class="lehead"><b>${LE.target ? 'Edit ' + esc(tgt) : 'Chord creator'}</b><span>Pick a root and type, or tap notes to build any chord.</span></div>`
      + `<div class="lequick"><label class="field"><span>Root</span><select id="leRoot">${names.map((n, i) => `<option value="${i}"${i === LE.root ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`
      + `<label class="field"><span>Bass note</span><select id="leBass"><option value="-1"${LE.bass < 0 ? ' selected' : ''}>Root (normal)</option>${names.map((n, i) => `<option value="${i}"${i === LE.bass ? ' selected' : ''}>/${esc(n)}</option>`).join('')}</select></label>`
      + `</div><div class="field"><span>Type${r && r.custom ? ' (now: custom notes)' : ''}</span><div class="leqbtns" role="group" aria-label="Chord type">${ARP_ENTRIES.map((e, i) => `<button type="button" class="qbtn" data-leq="${i}" aria-pressed="${i === qi}" title="${esc(e.name)}">${esc(QUAL[e.sym].short)}</button>`).join('')}</div></div>`
      + `<div class="lenotes" role="group" aria-label="Notes in the chord">${names.map((n, pc) => { const on = LE.pcs.indexOf(pc) >= 0; const root = on && pc === (r ? r.root : LE.root); return `<button type="button" class="lenote${on ? ' on' : ''}${root ? ' root' : ''}" data-le="note:${pc}" aria-pressed="${on}"><b>${esc(n)}</b><small>${on ? (root ? 'root' : INT_LABELS[(pc - (r ? r.root : LE.root) + 12) % 12]) : ''}</small></button>`; }).join('')}</div>`
      + leBoard(ch)
      + `<p class="leout">${ch ? `<b>${esc(ch.name)}</b> <span>${esc(ch.tones.map((t) => t.name).join(' '))} · ${ch.inKey ? '<b>' + esc(ch.roman) + '</b> in ' + esc(homeName()) : 'not in ' + esc(homeName())}</span>` : '<span>Tap at least one note.</span>'}</p>`
      + `<div class="lsbtns"><button type="button" class="tapbtn" data-le="hear"${ch ? '' : ' disabled'}>Hear it</button>`
      + (LE.target ? `<button type="button" class="tapbtn strong" data-le="apply"${ch ? '' : ' disabled'}>Use this chord</button>` : '')
      + `<button type="button" class="shapeadd" data-le="add"${ch ? '' : ' disabled'}>+ Add to progression</button>`
      + (LE.target || LE.host !== 'lsEdit' ? '' : `<button type="button" class="tapbtn" data-le="cap"${ch ? '' : ' disabled'}>Add to captured</button>`)
      + `<button type="button" class="tapbtn" data-le="close">Close</button></div>`;
  }
  /* the editor's live chord diagram: tap the board to place notes, slide it up and down the neck */
  const LE_ROWS = 5;
  function lePlace() {
    const fr = (LE.frets || []).filter((f) => f > 0);
    if (!fr.length) { LE.pos = 1; return; }
    const lo = Math.min.apply(null, fr), hi = Math.max.apply(null, fr);
    if (hi <= LE_ROWS) LE.pos = 1; else LE.pos = Math.max(1, Math.min(MAX_FRET - LE_ROWS + 1, lo));
  }
  // notes (or root/type) changed: show the most playable shape for them
  function leSyncShape() {
    LE.stale = false;
    const r = LE.pcs.length ? leResult() : null;
    const ch = r && lsFresh(r);
    let sh = null;
    if (ch) { try { sh = chordShapes(ch.tones, 4, ch.bass).best; } catch (e) { sh = null; } }
    LE.frets = sh ? sh.frets.slice() : [-1, -1, -1, -1, -1, -1];
    lePlace();
  }
  // the board changed: the notes follow it (one note per string, like a real guitar)
  function leFromFrets() {
    const sounding = [];
    LE.frets.forEach((f, s) => { if (f >= 0) sounding.push((OPEN[s] + f) % 12); });
    const pcs = Array.from(new Set(sounding));
    LE.pcs = pcs;
    if (!pcs.length) return;
    const lowest = sounding[0];
    if (pcs.indexOf(LE.root) < 0) LE.root = lowest;
    LE.bass = -1;
    const r = nameNotes(pcs, LE.root);
    LE.root = r.root;
    if (lowest !== r.root) { LE.bass = lowest; LE.bassAuto = true; }   // a different lowest note makes a slash chord (C/E)
  }
  // where the shape sits: its lowest fret (0 when it uses open strings), and how far it may move
  function leBase() { const fr = (LE.frets || []).filter((f) => f >= 0); return fr.length ? Math.min.apply(null, fr) : -1; }
  function leSpan() { const fr = (LE.frets || []).filter((f) => f >= 0); return fr.length ? Math.max.apply(null, fr) - Math.min.apply(null, fr) : 0; }
  // move the whole shape along the neck (open strings become a barre, like turning an E shape into F)
  function leShift(to, sound) {
    const base = leBase();
    if (base < 0) return false;
    const target = Math.max(0, Math.min(MAX_FRET - leSpan(), to));
    const d = target - base;
    if (!d) return false;
    LE.frets = LE.frets.map((f) => (f < 0 ? -1 : f + d));
    LE.root = (((LE.root + d) % 12) + 12) % 12;
    if (LE.bass >= 0) LE.bass = (((LE.bass + d) % 12) + 12) % 12;
    leFromFrets();
    lePlace();
    if (sound) { const r = leResult(), ch = r && lsFresh(r); if (ch) strumShape({ frets: LE.frets.slice() }, ch.tones); }
    return true;
  }
  function leBoard(ch) {
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    const fr = LE.frets || [-1, -1, -1, -1, -1, -1];
    const X = (s) => 34 + s * 32, top = 46, rowH = 40, W = 34 + 5 * 32 + 26;
    const chordPcs = ch ? ch.tones.map((t) => t.pc) : [];
    const rootPc = ch ? ch.tones[0].pc : -1;
    let g = `<svg viewBox="0 0 ${W} ${top + LE_ROWS * rowH + 12}" class="lesvg" role="group" aria-label="Chord diagram: tap a fret to place a note">`;
    // open / muted markers above the nut
    for (let s = 0; s < 6; s++) {
      const f = fr[s];
      g += `<g class="leopen" data-leopen="${s}"><rect x="${X(s) - 15}" y="2" width="30" height="${top - 8}" fill="transparent"/>`
        + (f === 0 ? `<circle cx="${X(s)}" cy="${top - 18}" r="8" class="lo-open${(OPEN[s] % 12) === rootPc ? ' root' : ''}"/>` : f < 0 ? `<text x="${X(s)}" y="${top - 13}" text-anchor="middle" class="lo-mute">×</text>` : '')
        + (LE.ghost && f !== 0 ? `<text x="${X(s)}" y="${top - 30}" text-anchor="middle" class="lghost">${esc(names[OPEN[s] % 12])}</text>` : '')
        + `</g>`;
    }
    // frets and strings
    for (let k = 0; k <= LE_ROWS; k++) g += `<line x1="${X(0)}" x2="${X(5)}" y1="${top + k * rowH}" y2="${top + k * rowH}" class="${k === 0 && LE.pos === 1 ? 'lnut' : 'lfret'}"/>`;
    for (let s = 0; s < 6; s++) g += `<line x1="${X(s)}" x2="${X(s)}" y1="${top}" y2="${top + LE_ROWS * rowH}" class="lstr"/>`;
    if (LE.pos > 1) g += `<text x="6" y="${top + rowH / 2 + 4}" class="lpos">${LE.pos}fr</text>`;
    // tap targets, faint note names, and the placed notes
    for (let k = 0; k < LE_ROWS; k++) {
      const f = LE.pos + k, y = top + k * rowH + rowH / 2;
      for (let s = 0; s < 6; s++) {
        const pc = (OPEN[s] + f) % 12;
        const on = fr[s] === f;
        g += `<g class="lcell" data-lefret="${s}:${f}"><rect x="${X(s) - 16}" y="${top + k * rowH}" width="32" height="${rowH}" fill="transparent"/>`;
        if (on) g += `<circle cx="${X(s)}" cy="${y}" r="13" class="ldot${pc === rootPc ? ' root' : ''}"/><text x="${X(s)}" y="${y + 4}" text-anchor="middle" class="ldotl">${esc(names[pc])}</text>`;
        else if (LE.ghost) g += `<text x="${X(s)}" y="${y + 4}" text-anchor="middle" class="lghost${chordPcs.indexOf(pc) >= 0 ? ' intone' : ''}">${esc(names[pc])}</text>`;
        g += `</g>`;
      }
    }
    g += `</svg>`;
    const tab = fr.map((f) => (f < 0 ? 'x' : f)).join(' ');
    return `<div class="leboard"><div class="lefretwrap"><div class="lesvgbox">${g}</div>`
      + `<div class="leslide" title="Slide the whole chord up or down the neck"><button type="button" class="ib" data-le="pos:-1" aria-label="Move the chord one fret toward the nut"${leBase() <= 0 ? ' disabled' : ''}>▲</button>`
      + `<input type="range" id="lePos" min="0" max="${MAX_FRET - leSpan()}" value="${Math.max(0, leBase())}" aria-label="Fret the chord starts on"${leBase() < 0 ? ' disabled' : ''}>`
      + `<button type="button" class="ib" data-le="pos:1" aria-label="Move the chord one fret up the neck"${leBase() < 0 || leBase() >= MAX_FRET - leSpan() ? ' disabled' : ''}>▼</button></div></div>`
      + `<div class="leside"><label class="field"><span>Chord starts on</span><select id="leFret"${leBase() < 0 ? ' disabled' : ''}>${Array.from({ length: MAX_FRET - leSpan() + 1 }, (_, f) => `<option value="${f}"${f === leBase() ? ' selected' : ''}>${f === 0 ? 'Open position (fret 0)' : 'Fret ' + f}</option>`).join('')}</select></label><p class="letab">Tab: <b>${esc(tab)}</b></p>`
      + `<label class="check"><input type="checkbox" id="leGhost"${LE.ghost ? ' checked' : ''}> Show note names</label>`
      + `<div class="lsbtns"><button type="button" class="tapbtn lssmall" data-le="shp:-1">◀ Other shape</button><button type="button" class="tapbtn lssmall" data-le="shp:1">Other shape ▶</button><button type="button" class="tapbtn lssmall" data-le="clearb">Clear board</button></div>`
      + `<p class="hint">Tap a fret to put a finger there (one note per string), tap it again to lift it. Tap above the nut for an open string ○ or a muted one ×.</p></div></div>`;
  }
  function leHear(ch) {
    if (LE.open && LE.frets && LE.frets.some((f) => f >= 0)) { strumShape({ frets: LE.frets.slice() }, ch.tones); return; }
    let sh = null;
    try { sh = chordShapes(ch.tones, 4, ch.bass).best; } catch (e) { sh = null; }
    if (sh) { strumShape(sh, ch.tones); return; }
    // no playable shape for these notes: play them stacked from the root
    let prev = 48 + ch.tones[0].pc - 1;
    ch.tones.forEach((t, k) => { let m = prev + 1; while (m % 12 !== t.pc) m++; prev = m; pluck(m, k * STRUM_GAP, 2.0); });
  }
  function leClick(t) {
    const cell = t.closest('[data-lefret]');
    if (cell && LE.open) {
      const [s, f] = cell.dataset.lefret.split(':').map(Number);
      if (!LE.frets) LE.frets = [-1, -1, -1, -1, -1, -1];
      LE.frets[s] = LE.frets[s] === f ? -1 : f;
      if (LE.frets[s] >= 0) pluck(OPEN[s] + f, 0, 1.4);
      leFromFrets();
      renderLsEdit();
      return true;
    }
    const op = t.closest('[data-leopen]');
    if (op && LE.open) {
      const s = +op.dataset.leopen;
      if (!LE.frets) LE.frets = [-1, -1, -1, -1, -1, -1];
      LE.frets[s] = LE.frets[s] === 0 ? -1 : 0;
      if (LE.frets[s] === 0) pluck(OPEN[s], 0, 1.4);
      leFromFrets();
      renderLsEdit();
      return true;
    }
    const qb = t.closest('[data-leq]');
    if (qb) {
      LE.pcs = pickerChord(+qb.dataset.leq, LE.root, S.flats).tones.map((x) => x.pc);
      if (LE.bassAuto) { LE.bass = -1; LE.bassAuto = false; }   // a bass that only came from the old shape goes with it
      LE.stale = true;
      renderLsEdit();
      const r = leResult(), ch = r && lsFresh(r);
      if (ch) leHear(ch);
      return true;
    }
    const b = t.closest('[data-le]');
    if (!b) return false;
    const a = b.dataset.le;
    if (a.indexOf('note:') === 0) {
      const pc = +a.slice(5);
      const at = LE.pcs.indexOf(pc);
      if (at >= 0) LE.pcs.splice(at, 1); else LE.pcs.push(pc);
      if (LE.pcs.indexOf(LE.root) < 0 && LE.pcs.length) LE.root = LE.pcs[0];
      if (at < 0) pluck(60 + ((pc - 0 + 12) % 12), 0, 0.9);
      LE.stale = true;
      renderLsEdit();
      return true;
    }
    if (a === 'close') {
      const wasPw = LE.host === 'pwEdit';
      LE.open = false;
      renderLsEdit();
      if (wasPw) { try { localStorage.setItem('fretboard-pw-closed', '1'); } catch (e) {} }
      else pwDefault();   // the workspace's chord creator comes back after editing a heard chord
      return true;
    }
    if (a.indexOf('pos:') === 0) { if (leShift(leBase() + +a.slice(4), true)) renderLsEdit(); return true; }
    if (a === 'clearb') { LE.frets = [-1, -1, -1, -1, -1, -1]; LE.pcs = []; LE.bass = -1; renderLsEdit(); return true; }
    if (a.indexOf('shp:') === 0) {
      const r0 = LE.pcs.length ? leResult() : null, c0 = r0 && lsFresh(r0);
      if (c0) {
        let list = [];
        try { list = chordShapes(c0.tones, 4, c0.bass).list; } catch (e) { list = []; }
        if (list.length) {
          const cur = LE.frets ? list.findIndex((x) => x.frets.join() === LE.frets.join()) : -1;
          const nx = cur < 0 ? 0 : (cur + +a.slice(4) + list.length) % list.length;
          LE.frets = list[nx].frets.slice();
          lePlace();
          renderLsEdit();
          strumShape({ frets: LE.frets.slice() }, c0.tones);
        }
      }
      return true;
    }
    const r = LE.pcs.length ? leResult() : null;
    const ch = r && lsFresh(r);
    if (!ch) return true;
    if (a === 'hear') leHear(ch);
    else if (a === 'add') addToProg(ch, LE.frets && LE.frets.some((f) => f >= 0) ? { frets: LE.frets.slice() } : null);
    else if (a === 'cap') { if (LS.cap.length < PROG_MAX) { LS.cap.push(chordRef(r)); renderListen(); say('Added ' + ch.name + ' to the captured chords.'); } }
    else if (a === 'apply' && LE.target && LE.target.kind === 'slot') {
      const i = LE.target.i, old = P.slots[i];
      if (old) {
        let sh = null;
        if (LE.frets && LE.frets.some((f) => f >= 0)) sh = { frets: LE.frets.slice() };
        else { try { sh = chordShapes(ch.tones, 4, ch.bass).best; } catch (e) { sh = null; } }
        P.slots[i] = Object.assign({}, old, { name: ch.name, roman: ch.inKey ? ch.roman : '', tones: ch.tones.map((t) => ({ name: t.name, pc: t.pc, label: t.label, semis: t.semis || 0 })), frets: sh ? sh.frets.slice() : null });
        if (Number.isInteger(ch.bass) && ch.bass !== ch.tones[0].pc) P.slots[i].bass = ch.bass; else delete P.slots[i].bass;
        saveProg();
        LE.open = false;
        renderLsEdit();
        renderProg();
        say('Chord ' + (i + 1) + ' is now ' + ch.name + '.');
      }
    }
    else if (a === 'apply' && LE.target) {
      const ref = chordRef(r);
      const T = LE.target;
      if (T.kind === 'cap' && LS.cap[T.i]) LS.cap[T.i] = ref;
      else if (T.kind === 'seg' && LS.track && LS.track.segs[T.i]) { const g = LS.track.segs[T.i]; delete g.sym; delete g.pcs; delete g.custom; Object.assign(g, ref); }
      LS.cur = ref;
      LE.open = false;
      renderLsEdit();
      renderListen();
      lsFollow();
      say('Changed it to ' + ch.name + '.');
    }
    return true;
  }
  // sliding the diagram: redraw just the board so the slider keeps working while you drag it
  function leSlide(v) {
    if (!leShift(+v, false)) return;
    const host = document.querySelector && document.querySelector('#' + LE.host);
    if (!host) return;
    const r = LE.pcs.length ? leResult() : null;
    const ch = r ? lsFresh(r) : null;
    const html = leBoard(ch);
    const box = host.querySelector('.lesvgbox');
    if (box) box.innerHTML = html.slice(html.indexOf('<svg'), html.indexOf('</svg>') + 6);
    const tab = host.querySelector('.letab b');
    if (tab) tab.textContent = LE.frets.map((f) => (f < 0 ? 'x' : f)).join(' ');
    const fs = host.querySelector('#leFret');
    if (fs) fs.value = String(leBase());
    const out = host.querySelector('.leout');
    if (out && ch) out.innerHTML = `<b>${esc(ch.name)}</b> <span>${esc(ch.tones.map((t) => t.name).join(' '))} · ${ch.inKey ? '<b>' + esc(ch.roman) + '</b> in ' + esc(homeName()) : 'not in ' + esc(homeName())}</span>`;
  }
  function leChange(id, v) {
    if (id === 'lePos' || id === 'leFret') { leShift(+v, true); renderLsEdit(); return true; }
    if (id === 'leRoot') {
      const root = +v;
      if (LE.bassAuto) { LE.bass = -1; LE.bassAuto = false; }
      const r = LE.pcs.length ? leResult() : null;
      if (r && !r.custom) { const qi = ARP_ENTRIES.findIndex((e) => e.sym === r.sym); LE.pcs = pickerChord(qi, root, S.flats).tones.map((t) => t.pc); }
      else { const shift = root - LE.root; LE.pcs = LE.pcs.map((p) => (((p + shift) % 12) + 12) % 12); }
      LE.root = root;
    } else if (id === 'leBass') {
      LE.bass = +v;
      LE.bassAuto = false;
    } else if (id === 'leQual' && +v >= 0) {
      LE.pcs = pickerChord(+v, LE.root, S.flats).tones.map((t) => t.pc);
    } else return false;
    LE.stale = true;
    renderLsEdit();
    return true;
  }
  // the chord creator and the pattern editor start open in the workspace (so new visitors find them), until closed
  function pwDefault() {
    let closed = false;
    try { closed = localStorage.getItem('fretboard-pw-closed') === '1'; } catch (e) {}
    // the chord creator no longer opens by itself: Your chords is followed straight by the suggestions; the Chord creator button opens it
    void closed;
  }
  function edDefault() {
    let closed = false;
    try { closed = localStorage.getItem('fretboard-ed-closed') === '1'; } catch (e) {}
    if (!closed && !ED.open) openEditor(P.style, true);
  }
  function lsClick(t) {
    const lt = t.closest('[data-seg="lstypes"]');
    if (lt) { LS_TYPES = lt.getAttribute('data-v') === 'simple' ? 'simple' : 'all'; try { localStorage.setItem('fretboard-ls-types', LS_TYPES); } catch (e) {} LS.cand = null; LS.candN = 0; renderListen(); return true; }
    if (leClick(t)) return true;
    if (t.closest('#pwCreate')) { leOpen(null, 'pwEdit'); return true; }
    // remove a wrongly heard chord (from the captured row, or from a clip's chord strip)
    const cd = t.closest('[data-lscapdel]');
    if (cd) {
      const i = +cd.dataset.lscapdel;
      const gone = LS.cap.splice(i, 1)[0];
      if (gone) say('Removed ' + ((lsFresh(gone) || {}).name || 'the chord') + ' from the captured chords.');
      renderListen();
      return true;
    }
    const sd = t.closest('[data-lsegdel]');
    if (sd && LS.track) {
      const i = +sd.dataset.lsegdel;
      const gone = LS.track.segs.splice(i, 1)[0];
      if (LS.sel === i) LS.sel = -1; else if (LS.sel > i) LS.sel--;
      if (gone) say('Removed ' + ((lsFresh(gone) || {}).name || 'the chord') + ' from the chord strip.');
      renderListen();
      return true;
    }
    const b = t.closest('[data-ls]');
    const seg = t.closest('[data-lseg]');
    const cap = t.closest('[data-lscap]');
    if (seg) {
      const i = +seg.dataset.lseg;
      LS.sel = LS.sel === i ? -1 : i;
      const g = LS.track && LS.track.segs[i];
      if (g && LS.sel === i) { LS.focus = { kind: 'seg', i }; lsShowNow(g); }
      else renderListen();
      return true;
    }
    const alt = t.closest('[data-lsalt]');
    if (alt) {
      const a = (LS.alts || [])[+alt.dataset.lsalt];
      if (a) {
        // you said it was this chord: swap it in (and in the captured row, if it was just captured)
        const old = LS.cur, lastCap = LS.cap[LS.cap.length - 1];
        LS.fixes = LS.fixes || {};
        if (LS.heardId) LS.fixes[LS.heardId] = Object.assign(chordRef(a), { heard: LS.heardId });
        if (lastCap && old && refId(lastCap) === refId(old)) LS.cap[LS.cap.length - 1] = chordRef(a);
        LS.alts = old ? [old].concat((LS.alts || []).filter((x) => x !== a)) : LS.alts;
        LS.cur = chordRef(a);
        LS.conf = 1;
        renderListen();
        lsFollow();
        say('Changed it to ' + (lsFresh(a) || {}).name + '.');
        lsSay('Got it: when it hears that sound again it will show ' + (lsFresh(a) || {}).name + '. (Until you reload the page.)');
      }
      return true;
    }
    if (cap) { const c = LS.cap[+cap.dataset.lscap]; if (c) { LS.focus = { kind: 'cap', i: +cap.dataset.lscap }; lsShowNow(c); } return true; }
    if (t.closest('#lsLive')) { if (LS.live) lsStop(); else lsStart(); return true; }
    if (!b) return false;
    const a = b.dataset.ls;
    if (a === 'add' && LS.cur) addToProg(lsFresh(LS.cur));
    else if (a === 'circle') lsToCircle(lsFresh(LS.cur));
    else if (a === 'auto') { LS.auto = !LS.auto; renderListen(); }
    else if (a === 'compare') {
      const ch = lsFresh(LS.cur);
      if (ch) { LS.pauseUntil = Date.now() + 2600; keepListening = true; try { audition(ch); } finally { keepListening = false; } }
    }
    else if (a === 'edit') leOpen(LS.focus && (LS.focus.kind !== 'cur' || LS.cur) ? LS.focus : (LS.cur ? { kind: 'cur' } : null));
    else if (a === 'create') leOpen(null);
    else if (a === 'strum') {
      // go to the pattern editor and start listening to the strumming hand
      if (LS.live) lsStop();
      if (!ED.open) openEditor(null);
      if (LAYOUT === 'tabs' && PAGE !== 'strum') setPage('strum');
      focusIn('#txBlock');
      gtrStart();
    }
    else if (a === 'follow') { LS.follow = !LS.follow; renderListen(); lsFollow(); }
    else if (a === 'addcap') lsAddAll(LS.cap.map(lsFresh), false);
    else if (a === 'clearcap') { LS.cap = []; renderListen(); }
    else if (a === 'addall' && LS.track) lsAddAll(LS.track.segs, false);
    else if (a === 'addlen' && LS.track) lsAddAll(LS.track.segs, true);
    else if (a === 'play') lsPlayClip();
    else if (a === 'key' && LS.track && LS.track.key) {
      setHome(LS.track.key.root, LS.track.key.mode);
      renderListen();
      say('Key set to ' + homeName() + '.');
    } else if (a === 'clear') { lsStopClip(); LS.track = null; LS.buf = null; LS.sel = -1; LS.cur = null; lsSay(''); renderListen(); }
    return true;
  }
  function addFromList(key) {
    const parts = String(key).split(':');
    let ch = null;
    if (parts[0] === 'h') ch = hubList[+parts[1]];
    else if (lastVM && lastVM.harm) ch = harmList(lastVM.harm)[+parts[1]];
    if (ch) addToProg(ch);
  }
  function addFromShape(i, src) {
    const s = shapeSource(src);
    if (s.chord && s.list[i]) addToProg(s.chord, s.list[i]);
  }
  function slotAction(a, i) {
    const sl = P.slots[i];
    if (!sl) return;
    if (a === 'hear') { auditionSlot(sl); return; }
    if (a === 'edit') { leOpen({ kind: 'slot', i }, 'pwEdit'); return; }
    if (a === 'del') {
      P.slots.splice(i, 1);
      say('Removed ' + sl.name + '.');
    } else if (a === 'dup') {
      if (P.slots.length >= PROG_MAX) { say('The progression is full (' + PROG_MAX + ' chords).'); return; }
      P.slots.splice(i + 1, 0, JSON.parse(JSON.stringify(sl)));
    } else if (a === 'left') P.slots = moveItem(P.slots, i, i - 1);
    else if (a === 'right') P.slots = moveItem(P.slots, i, i + 1);
    else if (a === 'bminus') sl.beats = Math.max(1, sl.beats - 1);
    else if (a === 'bplus') sl.beats = Math.min(8, sl.beats + 1);
    else if (a === 'fprev' || a === 'fnext') {
      const forms = chordShapes(sl.tones, 4, sl.bass).list;
      if (forms.length < 2) return;
      const cur = sl.frets ? forms.findIndex((f) => f.frets.join(',') === sl.frets.join(',')) : -1;
      const d = a === 'fnext' ? 1 : -1;
      const next = cur < 0 ? (d > 0 ? 0 : forms.length - 1) : (cur + d + forms.length) % forms.length;
      sl.frets = forms[next].frets.slice();
      saveProg();
      renderProg();
      auditionSlot(sl); // hear the new shape right away
      return;
    }
    saveProg();
    renderProg();
  }
  function setBpm(v) { setSongTempo(v); }

  /* player: schedules a little ahead on the audio clock so the timing stays steady, and a timer lights the chord that is sounding */
  function startProg() {
    if (PL.on || !P.slots.length || busy) return;
    if (IMP.on) imStop();
    const c = audio();
    if (!c) { say('Sound is not available in this browser.'); return; }
    PL.out = c.createGain();
    PL.out.gain.value = 1;
    PL.out.connect(busNode(c));
    Object.assign(PL, { on: true, idx: 0, next: c.currentTime + 0.1, beat: 0, events: [], steps: [], active: -1, ended: false, endAt: 0 });
    renderRhythm(P.style, -1);
    PL.timer = setInterval(progTick, 30);
    syncTransport();
    progTick();
  }
  function stopProg(natural) {
    if (!PL.on) return;
    clearInterval(PL.timer);
    PL.timer = 0;
    PL.on = false;
    const c = ac;
    if (PL.out && c && !natural) {
      // cut the ringing and anything already queued
      const t = c.currentTime;
      const out = PL.out;
      out.gain.cancelScheduledValues(t);
      out.gain.setTargetAtTime(0.0001, t, 0.025);
      setTimeout(() => { try { out.disconnect(); } catch (e) {} }, 500);
    }
    PL.out = null;
    PL.events = [];
    PL.steps = [];
    PL.active = -1;
    renderRhythm(P.style, -1);
    Array.prototype.forEach.call($('progSlots').querySelectorAll('.slot'), (el) => {
      el.classList.remove('playing');
      const b = el.querySelector('.bar');
      if (b) { b.style.transition = 'none'; b.style.transform = 'scaleX(0)'; }
    });
    if (!busy) clearLit();
    syncTransport();
  }
  function progTick() {
    const c = ac;
    if (!c || !PL.on) return;
    if (!P.slots.length) { stopProg(); return; }
    while (!PL.ended && PL.next < c.currentTime + 0.4) {
      if (PL.idx >= P.slots.length) PL.idx = 0;
      const sl = P.slots[PL.idx];
      const bs = beatSec();
      const style = sl.style || P.style;
      const plan = slotPlan(sl, style, bs, PL.beat);
      plan.notes.forEach((n) => pluckAt(n.midi, PL.next + n.t, n.dur, { vol: n.vol, sustain: true, dest: PL.out, cut: n.cut }));
      (plan.hits || []).forEach((h) => PL.steps.push({ t: PL.next + h.t, pos: h.pos, style }));
      if (P.click) for (let b = 0; b < sl.beats; b++) clickAt(PL.next + b * bs, (PL.beat + b) % 4 === 0);
      PL.events.push({ t: PL.next, idx: PL.idx, dur: plan.dur });
      PL.next += plan.dur;
      PL.beat += sl.beats;
      PL.idx++;
      if (PL.idx >= P.slots.length) {
        if (P.loop) { PL.idx = 0; PL.beat = 0; } else { PL.ended = true; PL.endAt = PL.next; }
      }
    }
    while (PL.events.length && PL.events[0].t <= c.currentTime + 0.01) showActive(PL.events.shift());
    let st = null;
    while (PL.steps.length && PL.steps[0].t <= c.currentTime + 0.01) st = PL.steps.shift();
    if (st) lightStep(st.style, st.pos);
    if (PL.ended && !PL.events.length && c.currentTime >= PL.endAt) stopProg(true);
  }
  function showActive(ev) {
    PL.active = ev.idx;
    const cards = $('progSlots').querySelectorAll('.slot');
    Array.prototype.forEach.call(cards, (el, i) => {
      el.classList.toggle('playing', i === ev.idx);
      const b = i === ev.idx ? null : el.querySelector('.bar');
      if (b) { b.style.transition = 'none'; b.style.transform = 'scaleX(0)'; }
    });
    const card = cards[ev.idx];
    if (card) {
      const bar = card.querySelector('.bar');
      if (bar) {
        bar.style.transition = 'none';
        bar.style.transform = 'scaleX(0)';
        void bar.offsetWidth;
        if (!calmMotion()) bar.style.transition = 'transform ' + ev.dur.toFixed(3) + 's linear';
        bar.style.transform = 'scaleX(1)';
      }
      fxEmit(edgePoints(card).slice(0, 8), { colors: ['--root-dot', '--lit-glow'] });
    }
    const sl = P.slots[ev.idx];
    if (sl) lightSlot(sl, ev.dur);
    syncDock();
  }

  /* chord picker: any root and any chord type, hear it, then hear each shape before adding */
  function renderPickerRoots() {
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    $('pcRoot').innerHTML = options(names.map((n, i) => [i, n]), PK.root);
    const pb = $('pcBass');
    if (pb) pb.innerHTML = options([[-1, 'Root (normal)']].concat(names.map((n, i) => [i, '/' + n])), PK.bass);
    // every chord type as a button, so diminished and the rest are always in sight
    $('pcQual').innerHTML = ARP_ENTRIES.map((e, i) => `<button type="button" class="qbtn" data-pq="${i}" aria-pressed="${i === PK.q}" title="${esc(e.name)}">${esc(QUAL[e.sym].short)}</button>`).join('');
    renderPicker(false);
  }
  function renderPicker(sound) {
    // spelled with the fewest accidentals (F♯m7, not G♭m7), unless the search asked for a spelling
    let ch = pickerChord(PK.q, PK.root, S.flats, PK.forced);
    if (PK.bass >= 0 && PK.bass !== PK.root) ch = withBass(ch, PK.bass);
    const res = chordShapes(ch.tones, 4, ch.bass);
    PK.chord = ch;
    PK.list = res.list;
    qsa($('pcQual'), '[data-pq]').forEach( (b) => b.setAttribute('aria-pressed', String(+b.getAttribute('data-pq') === PK.q)));
    if ($('pcRoot').value !== undefined) $('pcRoot').value = String(PK.root);
    if ($('pcBass') && $('pcBass').value !== undefined) $('pcBass').value = String(PK.bass);
    $('pcTitle').textContent = ch.name + ' (' + ARP_ENTRIES[PK.q].name + (ch.bass !== undefined ? ', ' + ch.bassName + ' in the bass' : '') + ') · ' + (ch.bass !== undefined ? ch.bassName + ' + ' : '') + ch.tones.map((t) => t.name).join(' ');
    $('pcShapes').innerHTML = shapeCards(ch, res.list, 'picker');
    if (sound) strumShape(res.best, ch.tones);
  }
  let searchHits = [];
  function renderSearch(text) {
    searchHits = chordSearch(text, S.flats);
    const box = $('csResults');
    if (!String(text || '').trim()) { box.innerHTML = ''; return; }
    box.innerHTML = searchHits.length
      ? searchHits.map((c, i) => `<button type="button" class="csbtn" data-cs="${i}" title="${esc(ARP_ENTRIES[c.q].name)}"><b>${esc(c.name)}</b><small>${esc(c.tones.map((t) => t.name).join(' '))}</small></button>`).join('')
      : '<p class="cs-none">No chord matches that. Try a name like Cm7, F#dim, Bbmaj7 or G7.</p>';
    // the best match is ready below straight away, without sound
    if (searchHits[0]) pickHit(0, false);
  }
  function pickHit(i, sound) {
    const c = searchHits[i];
    if (!c) return;
    PK.root = c.root;
    PK.q = c.q;
    PK.forced = c.flats;
    PK.bass = Number.isInteger(c.bass) ? c.bass : -1;
    renderPicker(sound);
    qsa($('csResults'), '[data-cs]').forEach( (b) => b.setAttribute('aria-pressed', String(+b.getAttribute('data-cs') === i)));
  }


  /* ---------- My progressions: saved to the viewer's Claude account (private to them), or to this browser ---------- */
  const LIB = { mode: 'loading', db: null, uid: null, who: '', items: [], current: null, armed: null, unsub: null };
  const LIB_KEY = 'fretboard-library';
  const libCol = () => LIB.db.collection('data/users/' + LIB.uid);
  let libEcho = false;   // a save started from the Save button next to the chords also answers there
  function libSay(msg) { const m = $('libMsg'); if (m) m.textContent = msg; if (libEcho) { const pm = $('progMsg'); if (pm) pm.textContent = msg + (/^Saved/.test(msg) ? ' It is in My progressions at the bottom of this page, where you can rename it.' : ''); } }
  function cleanItem(id, d) {
    if (!d || typeof d !== 'object' || typeof d.name !== 'string') return null;
    const c = cleanProg(d);
    if (!c.slots.length) return null;
    return Object.assign(c, { id: String(id), name: d.name.slice(0, 60), updatedAt: Number(d.updatedAt) || 0 });
  }
  function loadLocal() {
    try {
      const raw = JSON.parse(localStorage.getItem(LIB_KEY) || '[]');
      return Array.isArray(raw) ? raw.map((d) => cleanItem(d && d.id, d)).filter(Boolean) : [];
    } catch (e) { return []; }
  }
  function saveLocal() {
    try { localStorage.setItem(LIB_KEY, JSON.stringify(LIB.items)); return true; } catch (e) { return false; }
  }
  function useBrowser(why) {
    LIB.mode = 'browser';
    LIB.items = loadLocal();
    if (why) libSay(why);
    renderLib();
  }
  /* Accounts on the site's own hosting: Supabase sign-in (an emailed link, or Google), with each person's progressions in a table only they can read.
     Turned on by config.js (supabaseUrl + supabaseAnonKey); inside Claude the Claude account is used instead. */
  const CLOUD = { sb: null, user: null, cfg: null, sent: '', busy: false };
  const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = () => res(); s.onerror = () => rej(new Error('script'));
      document.head.appendChild(s);
    });
  }
  async function initCloud(cfg) {
    CLOUD.cfg = cfg;
    LIB.mode = 'loading';
    renderLib();
    try {
      if (!window.supabase || !window.supabase.createClient) await loadScript(SUPABASE_JS);
      // implicit flow: links in account emails (and Google) come back with the sign-in in the address (#access_token=…),
      // so they work in any browser or device, not only the one that asked; the page then tidies the address
      CLOUD.sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    } catch (e) {
      AUTHLINK.done = true;
      useBrowser('Accounts cannot be reached right now, so progressions are saved in this browser only.');
      return;
    }
    CLOUD.sb.auth.onAuthStateChange((ev, session) => { setTimeout(() => { cloudSession(session).then(() => { if (ev === 'PASSWORD_RECOVERY') openAuth('reset'); }); }, 0); });
    let hadSession = false;
    try {
      const r = await CLOUD.sb.auth.getSession();
      hadSession = !!(r && r.data && r.data.session);
      await cloudSession(r && r.data && r.data.session);
    } catch (e) { await cloudSession(null); }
    try { await authFromLink(hadSession); } catch (e) {}
  }
  // finish what an account email link started, then tidy the address so a reload does not repeat it
  function cleanAuthLink() {
    try {
      const u = new URL(location.href);
      ['token_hash', 'type', 'code', 'error', 'error_code', 'error_description'].forEach((k) => u.searchParams.delete(k));
      const h = (u.hash || '').slice(1);
      if (h.indexOf('error') >= 0 || h.indexOf('access_token') >= 0) u.hash = HERO.on ? '#home' : tabHash(TAB);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) {}
    AUTHLINK.done = true;
  }
  async function authFromLink(hadSession) {
    const L = AUTHLINK;
    if (L.tokens) { setTimeout(cleanAuthLink, 300); if (!L.err) return; }
    if (!L.th && !L.code && !L.err) return;
    cleanAuthLink();
    if (L.err) {
      const expired = /expired|invalid/i.test(L.err) || /otp_expired/.test(L.errCode);
      openAuth(/recovery|password/i.test(L.err) ? 'forgot' : 'signin');
      authSay(expired ? 'That email link has expired or was already used. Links work once, for about an hour. Ask for a new one below.' : authErr(L.err));
      return;
    }
    if (L.th) {
      const type = ['recovery', 'email', 'signup', 'magiclink', 'invite', 'email_change'].indexOf(L.type) >= 0 ? L.type : 'email';
      const r = await CLOUD.sb.auth.verifyOtp({ token_hash: L.th, type });
      if (r && r.error) {
        openAuth(type === 'recovery' ? 'forgot' : 'signin');
        authSay(/expired|invalid/i.test(String(r.error.message)) ? 'That email link has expired or was already used. Links work once, for about an hour. Ask for a new one below.' : authErr(r.error));
        return;
      }
      await cloudSession(r && r.data && r.data.session);
      if (type === 'recovery') openAuth('reset');
      else flash(type === 'magiclink' || type === 'email' ? 'You are signed in. Welcome, ' + userName(CLOUD.user) + '!' : 'Email confirmed. Welcome, ' + userName(CLOUD.user) + '!');
      return;
    }
    // ?code= only finishes in the browser that asked for the email
    if (L.code && !hadSession && !(CLOUD.user)) {
      openAuth('signin');
      authSay('That link could not be finished in this browser. Open the email link in the same browser where you asked for it, or ask for a new one here.');
    }
  }
  async function cloudSession(session) {
    const u = session && session.user ? session.user : null;
    if (u && CLOUD.user && CLOUD.user.id === u.id && LIB.mode === 'cloud') return;
    CLOUD.user = u;
    if (!u) {
      LIB.mode = 'signedout';
      LIB.who = '';
      LIB.items = loadLocal();
      renderLib();
      return;
    }
    CLOUD.sent = '';
    LIB.who = u.email || '';
    LIB.mode = 'loading';
    renderLib();
    await cloudFetch();
  }
  // ---- Your progress in your account: ear-training scores, finished lessons and saved Studio melodies, kept as one private
  // row ("__progress") in the same table as the progressions, so nothing new has to be set up in Supabase ----
  const PROG_ID = '__progress';
  function progCollect() {
    let solos = [];
    try { solos = JSON.parse(localStorage.getItem('fretboard-solos') || '[]'); } catch (e) {}
    return { v: 1, ear: { stats: EAR.stats, lvl: EAR.lvl }, done: DONE, solos: Array.isArray(solos) ? solos.slice(-30) : [], updatedAt: Date.now() };
  }
  // the two copies joined: the longer answer history of each ear-training item, every finished lesson, every saved melody
  function progMerge(a, b) {
    const out = { v: 1, ear: { stats: {}, lvl: Object.assign({}, (b.ear || {}).lvl || {}, (a.ear || {}).lvl || {}) }, done: {}, solos: [] };
    const sa = (a.ear || {}).stats || {}, sb = (b.ear || {}).stats || {};
    new Set(Object.keys(sa).concat(Object.keys(sb))).forEach((k) => { const x = sa[k], y = sb[k]; out.ear.stats[k] = !x ? y : !y ? x : ((y.h || '').length > (x.h || '').length ? y : x); });
    [a.done || {}, b.done || {}].forEach((d) => Object.keys(d).forEach((k) => { if (Number.isFinite(d[k])) out.done[k] = Math.min(out.done[k] || Infinity, d[k]); }));
    const seen = new Set();
    (b.solos || []).concat(a.solos || []).forEach((x) => { const key = JSON.stringify(x); if (!seen.has(key)) { seen.add(key); out.solos.push(x); } });
    out.solos = out.solos.slice(-30);
    return out;
  }
  function progApply(m) {
    EAR.stats = m.ear.stats; Object.assign(EAR.lvl, m.ear.lvl);
    DONE = m.done;
    try { localStorage.setItem('fretboard-ear', JSON.stringify({ lvl: EAR.lvl, stats: EAR.stats, dir: EAR.dir, mode: EAR.mode })); localStorage.setItem('fretboard-done', JSON.stringify(DONE)); localStorage.setItem('fretboard-solos', JSON.stringify(m.solos)); } catch (e) {}
    try { earRender(); paintDone(); renderImprov(); } catch (e) {}
  }
  let progT = 0;
  function progDirty() {
    if (!CLOUD.sb || !CLOUD.user || LIB.mode !== 'cloud') return;
    clearTimeout(progT);
    progT = setTimeout(progPush, 4000);
  }
  async function progPush() {
    if (!CLOUD.sb || !CLOUD.user) return;
    const data = progCollect();
    try { await CLOUD.sb.from('progressions').upsert({ user_id: CLOUD.user.id, id: PROG_ID, name: 'Progress', data, updated_at: new Date().toISOString() }, { onConflict: 'user_id,id' }); } catch (e) {}
  }
  async function cloudFetch() {
    try {
      const r = await CLOUD.sb.from('progressions').select('id,name,data,updated_at').order('updated_at', { ascending: false });
      if (r.error) throw r.error;
      LIB.mode = 'cloud';
      const prow = (r.data || []).find((row) => row.id === PROG_ID);
      try {
        const local = progCollect(), merged = progMerge(local, (prow && prow.data) || {});
        progApply(merged);
        const same = prow && JSON.stringify(Object.assign({}, prow.data, { updatedAt: 0 })) === JSON.stringify(Object.assign({}, merged, { updatedAt: 0 }));
        if (!same) progPush();
      } catch (e) {}
      LIB.items = (r.data || []).filter((row) => !String(row.id).startsWith('__')).map((row) => cleanItem(row.id, Object.assign({}, row.data, { name: row.name, updatedAt: Date.parse(row.updated_at) || 0 }))).filter(Boolean);
      renderLib();
    } catch (e) {
      LIB.mode = 'signedout';
      LIB.items = loadLocal();
      libSay('Signed in, but your saved progressions could not be loaded' + (e && e.message ? ' (' + e.message + ')' : '') + '. Saving in this browser for now.');
      renderLib();
    }
  }
  const cloudRow = (id, rec) => ({ user_id: CLOUD.user.id, id, name: rec.name, data: rec, updated_at: new Date(rec.updatedAt || Date.now()).toISOString() });
  // messages go to the box on the Progression page and to the account panel in the top bar
  const acctSay = (m) => { libSay(m); ['acctMsg', 'heroAcctMsg'].forEach((id) => { const el = $(id); if (el) el.textContent = m || ''; }); };
  async function cloudSignIn(kind, inputId) {
    if (!CLOUD.sb || CLOUD.busy) return;
    const back = location.origin + location.pathname;
    if (kind === 'google') {
      try { await CLOUD.sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: back } }); } catch (e) { acctSay('Google sign-in could not start. Try the email link instead.'); }
      return;
    }
    const inp = $(inputId || 'libEmail');
    const email = inp ? String(inp.value || '').trim() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { acctSay('Type your email address first.'); if (inp && inp.focus) inp.focus(); return; }
    CLOUD.busy = true;
    acctSay('Sending…');
    try {
      const r = await CLOUD.sb.auth.signInWithOtp({ email, options: { emailRedirectTo: back } });
      if (r && r.error) throw r.error;
      CLOUD.sent = email;
      acctSay('');
    } catch (e) {
      acctSay('The sign-in email could not be sent' + (e && e.message ? ' (' + e.message + ')' : '') + '. Wait a minute and try again.');
    }
    CLOUD.busy = false;
    renderLib();
  }
  async function cloudSignOut() {
    if (!CLOUD.sb) return;
    try { await CLOUD.sb.auth.signOut(); } catch (e) {}
    await cloudSession(null);
    libSay('Signed out. Your progressions stay safe in your account.');
  }
  // progressions saved in this browser before signing in can be copied into the account
  async function cloudCopyLocal() {
    const local = loadLocal().filter((x) => !LIB.items.some((y) => y.id === x.id));
    if (!local.length) return;
    try {
      const r = await CLOUD.sb.from('progressions').upsert(local.map((it) => cloudRow(it.id, it)), { onConflict: 'user_id,id' });
      if (r && r.error) throw r.error;
      libSay('Copied ' + local.length + ' progression' + (local.length === 1 ? '' : 's') + ' from this browser to your account.');
      await cloudFetch();
    } catch (e) {
      libSay('They could not be copied' + (e && e.message ? ' (' + e.message + ')' : '') + '. Nothing was changed.');
    }
  }
  // the account button in the top bar, and its panel
  function renderAcctTop() {
    try { renderHeroAcct(); } catch (e) {}
    const btn = $('acctBtn'), lbl = $('acctBtnLbl'), panel = $('acctPanel');
    if (!btn) return;
    btn.hidden = !CLOUD.cfg;
    if (!CLOUD.cfg) { if (panel) panel.hidden = true; return; }
    const signedIn = LIB.mode === 'cloud' && !!CLOUD.user;
    const who = signedIn ? userName(CLOUD.user) : '';
    if (lbl) lbl.textContent = signedIn ? (who.length > 14 ? who.slice(0, 13) + '…' : who) : 'Sign in';
    if (btn.classList) btn.classList.toggle('in', signedIn);
    btn.title = signedIn ? 'Signed in as ' + (CLOUD.user.email || '') : 'Sign in to keep your progressions, ear-training scores, finished lessons and melodies on every device';
    if (!panel || panel.hidden) return;
    if (signedIn) {
      panel.innerHTML = `<h3>${esc(userName(CLOUD.user))}</h3><p>Signed in as <b>${esc(CLOUD.user.email || 'you')}</b>. You stay signed in on this device until you sign out. Your saved progressions, ear-training scores, finished lessons and Studio melodies are in your account, on every device.</p>`
        + `<div class="acctacts"><button type="button" class="tapbtn strong" data-acctp="mine">My progressions</button><button type="button" class="tapbtn" data-acct="out">Sign out</button></div><p class="acctmsg" id="acctMsg"></p>`;
    } else panel.hidden = true;
  }
  /* ==================== The account screen: sign in, create a Fretboard account, Google, forgotten passwords ==================== */
  const AUTH = { view: 'signin', msg: '', kind: '', busy: false, email: '', name: '', showPw: false, checkText: '', resendType: '', lastFocus: null };
  const G_LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  // the name to greet someone by: the one they gave, or Google's, or the start of their email
  const userName = (u) => { if (!u) return ''; const m = u.user_metadata || {}; return String(m.full_name || m.name || (u.email || '').split('@')[0] || 'you').trim(); };
  // where links in emails (and Google) bring people back to: the page they were on
  const authBack = () => location.origin + location.pathname;   // plain address: the sign-in arrives after a # (implicit flow)
  // Supabase's messages, said plainly
  function authErr(e) {
    const m = String((e && (e.message || e.error_description)) || e || '');
    if (/invalid login credentials/i.test(m)) return 'That email and password don’t match. Check them, or use “Forgot password?”.';
    if (/email not confirmed/i.test(m)) return 'Your account is waiting for you to confirm your email. Open the link we sent you (look in spam too).';
    if (/already registered|already exists/i.test(m)) return 'There is already an account with this email. Sign in instead.';
    if (/rate limit|too many|security purposes/i.test(m)) return 'Too many tries in a short time. Wait a minute and try again.';
    if (/password should be|weak password|at least/i.test(m)) return 'Choose a longer password: at least 8 characters.';
    if (/provider is not enabled|unsupported provider/i.test(m)) return 'Google sign-in is not switched on yet. Use your email and a password for now.';
    if (/network|failed to fetch/i.test(m)) return 'The account service could not be reached. Check your internet connection and try again.';
    return m ? 'Something went wrong: ' + m : 'Something went wrong. Try again.';
  }
  const authOpen = () => { const w = $('authWrap'); return !!(w && !w.hidden); };
  function openAuth(view) {
    const w = $('authWrap');
    if (!w || !CLOUD.cfg) return;
    try { openAcct(false); openShare(false); openGuide(false); closeInfo(); } catch (e) {}
    AUTH.view = view || 'signin'; AUTH.msg = ''; AUTH.kind = ''; AUTH.showPw = false; AUTH.busy = false;
    if (!authOpen()) AUTH.lastFocus = document.activeElement;
    w.hidden = false;
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    renderAuth();
  }
  function closeAuth() {
    const w = $('authWrap');
    if (!w || w.hidden) return;
    w.hidden = true;
    try { document.documentElement.style.overflow = ''; } catch (e) {}
    try { if (AUTH.lastFocus && AUTH.lastFocus.focus) AUTH.lastFocus.focus(); } catch (e) {}
  }
  function authSay(msg, kind) {
    AUTH.msg = msg || ''; AUTH.kind = kind || 'err';
    const el = $('authMsg');
    if (el) { el.textContent = AUTH.msg; el.className = 'auth-msg ' + AUTH.kind; el.hidden = !AUTH.msg; }
  }
  function renderAuth() {
    const card = $('authCard');
    if (!card) return;
    const v = AUTH.view, google = !!(CLOUD.cfg && CLOUD.cfg.google);
    const field = (id, label, type, ac, extra) => `<label class="auth-field"><span>${label}</span>${type === 'password'
      ? `<div class="auth-pw"><input id="${id}" type="${AUTH.showPw ? 'text' : 'password'}" autocomplete="${ac}" ${extra || ''}><button type="button" data-auth="showpw" aria-label="${AUTH.showPw ? 'Hide password' : 'Show password'}">${AUTH.showPw ? 'Hide' : 'Show'}</button></div>`
      : `<input id="${id}" type="${type}" autocomplete="${ac}" ${extra || ''}>`}</label>`;
    const gBtn = google ? `<button type="button" class="auth-google" data-auth="google">${G_LOGO}Continue with Google</button><div class="auth-or">or</div>` : '';
    const msg = `<p class="auth-msg ${AUTH.kind}" id="authMsg" role="alert"${AUTH.msg ? '' : ' hidden'}>${esc(AUTH.msg)}</p>`;
    const head = (t, lead) => `<button type="button" class="auth-x" data-auth="close" aria-label="Close">×</button><div class="auth-brand"><i aria-hidden="true">♪</i>Fretboard Theory Library</div><h2 id="authTitle">${t}</h2>${lead ? `<p class="auth-lead">${lead}</p>` : ''}`;
    const tabs = `<div class="auth-tabs" role="tablist"><button type="button" role="tab" data-auth="tab:signin" aria-selected="${v === 'signin'}">Sign in</button><button type="button" role="tab" data-auth="tab:signup" aria-selected="${v === 'signup'}">Create account</button></div>`;
    const busy = AUTH.busy ? ' disabled' : '';
    let h = '';
    if (v === 'signin') {
      h = head('Welcome back', 'Sign in to open your saved chord progressions on any device.') + tabs + gBtn
        + `<form class="auth-form" data-authform="signin" novalidate>${field('authEmail', 'Email', 'email', 'email', `value="${esc(AUTH.email)}" required`)}${field('authPw', 'Password', 'password', 'current-password', 'required')}`
        + `<div class="auth-row"><span></span><button type="button" class="auth-link" data-auth="view:forgot">Forgot password?</button></div>${msg}`
        + `<button type="submit" class="auth-submit"${busy}>${AUTH.busy ? 'Signing in…' : 'Sign in'}</button></form>`
        + `<p class="auth-foot">New here? <button type="button" class="auth-link" data-auth="tab:signup">Create a free account</button></p>`
        + `<p class="auth-foot"><button type="button" class="auth-link" data-auth="view:magic">Email me a sign-in link instead</button></p>`;
    } else if (v === 'signup') {
      h = head('Create your Fretboard account', 'Free. Save your chord progressions and open them on your phone, laptop or any device.') + tabs + gBtn
        + `<form class="auth-form" data-authform="signup" novalidate>${field('authName', 'Name', 'text', 'name', `value="${esc(AUTH.name)}" maxlength="60" placeholder="What should we call you?"`)}${field('authEmail', 'Email', 'email', 'email', `value="${esc(AUTH.email)}" required`)}${field('authPw', 'Password', 'password', 'new-password', 'required minlength="8"')}`
        + `<p class="auth-hint">At least 8 characters. A short sentence you will remember works well.</p>${msg}`
        + `<button type="submit" class="auth-submit"${busy}>${AUTH.busy ? 'Creating your account…' : 'Create account'}</button></form>`
        + `<p class="auth-hint" style="text-align:center">We only use your email to sign you in and keep your saved progressions. Nothing is shared.</p>`
        + `<p class="auth-foot">Already have an account? <button type="button" class="auth-link" data-auth="tab:signin">Sign in</button></p>`;
    } else if (v === 'forgot') {
      h = head('Reset your password', 'Enter your account email and we will send you a link to choose a new password.')
        + `<form class="auth-form" data-authform="forgot" novalidate>${field('authEmail', 'Email', 'email', 'email', `value="${esc(AUTH.email)}" required`)}${msg}<button type="submit" class="auth-submit"${busy}>${AUTH.busy ? 'Sending…' : 'Send reset link'}</button></form>`
        + `<p class="auth-foot"><button type="button" class="auth-link" data-auth="tab:signin">Back to sign in</button></p>`;
    } else if (v === 'magic') {
      h = head('Sign in with an email link', 'No password needed: we email you a link that signs you in.')
        + `<form class="auth-form" data-authform="magic" novalidate>${field('authEmail', 'Email', 'email', 'email', `value="${esc(AUTH.email)}" required`)}${msg}<button type="submit" class="auth-submit"${busy}>${AUTH.busy ? 'Sending…' : 'Email me a sign-in link'}</button></form>`
        + `<p class="auth-foot"><button type="button" class="auth-link" data-auth="tab:signin">Back to sign in with a password</button></p>`;
    } else if (v === 'reset') {
      h = head('Choose a new password', 'You followed a password reset link. Pick a new password for ' + esc((CLOUD.user && CLOUD.user.email) || 'your account') + '.')
        + `<form class="auth-form" data-authform="reset" novalidate>${field('authPw', 'New password', 'password', 'new-password', 'required minlength="8"')}${field('authPw2', 'Type it again', 'password', 'new-password', 'required minlength="8"')}${msg}<button type="submit" class="auth-submit"${busy}>${AUTH.busy ? 'Saving…' : 'Save new password'}</button></form>`;
    } else if (v === 'check') {
      h = head('Check your email', '') + `<div class="auth-check"><div class="big" aria-hidden="true">✉️</div><p class="auth-lead" style="margin:0">${AUTH.checkText}</p><p class="auth-hint">It can take a minute. Look in your spam folder too.</p>${msg}`
        + (AUTH.resendType ? `<button type="button" class="auth-link" data-auth="resend">Send the email again</button>` : '') + `<button type="button" class="auth-link" data-auth="tab:signin">Back to sign in</button></div>`;
    }
    card.innerHTML = h;
    const f = card.querySelector('[data-authform]');
    if (f && f.addEventListener) f.addEventListener('submit', (e) => { e.preventDefault(); authSubmit(f.getAttribute('data-authform')); });
    setTimeout(() => {
      const first = card.querySelector(v === 'signup' ? '#authName' : v === 'reset' ? '#authPw' : AUTH.email && v === 'signin' ? '#authPw' : '#authEmail');
      try { if (first && first.focus) first.focus(); } catch (e) {}
    }, 30);
  }
  const authVal = (id) => { const el = $(id); return el ? String(el.value || '') : ''; };
  const okEmail = (m) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m);
  async function authSubmit(kind) {
    if (AUTH.busy || !CLOUD.sb) return;
    const email = authVal('authEmail').trim(), pw = authVal('authPw');
    if (kind !== 'reset') AUTH.email = email;
    if (kind === 'signup') AUTH.name = authVal('authName').trim();
    if (kind !== 'reset' && !okEmail(email)) { authSay('Type your email address, like name@example.com.'); return; }
    if (kind === 'signin' && !pw) { authSay('Type your password.'); return; }
    if ((kind === 'signup' || kind === 'reset') && pw.length < 8) { authSay('Choose a password with at least 8 characters.'); return; }
    if (kind === 'reset' && pw !== authVal('authPw2')) { authSay('The two passwords are not the same. Type them again.'); return; }
    const pw2 = authVal('authPw2');
    AUTH.busy = true; AUTH.msg = ''; renderAuth();
    // the form was redrawn: put the typed passwords back while it works
    const p1 = $('authPw'); if (p1) p1.value = pw; const p2 = $('authPw2'); if (p2) p2.value = pw2;
    try {
      if (kind === 'signin') {
        const r = await CLOUD.sb.auth.signInWithPassword({ email, password: pw });
        if (r.error) throw r.error;
        AUTH.busy = false; closeAuth(); flash('Welcome back, ' + userName(r.data && r.data.user));
        return;
      }
      if (kind === 'signup') {
        const r = await CLOUD.sb.auth.signUp({ email, password: pw, options: { data: { full_name: AUTH.name || email.split('@')[0] }, emailRedirectTo: authBack() } });
        if (r.error) throw r.error;
        const d = r.data || {};
        AUTH.busy = false;
        if (d.session) { closeAuth(); flash('Welcome, ' + userName(d.user) + '! Your account is ready.'); return; }
        // an email that already has an account comes back with no identities (Supabase hides it on purpose)
        if (d.user && Array.isArray(d.user.identities) && d.user.identities.length === 0) { AUTH.view = 'signin'; renderAuth(); authSay('There is already an account with this email. Sign in, or use “Forgot password?”.'); return; }
        AUTH.view = 'check'; AUTH.resendType = 'signup';
        AUTH.checkText = `We sent a link to <b>${esc(email)}</b>. Open it to confirm your email and your account is ready: you will come back here signed in.`;
        renderAuth(); return;
      }
      if (kind === 'forgot') {
        const r = await CLOUD.sb.auth.resetPasswordForEmail(email, { redirectTo: authBack() });
        if (r && r.error) throw r.error;
        AUTH.busy = false; AUTH.view = 'check'; AUTH.resendType = '';
        AUTH.checkText = `If <b>${esc(email)}</b> has an account, a link to choose a new password is on its way.`;
        renderAuth(); return;
      }
      if (kind === 'magic') {
        const r = await CLOUD.sb.auth.signInWithOtp({ email, options: { emailRedirectTo: authBack() } });
        if (r && r.error) throw r.error;
        AUTH.busy = false; AUTH.view = 'check'; AUTH.resendType = '';
        AUTH.checkText = `We sent a sign-in link to <b>${esc(email)}</b>. Open it on this device to finish signing in.`;
        renderAuth(); return;
      }
      if (kind === 'reset') {
        const r = await CLOUD.sb.auth.updateUser({ password: pw });
        if (r && r.error) throw r.error;
        AUTH.busy = false; closeAuth(); flash('Your new password is saved');
        return;
      }
    } catch (e) {
      AUTH.busy = false; renderAuth();
      const q1 = $('authPw'); if (q1) q1.value = pw; const q2 = $('authPw2'); if (q2) q2.value = pw2;
      authSay(authErr(e));
    }
  }
  async function authGoogle() {
    if (!CLOUD.sb) return;
    try {
      const r = await CLOUD.sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: authBack() } });
      if (r && r.error) throw r.error;
    } catch (e) { if (!authOpen()) openAuth('signin'); authSay(authErr(e)); }
  }
  async function authResend() {
    if (!CLOUD.sb || !AUTH.email) return;
    try {
      const r = await CLOUD.sb.auth.resend({ type: 'signup', email: AUTH.email, options: { emailRedirectTo: authBack() } });
      if (r && r.error) throw r.error;
      authSay('Sent again. Give it a minute.', 'ok');
    } catch (e) { authSay(authErr(e)); }
  }
  function authClick(t) {
    const wrap = $('authWrap');
    if (!wrap || wrap.hidden) {
      const o = t.closest('[data-authopen]');
      if (o) { openAuth(o.getAttribute('data-authopen')); return true; }
      return false;
    }
    if (t === wrap) { closeAuth(); return true; }   // the dark area around the card
    const b = t.closest('[data-auth]');
    if (!b) return !!t.closest('#authWrap');
    const a = b.getAttribute('data-auth');
    const keep = () => { const e1 = $('authEmail'); if (e1) AUTH.email = e1.value.trim(); const n1 = $('authName'); if (n1) AUTH.name = n1.value.trim(); };
    if (a === 'close') closeAuth();
    else if (a === 'google') authGoogle();
    else if (a === 'showpw') { const pw = authVal('authPw'), pw2 = authVal('authPw2'); keep(); AUTH.showPw = !AUTH.showPw; renderAuth(); const p1 = $('authPw'); if (p1) p1.value = pw; const p2 = $('authPw2'); if (p2) p2.value = pw2; }
    else if (a === 'resend') authResend();
    else if (a.indexOf('tab:') === 0 || a.indexOf('view:') === 0) { keep(); AUTH.view = a.split(':')[1]; AUTH.msg = ''; renderAuth(); }
    return true;
  }
  function renderHeroAcct() {
    const box = $('heroAcct');
    if (!box) return;
    box.hidden = !CLOUD.cfg;
    if (!CLOUD.cfg) return;
    const signedIn = LIB.mode === 'cloud' && !!CLOUD.user;
    const keep = $('heroEmail') ? $('heroEmail').value : '';
    if (signedIn) {
      box.innerHTML = `<p><b>Welcome back, ${esc(userName(CLOUD.user))}.</b> The chord progressions you save are kept in your account, on every device you sign in on.</p><div class="hacctbtns"><button type="button" class="tapbtn strong" data-hero="progression">Open my progressions</button><button type="button" class="tapbtn" data-acct="out">Sign out</button></div>`;
    } else if (LIB.mode === 'loading') {
      box.innerHTML = '<p>Checking your account…</p>';
    } else {
      box.innerHTML = `<p><b>Create a free Fretboard account to keep your chord progressions.</b> Everything you save is stored in your account, so it is there on your phone, your laptop and any other device, and you stay signed in.</p>`
        + `<div class="hacctbtns"><button type="button" class="tapbtn strong" data-authopen="signup">Create free account</button><button type="button" class="tapbtn" data-authopen="signin">Sign in</button>`
        + (CLOUD.cfg.google ? `<button type="button" class="auth-google" data-authopen-google="1">${G_LOGO}Continue with Google</button>` : '') + `</div>`;
    }
  }
  function openAcct(open) {
    const p = $('acctPanel'), b = $('acctBtn');
    if (!p || !b) return;
    p.hidden = !open;
    b.setAttribute('aria-expanded', String(!!open));
    if (open) {
      try { closeInfo(); openGuide(false); openShare(false); } catch (e) {}
      renderAcctTop();
      setTimeout(() => { const inp = $('acctEmail'); if (inp && inp.focus) inp.focus(); }, 30);
    }
  }
  function acctTopClick(t) {
    if (t.closest('#acctBtn')) { if (LIB.mode === 'cloud' && CLOUD.user) openAcct($('acctPanel').hidden); else openAuth('signin'); return true; }
    if (t.closest('[data-acctp="mine"]')) {
      openAcct(false);
      try {
        if (LAYOUT === 'tabs' && PAGE !== 'chords') setPage('chords');
        const sec = document.querySelector('details[data-sec="saved"]');
        if (sec) { sec.open = true; const up = sec.parentElement && sec.parentElement.closest('details'); if (up) up.open = true; setTimeout(() => { try { sec.scrollIntoView({ behavior: calmMotion() ? 'auto' : 'smooth', block: 'start' }); } catch (e) {} }, 60); }
      } catch (e) {}
      return true;
    }
    const p = $('acctPanel');
    if (p && !p.hidden && !t.closest('#acctPanel') && !t.closest('[data-acct]')) openAcct(false);
    return false;
  }
  function renderAcct() {
    try { renderAcctTop(); } catch (e) {}
    const box = $('libAcct');
    if (!box) return;
    box.hidden = !CLOUD.cfg;
    if (!CLOUD.cfg) return;
    if (LIB.mode === 'cloud' && CLOUD.user) {
      const extra = loadLocal().filter((x) => !LIB.items.some((y) => y.id === x.id)).length;
      box.innerHTML = `<div class="acctrow"><span class="acctwho">Signed in as <b>${esc(userName(CLOUD.user))}</b> (${esc(CLOUD.user.email || '')})</span><button type="button" class="tapbtn" data-acct="out">Sign out</button></div>`
        + (extra ? `<div class="acctrow"><span>${extra} progression${extra === 1 ? ' is' : 's are'} saved only in this browser.</span><button type="button" class="tapbtn strong" data-acct="copy">Copy to my account</button></div>` : '');
    } else if (LIB.mode !== 'loading') {
      box.innerHTML = `<div class="acctrow"><span>Sign in to keep your progressions, ear-training scores, finished lessons and saved melodies in your account, on any device.</span><button type="button" class="tapbtn strong" data-authopen="signin">Sign in</button><button type="button" class="tapbtn" data-authopen="signup">Create account</button></div>`;
    } else box.innerHTML = '';
  }
  function acctClick(t) {
    const b = t.closest('[data-acct]');
    if (!b) return false;
    const a = b.dataset.acct;
    if (a === 'email:acctEmail') cloudSignIn('email', 'acctEmail');
    else if (a === 'email:heroEmail') cloudSignIn('email', 'heroEmail');
    else if (a === 'email') cloudSignIn('email');
    else if (a === 'google') cloudSignIn('google');
    else if (a === 'out') cloudSignOut();
    else if (a === 'copy') cloudCopyLocal();
    else if (a === 'again') { CLOUD.sent = ''; renderLib(); }
    return true;
  }
  async function initLib() {
    const cfg = window.FRETBOARD_CONFIG || {};
    if (!(cfg.supabaseUrl && cfg.supabaseAnonKey)) AUTHLINK.done = true;
    const inClaude = !!(window.claude && window.claude.use);
    if (!inClaude && cfg.supabaseUrl && cfg.supabaseAnonKey) { initCloud(cfg); return; }
    let db = null, user = null;
    try {
      if (window.claude && window.claude.use) [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    } catch (e) {}
    let uid = null;
    try { uid = user ? await user.id() : null; } catch (e) {}
    if (!db || !uid) { useBrowser(''); return; }
    LIB.db = db;
    LIB.uid = uid;
    try { LIB.who = (await user.me()).name || ''; } catch (e) {}
    // wait at most 10 s for the first answer, then fall back to this browser
    const timer = setTimeout(() => { if (LIB.mode === 'loading') useBrowser('Your saved progressions could not be loaded right now, so this list uses this browser only.'); }, 10000);
    try {
      LIB.unsub = libCol().onSnapshot((snap) => {
        clearTimeout(timer);
        LIB.mode = 'account';
        LIB.items = snap.docs.map((d) => cleanItem(d.id, d.data())).filter(Boolean);
        renderLib();
      }, () => { clearTimeout(timer); useBrowser('Your account storage is not available here, so progressions are saved in this browser only.'); });
    } catch (e) {
      clearTimeout(timer);
      useBrowser('Your account storage is not available here, so progressions are saved in this browser only.');
    }
  }
  function libSummary(it) {
    const names = it.slots.map((s) => s.name);
    return (names.length > 8 ? names.slice(0, 8).join(' · ') + ' …' : names.join(' · ')) + ' · ' + it.bpm + ' BPM';
  }
  function renderLib() {
    const st = $('libStatus');
    if (!st) return;
    st.textContent = LIB.mode === 'loading' ? 'Loading your saved progressions…'
      : LIB.mode === 'account' ? 'Saved to your Claude account' + (LIB.who ? ' (' + LIB.who + ')' : '') + '. Only you can see them, on any device.'
      : LIB.mode === 'cloud' ? 'Saved to your account. Only you can see them, on any device.'
      : LIB.mode === 'signedout' ? 'Saved in this browser for now. Sign in to keep them in your account.'
      : CLOUD.cfg ? 'Saved in this browser only.' : 'Saved in this browser only. Open this page while signed in to Claude to keep them in your account.';
    st.className = 'libstatus ' + (LIB.mode === 'cloud' ? 'account' : LIB.mode);
    renderAcct();
    const cur = LIB.items.find((x) => x.id === LIB.current);
    if (!cur) LIB.current = null;
    $('libSave').textContent = cur ? 'Save changes' : 'Save';
    $('libSaveNew').hidden = !cur;
    $('libSave').disabled = !P.slots.length || LIB.mode === 'loading';
    $('libSaveNew').disabled = !P.slots.length || LIB.mode === 'loading';
    const ps = $('progSave');
    if (ps) { ps.textContent = cur ? 'Save changes' : 'Save progression'; ps.disabled = !P.slots.length || LIB.mode === 'loading'; }
    const items = LIB.items.slice().sort((a, b) => b.updatedAt - a.updatedAt);
    $('secSavedSum').textContent = LIB.mode === 'loading' ? '' : items.length + ' saved' + (LIB.mode === 'account' || LIB.mode === 'cloud' ? ' in your account' : ' in this browser');
    $('myProgList').innerHTML = items.length
      ? items.map((it) => `<li class="libitem${it.id === LIB.current ? ' cur' : ''}"><div class="libinfo"><b>${esc(it.name)}</b><small>${esc(libSummary(it))}</small></div>`
        + `<button type="button" class="tapbtn" data-libload="${esc(it.id)}">${it.id === LIB.current ? 'Reload' : 'Open'}</button>`
        + `<button type="button" class="tapbtn${LIB.armed === it.id ? ' danger' : ''}" data-libdel="${esc(it.id)}">${LIB.armed === it.id ? 'Delete?' : 'Delete'}</button></li>`).join('')
      : (LIB.mode === 'loading' ? '' : '<li class="libempty">No saved progressions yet. Build one below, give it a name and press Save.</li>');
  }
  async function libSave(asNew) {
    if (!P.slots.length) { libSay('Add some chords first.'); return; }
    const typed = $('libName').value.trim();
    const name = (typed || P.slots.map((s) => s.name).join(' – ')).slice(0, 60);
    const id = (!asNew && LIB.current) || 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const rec = { name, slots: JSON.parse(JSON.stringify(P.slots)), bpm: P.bpm, speed: P.speed, style: P.style, loop: P.loop, click: P.click, customs: JSON.parse(JSON.stringify(P.customs)), updatedAt: Date.now() };
    if (LIB.mode === 'cloud') {
      $('libSave').disabled = true;
      try {
        const r = await CLOUD.sb.from('progressions').upsert(cloudRow(id, rec), { onConflict: 'user_id,id' });
        if (r && r.error) throw r.error;
        const it = cleanItem(id, rec);
        if (it) LIB.items = LIB.items.filter((x) => x.id !== id).concat([it]);
        LIB.current = id;
        $('libName').value = name;
        libSay('Saved “' + name + '” to your account.');
      } catch (e) {
        libSay('Could not save to your account' + (e && e.message ? ' (' + e.message + ')' : '') + '. Nothing was changed; try again in a moment.');
      }
      renderLib();
      return;
    }
    if (LIB.mode === 'account') {
      $('libSave').disabled = true;
      try {
        await libCol().doc(id).set(rec);
        // show it right away; the live list confirms it a moment later
        const it = cleanItem(id, rec);
        if (it) LIB.items = LIB.items.filter((x) => x.id !== id).concat([it]);
        LIB.current = id;
        $('libName').value = name;
        libSay('Saved “' + name + '” to your account.');
      } catch (e) {
        libSay('Could not save to your account' + (e && e.code ? ' (' + e.code + ')' : '') + '. Nothing was changed; try again in a moment.');
      }
      renderLib();
      return;
    }
    const it = cleanItem(id, rec);
    LIB.items = LIB.items.filter((x) => x.id !== id).concat([it]);
    if (!saveLocal()) { libSay('This browser would not store it (private window or blocked storage).'); return; }
    LIB.current = id;
    $('libName').value = name;
    libSay('Saved “' + name + '” in this browser.');
    renderLib();
  }
  function libLoad(id) {
    const it = LIB.items.find((x) => x.id === id);
    if (!it) return;
    stopProg();
    // bring along the patterns it uses, keeping the ones already here
    (it.customs || []).forEach((r) => { const at = P.customs.findIndex((x) => x.id === r.id); if (at >= 0) P.customs[at] = r; else if (P.customs.length < 40) P.customs.push(r); });
    syncCustoms();
    P.slots = it.slots.map((s) => JSON.parse(JSON.stringify(s)));
    Object.assign(P, { bpm: it.bpm, speed: it.speed, style: it.style, loop: it.loop, click: it.click });
    LIB.current = id;
    LIB.armed = null;
    $('libName').value = it.name;
    saveProg();
    renderProg();
    renderLib();
    libSay('Opened “' + it.name + '”. Changes are not kept until you press Save changes.');
  }
  async function libDelete(id) {
    const it = LIB.items.find((x) => x.id === id);
    if (!it) return;
    if (LIB.armed !== id) {
      // no pop-up dialogs here, so the button asks a second time
      LIB.armed = id;
      renderLib();
      setTimeout(() => { if (LIB.armed === id) { LIB.armed = null; renderLib(); } }, 3000);
      return;
    }
    LIB.armed = null;
    if (LIB.mode === 'cloud') {
      try {
        const r = await CLOUD.sb.from('progressions').delete().eq('id', id);
        if (r && r.error) throw r.error;
        LIB.items = LIB.items.filter((x) => x.id !== id);
        libSay('Deleted “' + it.name + '”.');
      } catch (e) { libSay('Could not delete it' + (e && e.message ? ' (' + e.message + ')' : '') + '.'); }
    } else if (LIB.mode === 'account') {
      try { await libCol().doc(id).delete(); libSay('Deleted “' + it.name + '”.'); } catch (e) { libSay('Could not delete it' + (e && e.code ? ' (' + e.code + ')' : '') + '.'); }
    } else {
      LIB.items = LIB.items.filter((x) => x.id !== id);
      saveLocal();
      libSay('Deleted “' + it.name + '”.');
    }
    if (LIB.current === id) LIB.current = null;
    renderLib();
  }


  /* ---------- Guide: (i) notes, step-by-step tours, Learning mode, and the effects setting ---------- */
  const INFO = {
    library: { t: 'The library', tour: 'fretboard', b: '<p>Everything you can show on the neck, in groups:</p><ul><li><b>Scales</b>: the set of notes a song is built from. Major is usually heard as bright, minor as darker or sadder.</li><li><b>Modes</b>: the major scale started from a different note, each with its own mood.</li><li><b>Dominant scales</b>: scales that fit 7th chords such as G7.</li><li><b>Arpeggios</b>: the notes of one chord played one at a time.</li><li><b>Diatonic arpeggios</b>: the chords of a key, as arpeggios.</li><li><b>Drop 2 and Drop 3</b>: jazz-style four-note chord shapes.</li></ul><p>Type in the search box to find one fast.</p>' },
    compare: { t: 'Compare two scales', b: '<p>Open <b>Explore → Compare scales</b> and tick two scales in the list (click, or Shift-click). At most two can be ticked: untick one to pick another. The first one ticked goes on the top fretboard, the second on the fretboard right under it, over the same frets, so you can read straight down from one to the other.</p><p><b>Blue</b> notes are in both scales. <b>Cream</b> notes are only in the scale on that neck. Home notes are amber.</p><p><b>Same key</b> (C major and C minor) shows what changes: E, A and B drop one fret to E♭, A♭ and B♭. <b>Same notes</b> (C major and A minor) shows two scales with every note in common and a different home.</p><p><b>Where on the neck</b> lights up one pattern on both necks; on a phone, swipe either neck and the other follows. <b>One neck, combined</b> puts both scales on one neck: notes only in the second scale are rings.</p><p>To improvise between them, keep to the blue notes, then lean on the cream ones of whichever scale the music is in. <b>Hear both</b> plays one, then the other; <b>Swap them</b> puts the second on top.</p>' },
    keyopts: { t: 'Key and display', tour: 'fretboard', b: '<p>The <b>key</b> is the home note. Pick C and the scale starts on C.</p><p><b>Labels</b>: Notes shows letter names. Intervals shows each note’s job: 1 is the root (home), 3 gives major or minor colour, 5 is the strong partner, and so on.</p><p><b>Flats or sharps</b>: the same notes can be named two ways (D♯ = E♭). Keys usually use one or the other.</p><p><b>Pattern</b> shows one hand position at a time, the way guitarists learn scales.</p>' },
    board: { t: 'Reading the fretboard', tour: 'fretboard', b: '<p>The six lines are the strings, drawn the same way as guitar tab: high e at the top, low E at the bottom. Each box is a fret, and every fret is one semitone (a half step), the smallest step in Western music.</p><p><b>Amber dots</b> are the root (home note). <b>Blue dots</b> are the other notes. Tap any dot to hear it; press <b>Play</b> to hear the whole pattern while the notes light up.</p><p>At the 12th fret everything repeats an octave higher.</p><p><b>Pick notes</b> turns the neck into a note picker: tap any notes (as many as you like), hear them together, then send them to the <b>chord creator</b> with the exact frets you tapped, or add them straight to your progression. The lowest note you pick becomes the bass, so picking E under C–E–G gives C/E.</p>' },
    shapes: { t: 'Reading chord diagrams', b: '<p>A chord diagram is the neck standing up: strings run top to bottom, low E on the left. Dots show where your fingers go. <b>○</b> means play the string open, <b>×</b> means don’t play it. A bar across several strings is a <b>barre</b>: one finger presses them all. "5fr" means the diagram starts at the 5th fret.</p><p>The numbers under it are <b>tab</b>: the fret on each string, low E to high e.</p>' },
    chordsScale: { t: 'Chords from a scale', b: '<p>Every scale contains chords. Start on any note of the scale, skip one, take the next, skip one, take the next: that stack of notes is a chord.</p><p>The <b>Roman numerals</b> show where each chord sits in the key. Capital (I, IV, V) means major, small (ii, iii, vi) means minor, ° means diminished. Songs talk in numbers so they work in any key: "I–IV–V" is C–F–G in C and G–C–D in G.</p>' + romanLink() },
    circle: { t: 'The circle of fifths', tour: 'keys', b: '<p>The 12 keys arranged like a clock. Each step clockwise goes up five notes (a fifth) and adds one sharp; anticlockwise adds a flat.</p><p>Keys next to each other share six of their seven notes, so they sound related. The inner ring holds the <b>relative minor</b>: A minor uses the same notes as C major.</p><p>The shaded slice around your key holds its most-used chords: I, IV and V on the outside, ii, iii and vi inside. Tap any key to move there and hear its chord.</p>' + romanLink() },
    keychords: { t: 'Chords in a key', tour: 'keys', b: '<p>These seven chords use only the notes of the key, so they always fit together. Most songs use mainly these.</p><p><b>I</b> feels like home. <b>V</b> feels like it wants to go home. <b>IV</b> moves away. <b>vi</b> is the sad cousin of I. <b>ii</b> often leads to V.</p><p>Tap a chord to hear it and see its shapes; press <b>+</b> to add it to your progression.</p>' },
    secondary: { t: 'Secondary dominants', b: '<p>A dominant (V) chord pulls strongly to the chord a fifth below. A <b>secondary dominant</b> borrows that pull to point at another chord in the key: "V/vi" is the V chord of vi. In C, that is E or E7, which leads to Am.</p><p>Use one just before the chord it points to for a strong, surprising pull.</p>' },
    borrowed: { t: 'Borrowed chords', b: '<p>Chords taken from the key with the same tonic but the other mood (C minor inside C major). They add a darker or more dramatic colour. iv (Fm in C) and ♭VII (B♭ in C) are rock and pop favourites.</p>' },
    subs: { t: 'Substitutes', b: '<p>Chords that can stand in for others. The <b>Neapolitan</b> (♭II, from classical music) is a dramatic stand-in for ii or IV just before V. The <b>tritone substitute</b> (♭II7 in place of V7) is a jazz colour: the two chords share their 3rd and 7th. The leading-tone diminished chord (vii°) can replace V: it holds three of the four notes of V7.</p>' },
    scales: { t: 'Scales for this key', tour: 'keys', b: '<p>Scales you can improvise or write melodies with over the chords of this key.</p><p>The <b>modes</b> use exactly the same notes, so they all fit; what changes is which note feels like home. <b>Pentatonic</b> scales have five notes and are the easiest to improvise with. The <b>blues</b> scale adds the "blue note" for grit.</p>' },
    related: { t: 'Related keys', b: '<p>Keys that are close to this one, so songs often move between them: the <b>dominant</b> (one step clockwise on the circle), the <b>subdominant</b> (one step anticlockwise), and the <b>relative</b> major or minor (same notes, different home).</p>' },
    workspace: { t: 'The progression workspace', tour: 'progression', b: '<p>A <b>chord progression</b> is the order of chords in a song. Build one here: add chords with <b>+</b> anywhere, drag cards to reorder, set how many beats each chord lasts, choose a strumming pattern and press <b>Play</b> to hear it loop.</p><p>Not sure where to start? Pick one of the <b>Common progressions</b>.</p><p>Happy with it? <b>MIDI for your DAW</b> downloads the chords and a bass line as a MIDI file, with the tempo and chord names, to drag into Ableton, Logic, FL Studio or any other DAW.</p>' },
    next: { t: 'What comes next', tour: 'keys', b: '<p>Chords have jobs. <b>I</b> is home and feels at rest. <b>IV</b> and <b>ii</b> move away. <b>V</b> builds tension that wants to resolve back to I.</p><p>Many strong moves <b>fall a fifth</b>: one step anticlockwise on the circle (vi → ii → V → I). That is why the highlights so often sit right next to the chord you chose.</p><ul><li><b>Strong pull</b>: the move the ear expects, like V → I.</li><li><b>Common</b>: used all the time, like IV → I (the "amen" ending).</li><li><b>Colour</b>: a surprise or a borrowed flavour, like V → vi (the "deceptive" ending) or IV → iv.</li></ul><p>These are guides, not rules. If it sounds good, it is good.</p>' },
    listen: { t: 'Chord listener', tour: 'listen', b: '<p>Strum a chord on your guitar and the listener names it. The bars show how loudly each of the 12 notes is sounding; the lit ones are the notes of the chord it hears.</p><p>It also tells you the chord\u2019s number in your key (like <b>V</b> in C major), or that it is outside the key. <b>Show on the circle</b> opens it in the Key explorer with its next moves.</p><p><b>Upload a clip</b> reads a whole recording, like the chord track in a DAW or the Moises app, and guesses its key. Tap a chord to hear it, play the clip to follow along, then add the chords to your progression.</p><p>Tips: let each chord ring, keep the phone close, and keep background music and talking down. It knows major, minor, 7, maj7, m7, 9, maj9, m9, sus2, sus4, 7sus4, 6, m6, dim, dim7, m7♭5 and augmented chords, and slash chords such as C/E (see <b>Getting the chord right</b>).</p><p><b>Live listening</b> needs the microphone: allow it when your browser asks. If it was blocked, the listener tells you how to turn it back on.</p>' + romanLink() },
    analysis: { t: 'Progression analysis', wide: true, b: () => '<p>The site works out which <b>key</b> your chords belong to, then gives each chord its number (I, ii, V…) and its job: <b>Home</b> (I, vi, iii) rests, <b>Away</b> (IV, ii) moves off, <b>Tension</b> (V, vii°) wants to resolve.</p>' + svgJobs() + '<p>It names the <b>kind of progression</b> (a 2–5–1, the pop loop I–V–vi–IV, the Andalusian cadence…), points out <b>cadences</b> (how phrases end) and chords from outside the key, and suggests what could come next and which scales to improvise with.</p>' + romanLink() },
    lsacc: { t: 'Getting the chord right', b: '<p>The listener hears notes, not your fingers, so a few habits make it much more accurate:</p><ul>'
      + '<li><b>Let the chord ring</b> for a second. The first moment of a strum is mostly the pick; the name settles once the strings ring.</li>'
      + '<li><b>Strum all the strings of the shape</b>, and mute the ones that are not in it. The <b>lowest note</b> tells the listener the root: C and Am share notes, and so do Gsus4 and Csus2; the bass decides.</li>'
      + '<li><b>Tune your guitar.</b> It follows a guitar that is a little sharp or flat, but a string that is out on its own reads as a different note.</li>'
      + '<li><b>Quiet room, close to the microphone</b>, and no backing track playing.</li>'
      + '<li><b>9th chords</b> (C9, Cmaj9, Cm9) are named when the 3rd, the 7th and the 9th all ring clearly. A 9th chord without its 3rd sounds (and reads) like a sus2, and one without its 7th like an add9, which shows as the plain chord.</li>'
      + '<li><b>Diminished, augmented, 6th and 7sus4 chords</b> are named from which notes ring. Dim7 and augmented chords repeat every few frets (C°7 has the same notes as E♭°7), so the listener names them after your <b>lowest note</b>.</li>'
      + '<li><b>Slash chords</b> (C/E, D/F♯, A/B): when the bass note is not the chord\'s root and holds steady, the name shows it after a slash. Inversions are the hardest thing to hear, so if it shows plain C when you played C/E, the slash version is often among the other guesses to tap.</li>'
      + '<li>Just learning? Choose <b>Simple: major, minor, 7</b>. Fewer chord types means fewer look-alikes (a C will not turn into Cmaj7 or Csus2).</li>'
      + '<li>If it still names a chord wrong, tap one of the <b>other guesses</b> under the name. The listener remembers that correction for the rest of the session.</li></ul>' },
    fbcirc: { t: 'Where to go next', b: '<p>The small circle of fifths shows the key of the scale on the neck (the dark segment). The highlighted segments are the chords of this scale: tap one to show it on the neck, like the chord cards.</p><p>When a chord is chosen, the circle marks the chords that usually come next: <b>amber</b> is a strong pull (like V going home to I), <b>blue</b> a common move, and a dashed ring a colour, for a gentler or surprising turn. The same suggestions are listed under the circle.</p><p>Neighbours on the circle share most of their notes, so moving one step (to the V, the IV or the relative minor/major) sounds smooth. Tap any key outside the scale to move the neck there.</p>' },
    imkeys: { t: 'Keyboard shortcuts', xwide: true, b: () => {
      const mac = /Mac|iPhone|iPad/.test((navigator.platform || '') + ' ' + (navigator.userAgent || ''));
      const M = mac ? '⌘' : 'Ctrl', A = mac ? 'Option' : 'Alt';
      const k = (s) => s.split(' ').map((x) => '<kbd>' + x + '</kbd>').join('<span class="kbplus">+</span>');
      const tbl = (title, rows) => `<div><h4>${title}</h4><table>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table></div>`;
      return '<div class="kbsheet">'
        + tbl('Play and record', [[k('Space'), 'Play / stop'], [k('R'), 'Record your guitar (press again to stop)'], [k('Home'), 'Move the start point back to bar 1'], [k('L'), 'Loop on / off']])
        + tbl('Edit', [[k(M + ' Z'), 'Undo'], [k(M + ' Shift Z'), 'Redo'], [k(M + ' Y'), 'Redo (also)'], [k('Delete'), 'Delete the selected notes'], [k(M + ' A'), 'Select all notes'], [k('Esc'), 'Clear the selection'], [k(M + ' C'), 'Copy'], [k(M + ' X'), 'Cut'], [k(M + ' V'), 'Paste at the start point'], [k(M + ' D'), 'Duplicate right after itself']])
        + tbl('Move the selected notes', [[k('←') + ' / ' + k('→'), 'One grid step earlier or later'], [k('Shift ←') + ' / ' + k('→'), 'One bar'], [k('↑') + ' / ' + k('↓'), 'One scale note higher or lower'], [k('Shift ↑') + ' / ' + k('↓'), 'One octave']])
        + tbl('Tools and view', [[k('B'), 'Switch pencil / pointer'], [k('E'), 'Eraser'], [k('1') + ' ' + k('2') + ' ' + k('3') + ' ' + k('4'), 'Note length: shortest to longest'], [k('+') + ' ' + k('−'), 'Zoom in / out'], [k('?'), 'Show this list']])
        + tbl('Mouse', [['Click', 'Add a note (pencil)'], ['Click and drag right', 'Draw a longer note'], ['Drag a note', 'Move it (up or down changes the pitch)'], ['Drag its right edge', 'Make it longer or shorter'], ['Double-click a note', 'Delete it'], [k(A) + ' + drag', 'Copy the notes you drag'], [k('Shift') + ' + drag', 'Select a group with a box'], ['Click the chord ruler', 'Set where Play starts'], ['Drag in the velocity lane', 'Louder or softer'], ['Click a note name', 'Hear it']])
        + '</div>';
    } },
    scalemap: { t: 'The scale map', tour: 'studio', b: '<p>Every chord in your backing gets its own list of scales that fit it, best first. The labels say why:</p><ul><li><b>In the key</b>: the notes of the song\u2019s key, played from the chord\u2019s root. Chord-scale theory gives each chord of a major key its mode: I Ionian, ii Dorian, iii Phrygian, IV Lydian, V Mixolydian, vi Aeolian, vii Locrian. You never leave the key, so it always works.</li><li><b>Easy</b>: pentatonic scales and other safe choices. Pentatonics have no half steps, so nothing rubs.</li><li><b>Blues</b>: minor pentatonic or blues scale over a dominant 7th: the minor 3rd against the chord\u2019s major 3rd is the blues sound, on purpose.</li><li><b>Borrowed</b>: the chord comes from the parallel key (for example F minor in C major), so its notes do too.</li><li><b>Leads on</b>: a chord that pulls to the next one (like E7 going to A minor) takes that chord\u2019s harmonic minor.</li><li><b>Colour</b> and <b>Tension</b>: other scales that hold the chord\u2019s notes with a different flavour, or with extra tension that wants to resolve.</li></ul><p><b>On the neck</b>: <b>big amber dots</b> are the notes of the chord playing, the safest notes to land on, and the <b>amber square</b> is its root. <b>Small blue dots</b> are the other scale notes: pass through them. A <b>green ring</b> marks a note of the next chord (aim for it at the change), and a <b>white dot</b> at a corner shows a finger of your chord shape. The key above the neck switches the green rings and white dots on and off. The lit box is one hand position; pick another, or <b>All positions</b> for every note of the scale. <b>View</b> switches between a close-up of your hand position and the <b>whole fretboard</b> (all 22 frets, with the notes outside your position faded). Hover over any dot to read what it is. While the Studio plays, the map follows the bar that is sounding, and <b>each melody note lights up on the neck as it sounds</b>; <b>Hear the scale</b> and <b>Hear block</b> light their notes one by one too.</p><p><b>Building blocks</b>: pieces of the position (string pairs, low or high strings, only the chord notes) or your own block of tapped notes. Add one at the cursor; the cursor moves on, so the next block joins on. Change scale when the chord changes, or keep one scale across several chords: the map shows which notes change.</p><p><b>Into the next chord</b> shows the notes both chords share, where the chord\u2019s 3rd and 7th move (often a half step), and adds a short run that lands on a note of the next chord right on the change.</p><p>Sources: Open Music Theory (chord-scale theory, modal mixture), Gary Burton for Berklee Online (jazz scales), Yamaha (pentatonics, Dorian), Premier Guitar (mixing major and minor pentatonics), Berklee Online (guide tones).</p>' },
    imrec: { t: 'Record your guitar', b: '<p>Play single notes into your microphone and they appear in the Studio as notes you can edit, just like recording a guitar into a DAW in MIDI.</p><ul><li>Click the chord ruler to put the cursor where you want to start, then press <b>Record guitar</b>. After the count-in, play.</li><li><b>While recording, hear</b>: a click (a short tick with no pitch, so it is never mistaken for a note), the backing (wear headphones, or the microphone hears the backing too), or nothing.</li><li>Each note snaps to the grid (8ths or 16ths), so small timing slips are tidied up. Recording stops at the end of the backing, or press Stop.</li><li>It hears one note at a time: chords and notes left ringing under the next one can confuse it. Mute the strings you are not playing.</li><li><b>Replace notes where I play</b> clears what was there before; untick it to add a layer. Undo removes the whole take.</li></ul><p>It needs the microphone: allow it when your browser asks. If it was blocked, the Studio tells you how to turn it back on.</p>' },
    improv: { t: 'The Studio', tour: 'studio', b: '<p>A small <b>melody DAW</b> on top of a backing. <b>Use my progression</b> plays the chords from your Chords page, in their key, tempo and strumming pattern, and the roll follows when you change them. Pick a key, a scale and a backing (your own progression, a 12-bar blues or a famous progression), then:</p><ul><li><b>Pencil</b>: click to add a note, click and drag to draw a long one. <b>Drag</b> a note to move it (up or down changes the pitch), drag its <b>right edge</b> to resize, <b>double-click</b> to delete, <b>Alt/Option-drag</b> to copy. The <b>Pointer</b> (or Shift-drag) draws a box to select several notes. Click the chord ruler to set where Play starts; drag in the velocity lane to make notes louder or softer.</li><li><b>Keys</b>: Delete removes the selection, arrows move it (Shift: by a bar or an octave), Ctrl/Cmd+C, X, V, D copy, cut, paste (at the cursor) and duplicate, Ctrl/Cmd+Z undo, Shift+Ctrl/Cmd+Z redo, Ctrl/Cmd+A selects all, Space plays, B switches pencil/pointer. Click a note name on the left to hear it.</li><li><b>Ideas</b>: pick one (Three up, Question, Answer, Approach note…) and tap where it should start. It is built from the scale you chose, and its last note lands on a chord tone if that box is ticked.</li><li><b>Tinted rows</b> are the notes of the chord playing at that moment: the strongest notes to land on. Amber is the chord\'s root.</li><li><b>Suggest a start</b> fills empty bars with a question and an answer to edit.</li></ul><p><b>Tracks</b>: each part of your song has its own tab above the roll. Add a <b>Melody</b>, a <b>Bass</b> line or <b>Chords</b>, switch tabs to edit one at a time, and they all play together. Faint notes in the roll are your other tracks. The speaker on a tab mutes it; each track has its own name, volume and undo. On a bass or chords tab, <b>Suggest</b> writes a starting bass line or chords for every empty bar.</p><p>The Studio plays at the <b>song tempo</b>, the same one as the Progression and the strumming patterns.</p><p>Play loops it with the backing. Your melody also appears on the neck and as tab (copy it), and you can save it. <b>Record guitar</b> plays your own guitar into the roll, and the <b>Scale map</b> below shows which scales fit each chord and lets you build the melody from pieces of them.</p><p><b>MIDI for your DAW</b> downloads the melody, the chords and a bass line as a MIDI file, with the tempo, key and chord names, so you can sketch an idea here and finish it in Ableton, Logic, FL Studio or any other DAW.</p>' },
    tuner: { t: 'Guitar tuner', tour: 'listen', b: '<p>Press <b>Start tuner</b>, then play <b>one string at a time</b>, open (no fingers), and let it ring. The tuner finds which string it is and shows how far off it is.</p><ul><li>Needle <b>left</b> (♭): the string is too low. <b>Tighten</b> it (tune up) slowly.</li><li>Needle <b>right</b> (♯): too high. <b>Loosen</b> it a little, then come back up to the note (tuning up to a note holds better).</li><li><b>Green in the middle</b>: in tune. The string gets a ✓.</li></ul><p><b>Cents</b>: 100 cents is one fret, so 5 cents is a tiny nudge of the tuning peg.</p><p>Pick another <b>tuning</b> (Drop D, Open G, DADGAD…) from the list. Tap a string to lock the tuner to it, useful when a string is far off. <b>Hear the note</b> plays the note to tune to. The A = 440 setting is the standard reference; change it only to match a piano or a recording tuned differently.</p>' },
    trace: { t: 'What you played, on the neck', b: '<p>While the <b>Scale listener</b> is on, every note it hears is put on this fretboard. A guitar has the same note in several places, so the site looks at the whole run at once and picks the fingering a player would most likely use: staying in one hand position, stretching at most four or five frets, and moving along the neck only when the notes demand it. It then finds which pattern (and which copy of it on the neck) you were in.</p><p><b>Played a wrong note?</b> With <b>Tap a dot to: Remove it</b>, tap it and it is taken out, and the scale is worked out again without it (<b>Undo</b> puts it back). Switch to <b>Move it</b> to put a note on the string you really used.</p><p><b>Show on the Fretboard</b> (or <b>Show my pattern</b> next to a scale) opens the Fretboard page on that scale, at the pattern where you played, with your notes ringed in green.</p><p>Bigger dots are notes you played more often. The amber dot is the <b>home note</b> of the scale you compare with, faint dots are the notes of that scale you have not played yet, and a red dashed ring marks a note that is <b>not in that scale</b>.</p><p>Choose another scale under <b>Compare with</b> to check it against what you played. When every dot fits and nothing is ringed red, that is your scale. It is all saved on this device until you press Clear.</p>' },
    scalelisten: { t: 'Scale listener', tour: 'listen', b: '<p>Play a scale, a riff or a melody one note at a time. The listener hears each note, keeps count of which of the 12 notes you used, and lists the scales that contain them, best first.</p><p>The same notes can make different scales (C major and A minor share every note). What decides it is the <b>home note</b>, so start and end on the note that sounds like home.</p><p>Tap <b>Show on fretboard</b> to see the scale on the neck. Live listening needs the microphone (allow it when your browser asks); you can also upload a clip.</p>' },
    common: { t: 'Common progressions', tour: 'progression', wide: true, b: () => '<p>Chord orders used in thousands of songs, written in Roman numerals so they work in any key. Pick your key and chord type above them, press <b>Hear</b>, then <b>Add</b> them to your chords or <b>Use</b> one to replace your chords.</p><p><b>2–5–1 (ii–V–I)</b> is the most important: in C it is Dm → G → C. The ii chord sets up the V, and V pulls you home to I. In 7th chords (Dm7 → G7 → Cmaj7) it is the sound of jazz.</p>' + svg251() + '<p>Use the style chips to narrow the list. <b>J-pop and anime</b> lean on the <b>Royal road (王道進行, IV–V–iii–vi)</b>, which starts away from home and leans toward the sad vi, and on <b>丸サ (IVmaj7–III7–vi7)</b>, where III7, the secondary dominant of vi (V7/vi), pulls hard into vi. <b>C-pop</b> ballads love <b>4536251</b> and the Canon’s bass walking down. <b>K-pop</b> leans on the I–V–vi–IV loop and pushes into choruses with secondary dominants such as III7, the V of vi. <b>Gospel</b> turns IV minor (iv) for a sigh before home, and <b>rock</b> borrows ♭VII from Mixolydian.</p><p class="imsrc">Sources: <a href="https://en.wikipedia.org/wiki/Royal_road_progression" target="_blank" rel="noopener">Royal road progression</a> (IV–V–iii–vi and its full form IV–V–iii–vi–ii–V–I) · <a href="https://blog.flat.io/kpop-chord-progressions/" target="_blank" rel="noopener">Flat: K-pop chord progressions</a> · <a href="https://viva.pressbooks.pub/openmusictheory/chapter/modal-mixture/" target="_blank" rel="noopener">Open Music Theory: modal mixture</a> (iv, ♭VI, ♭VII).</p>' + romanLink() },
    playback: { t: 'Song tempo and playback', b: '<p>There is <b>one tempo for your song</b>: the Fretboard, the strumming patterns, the Progression, the Studio and the scale map all play at it. Change it in any station (or on the floating player) and every other station follows.</p><p><b>Tempo</b> is speed in beats per minute (BPM). 60 BPM is one beat a second; many pop songs sit between about 80 and 130. <b>Tap</b> the button in time to set it.</p><p><b>Speed</b> plays everything slower or faster while keeping your tempo setting: great for practising at half speed.</p><p><b>Click track</b> adds a metronome tick on each beat; the first beat of each bar is higher.</p>' },
    patterns: { t: 'Strumming and picking patterns', tour: 'patterns', b: '<p>The rhythm your strumming hand plays. Each box is a step in time: <b>1 & 2 &</b> are eighth notes, <b>1 e & a</b> are sixteenths.</p><p><b>↓</b> is a down-strum, <b>↑</b> an up-strum. <b>Faint arrows</b> are ghost (soft) strums. <b>×</b> is a muted strum: rest your fretting hand on the strings so they click instead of ringing. B and b are bass notes; • and 1–3 are single picked strings.</p><p>Make your own with <b>New pattern</b>, the strum pad, or your real guitar: press <b>Listen to my guitar</b> and strum, and the site writes down your pattern and takes your tempo.</p>' },
    find: { t: 'Chord names', b: '<p>How chord names work: the letter is the root. Nothing after it means <b>major</b> (happy). <b>m</b> is minor (sad). <b>7</b> adds a bluesy 7th. <b>maj7</b> is soft and jazzy. <b>m7</b> is mellow minor. <b>dim</b> (°) is tense, <b>aug</b> (+) is dreamy and unstable. <b>sus2</b> and <b>sus4</b> swap the 3rd for a more open sound. <b>m7♭5</b> (ø) is half-diminished, the ii chord of a minor key.</p>' },
    saved: { t: 'Saving progressions', b: '<p>Give your progression a name and press <b>Save</b>. When you are signed in, it goes to your account: only you can see it, and it is there on any device you sign in on. Otherwise it stays in this browser, and you can copy it to your account after signing in.</p><p>To sign in, use your email and password (or Google, when it is switched on). Forgot your password? The sign-in box can email you a reset link.</p>' },
    details: { t: 'Pattern details', b: '<p>The notes of what is on the neck, with their intervals. The <b>step pattern</b> shows the gaps between scale notes in semitones: the major scale is 2 2 1 2 2 2 1 (whole, whole, half, whole, whole, whole, half).</p>' },
    drop: { t: 'Drop 2 and Drop 3 voicings', b: '<p>Four-note chords spread across the strings the way jazz players use them. Take the chord’s notes stacked closely, then drop the 2nd (or 3rd) highest note down an octave: the shape becomes easy to finger. Choose a string set and an inversion (which note is in the bass).</p>' },
  };
  /* ---------- pictures for the theory notes: they follow the key you have chosen ---------- */
  const homeKeyNames = () => {
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    const T = ((S.hk % 12) + 12) % 12, minor = S.hm === 'minor';
    const pcs = keyScale(T, minor ? 'minor' : 'major');
    const q = minor ? ['m', '°', '', 'm', 'm', '', ''] : ['', 'm', 'm', '', '', 'm', '°'];
    const num = minor ? ['i', 'ii°', '♭III', 'iv', 'v', '♭VI', '♭VII'] : ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
    return { key: names[T] + (minor ? ' minor' : ' major'), minor, chords: pcs.map((pc, k) => ({ name: names[pc] + q[k], q: q[k], num: num[k], step: k + 1, note: names[pc] })) };
  };
  const QFILL = { '': 'var(--root-dot)', m: 'var(--dot)', '°': 'var(--muted)' };
  const QTEXT = { '': 'var(--root-fg)', m: 'var(--dot-fg)', '°': 'var(--panel)' };
  // the scale as a staircase: each step is a note of the key and the chord built on it
  function svgStair() {
    const k = homeKeyNames();
    let g = '';
    k.chords.forEach((c, i) => {
      const x = 4 + i * 47, h = 34 + i * 7, y = 120 - h;
      g += `<text x="${x + 21.5}" y="${y - 8}" text-anchor="middle" style="fill:var(--fg);font:700 15px var(--font-head, sans-serif)">${esc(c.num)}</text>`
        + `<rect x="${x}" y="${y}" width="43" height="${h}" rx="6" style="fill:${QFILL[c.q]}"/>`
        + `<text x="${x + 21.5}" y="${y + 20}" text-anchor="middle" style="fill:${QTEXT[c.q]};font:700 12.5px sans-serif">${esc(c.name)}</text>`
        + `<text x="${x + 21.5}" y="136" text-anchor="middle" style="fill:var(--muted);font:600 11px sans-serif">${c.step}</text>`;
    });
    const lg = [['', 'major: I IV V'], ['m', 'minor: ii iii vi'], ['°', 'diminished: vii°']];
    lg.forEach(([q, l], i) => { g += `<rect x="${4 + i * 112}" y="148" width="11" height="11" rx="2" style="fill:${QFILL[q]}"/><text x="${19 + i * 112}" y="158" style="fill:var(--muted);font:11px sans-serif">${l}</text>`; });
    return `<figure class="ipfig"><svg viewBox="0 0 334 166" role="img" aria-label="The seven chords of ${esc(k.key)} as a staircase">${g}</svg><figcaption>The 7 chords of ${esc(k.key)}. The step number below, the Roman numeral above.</figcaption></figure>`;
  }
  // 2 -> 5 -> 1: away, tension, home, with the tension drawn as a line
  function svg251() {
    const k = homeKeyNames();
    const c = [k.chords[1], k.chords[4], k.chords[0]];
    const five = k.minor ? Object.assign({}, c[1], { name: c[1].note, q: '', num: 'V' }) : c[1];   // minor keys use a major V for a stronger pull
    const nodes = [c[0], five, c[2]];
    const xs = [52, 167, 282], lbl = ['away', 'tension', 'home'], ty = [62, 30, 92];
    let g = `<polyline points="${xs.map((x, i) => x + ',' + ty[i]).join(' ')}" style="fill:none;stroke:var(--accent);stroke-width:2.5;stroke-dasharray:5 4"/>`;
    g += `<text x="6" y="16" style="fill:var(--accent);font:600 10.5px sans-serif">tension</text>`;
    nodes.forEach((n, i) => {
      g += `<circle cx="${xs[i]}" cy="${ty[i]}" r="4.5" style="fill:var(--accent)"/>`
        + `<rect x="${xs[i] - 38}" y="108" width="76" height="40" rx="9" style="fill:${QFILL[n.q]}"/>`
        + `<text x="${xs[i]}" y="127" text-anchor="middle" style="fill:${QTEXT[n.q]};font:700 15px sans-serif">${esc(n.name)}</text>`
        + `<text x="${xs[i]}" y="142" text-anchor="middle" style="fill:${QTEXT[n.q]};font:600 11px sans-serif">${esc(n.num)}</text>`
        + `<text x="${xs[i]}" y="166" text-anchor="middle" style="fill:var(--muted);font:600 11px sans-serif">${['2', '5', '1'][i]} · ${lbl[i]}</text>`;
      if (i < 2) g += `<path d="M${xs[i] + 40} 128 L${xs[i + 1] - 46} 128" style="stroke:var(--fg);stroke-width:2;fill:none" marker-end="url(#ipArr)"/>`;
    });
    return `<figure class="ipfig"><svg viewBox="0 0 334 172" role="img" aria-label="2–5–1 in ${esc(k.key)}: ${nodes.map((n) => n.name).join(', ')}"><defs><marker id="ipArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--fg)"/></marker></defs>${g}</svg><figcaption>2–5–1 in ${esc(k.key)}: tension builds on the 5 and is released on the 1.</figcaption></figure>`;
  }
  // the three jobs a chord can have, and the loop most songs travel
  function svgJobs() {
    const k = homeKeyNames();
    const by = (ix) => ix.map((i) => k.chords[i]);
    const zones = [
      { t: 'HOME', s: 'rest, feels finished', x: 167, y: 40, ch: by(k.minor ? [0, 2, 5] : [0, 5, 2]), f: 'var(--root-dot)', fg: 'var(--root-fg)' },
      { t: 'AWAY', s: 'moves off', x: 270, y: 150, ch: by(k.minor ? [3, 1] : [3, 1]), f: 'var(--dot)', fg: 'var(--dot-fg)' },
      { t: 'TENSION', s: 'wants to go home', x: 64, y: 150, ch: by(k.minor ? [4, 6] : [4, 6]), f: 'var(--panel)', fg: 'var(--fg)', line: true },
    ];
    let g = '';
    const arr = (x1, y1, x2, y2, bend) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + bend[0]} ${(y1 + y2) / 2 + bend[1]} ${x2} ${y2}" style="stroke:var(--fg);stroke-width:2;fill:none;opacity:0.75" marker-end="url(#ipArr2)"/>`;
    g += arr(222, 52, 268, 112, [22, -14]) + arr(212, 160, 120, 160, [0, 22]) + arr(60, 112, 110, 52, [-24, -12]);
    zones.forEach((z) => {
      g += `<rect x="${z.x - 60}" y="${z.y - 30}" width="120" height="62" rx="12" style="fill:${z.f}${z.line ? ';stroke:var(--fg);stroke-width:2.5;stroke-dasharray:6 4' : ''}"/>`
        + `<text x="${z.x}" y="${z.y - 12}" text-anchor="middle" style="fill:${z.fg};font:800 12px sans-serif;letter-spacing:0.08em">${z.t}</text>`
        + `<text x="${z.x}" y="${z.y + 7}" text-anchor="middle" style="fill:${z.fg};font:700 13.5px sans-serif">${z.ch.map((c) => esc(c.num)).join('  ')}</text>`
        + `<text x="${z.x}" y="${z.y + 24}" text-anchor="middle" style="fill:${z.fg};font:600 10.5px sans-serif;opacity:0.9">${esc(z.ch.map((c) => c.name).join(' '))}</text>`
        + `<text x="${z.x}" y="${z.y + 46}" text-anchor="middle" style="fill:var(--muted);font:600 10.5px sans-serif">${z.s}</text>`;
    });
    return `<figure class="ipfig"><svg viewBox="0 0 334 206" role="img" aria-label="Home, away and tension chords in ${esc(k.key)}"><defs><marker id="ipArr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--fg)"/></marker></defs>${g}</svg><figcaption>Most songs go round this loop: home → away → tension → home.</figcaption></figure>`;
  }
  // the same numbers in two keys: why musicians count instead of naming chords
  function svgTwoKeys() {
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    const rows = [0, 7].map((T) => { const p = keyScale(T, 'major'); return { key: names[T], ch: [[0, ''], [4, ''], [5, 'm'], [3, '']].map(([i, q]) => names[p[i]] + q) }; });
    const nums = ['I', 'V', 'vi', 'IV'];
    let g = '';
    nums.forEach((n, i) => { g += `<text x="${96 + i * 62}" y="14" text-anchor="middle" style="fill:var(--fg);font:700 14px sans-serif">${n}</text>`; });
    rows.forEach((r, j) => {
      const y = 26 + j * 40;
      g += `<text x="4" y="${y + 21}" style="fill:var(--muted);font:600 11px sans-serif">in ${esc(r.key)}</text>`;
      r.ch.forEach((c, i) => { const q = i === 2 ? 'm' : ''; g += `<rect x="${70 + i * 62}" y="${y}" width="52" height="30" rx="7" style="fill:${QFILL[q]}"/><text x="${96 + i * 62}" y="${y + 20}" text-anchor="middle" style="fill:${QTEXT[q]};font:700 13px sans-serif">${esc(c)}</text>`; });
    });
    return `<figure class="ipfig"><svg viewBox="0 0 334 110" role="img" aria-label="I–V–vi–IV in C and in G"><text x="4" y="14" style="fill:var(--muted);font:600 11px sans-serif">numbers</text>${g}</svg><figcaption>Same numbers, different key: the progression sounds the same, just higher or lower.</figcaption></figure>`;
  }
  function romanLink(label) { return `<button type="button" class="ip-link" data-info="roman">${label || 'What do I, IV, V and 2–5–1 mean?'}</button>`; }
  INFO.roman = {
    t: 'Chord numbers: I, IV, V and 2–5–1',
    wide: true,
    b: () => {
      const k = homeKeyNames();
      return `<p>Musicians name chords by <b>number</b> instead of by letter. Number the notes of the key 1 to 7; the chord built on each note gets that number, written as a <b>Roman numeral</b>.</p>`
        + svgStair()
        + `<ul><li><b>UPPERCASE</b> (I, IV, V) = a <b>major</b> chord: bright.</li><li><b>lowercase</b> (ii, iii, vi) = a <b>minor</b> chord: darker.</li><li><b>°</b> (vii°) = <b>diminished</b>: tense and unstable.</li></ul>`
        + `<p><b>Why numbers?</b> They work in every key. Learn a progression once and play it anywhere.</p>`
        + svgTwoKeys()
        + `<p><b>Saying it out loud:</b> "2–5–1" means ii → V → I. "1–4–5" is I → IV → V (three-chord rock). "4536251" and "6451" are just the steps in order.</p>`
        + svg251()
        + `<p><b>Every chord has a job.</b> Home chords feel like rest, away chords move off, tension chords want to go home. That pull is what makes a progression feel like it is going somewhere.</p>`
        + svgJobs()
        + `<p><b>Other signs you will see</b></p><ul>`
        + `<li><b>7</b> adds a fourth note: V7 (${esc(k.chords[4].note)}7) pulls home even harder; <b>maj7</b> sounds soft and dreamy.</li>`
        + `<li><b>♭VII, ♭VI, ♭III</b>: a chord <b>borrowed</b> from the minor key, one fret lower than normal (in C: B♭, A♭, E♭). Rock and film music love them.</li>`
        + `<li><b>III7</b> or <b>VI7</b>: a major chord where a minor one would be; it acts as a "V of" the next chord and pulls into it (the 丸サ / Just the Two of Us move).</li>`
        + `<li><b>ø</b> (half-diminished, m7♭5) is the ii in a minor 2–5–1.</li>`
        + `<li><b>/</b> a slash shows the bass note: I/3 or C/E is C with E in the bass.</li></ul>`
        + `<p>The pictures use your current key, ${esc(k.key)}. Change the key and they change with it.</p>`;
    },
  };
  const TOURS = {
    welcome: [
      { t: 'Welcome!', b: 'This site helps you see music theory on the guitar: scales, chords, keys and progressions on a real fretboard you can hear, plus a tuner, listeners that hear your guitar, and a studio to write and record melodies. This tour takes about a minute. You can skip it any time.' },
      { sel: '.tabs', tab: 'fretboard', t: 'Four areas', b: '<b>Explore</b>: scales, arpeggios and chord shapes on the neck, two scales compared on two necks, and the keys and chords of the circle of fifths. <b>Learn &amp; practise</b>: lessons in theory and improvising, ear training, and a practice game. <b>Create</b>: build chord progressions, write or record a melody, or let the improviser write one. <b>Listen</b>: tuner, the chord and scale listeners, and the song analyzer. Each area has a few pages: tap their names under the areas, use the arrows, or swipe sideways. The Layout switch puts everything on one page.' },
      { sel: '#keys', tab: 'fretboard', t: 'Pick a key', b: 'The key is the home note. Everything on the neck starts from it.' },
      { sel: '.lib', tab: 'fretboard', t: 'Pick what to see', b: 'Scales, modes, arpeggios and chord voicings. The neck shows only the one you choose.' },
      { sel: '#boardPanel', tab: 'fretboard', t: 'The fretboard', b: 'Amber dots are the root, blue dots are the other notes. Tap any dot to hear it, or press <b>Play</b> to hear the whole thing light up. The small circle of fifths beside it shows the key and where to go next.' },
      { sel: '#circle', tab: 'keys', t: 'The circle of fifths', b: 'Tap a key to move there and hear its chord. Neighbours share almost all their notes, so they sound related.' },
      { sel: '#keyInfo', tab: 'keys', t: 'Chords that fit', b: 'Every chord in the key, with a shape to play. Roman numerals (I, ii, V) show its job in the key. Tap to hear, press <b>+</b> to add it to your progression.' },
      { sel: 'details[data-sec="common"]', tab: 'progression', t: 'Start from a classic', b: 'Common progressions like the <b>2–5–1</b>, the pop anthem, the 12-bar blues and J-pop, C-pop and K-pop favourites, ready in your key. Hear them, then add one with a tap.' },
      { sel: 'details[data-sec="chords"]', tab: 'progression', t: 'Your progression', b: 'Your chords in order. Drag to reorder, change the shape or the number of beats, or tap a chord to hear it.' },
      { sel: '#progPlay', tab: 'progression', t: 'Play it', b: 'Plays your progression on a loop with the strumming pattern you choose.' },
      { sel: '#tunerPanel', tab: 'listen', t: 'Tune up and listen', b: 'The <b>Listen</b> area tunes your guitar, names the chords you strum, works out the scale of what you play and analyzes whole songs. It needs a microphone, so it works on your own hosted site.' },
      { sel: '#imPanel', tab: 'improv', t: 'Make a melody in the Studio', b: 'A small DAW over your progression: draw notes, snap in pieces of scales, or record your guitar. The <b>Scale map</b> below it shows what to play over each chord.' },
      { sel: '#guideBtn', t: 'Help is always here', b: 'Open the Guide for a tour of each part. Look for the <b>i</b> buttons too: they explain each part and the theory behind it.' },
    ],
    fretboard: [
      { sel: '.lib', tab: 'fretboard', t: 'The library', b: 'Scales are the notes a song uses. Arpeggios are the notes of a single chord. Start with <b>Major (Ionian)</b> or <b>Minor pentatonic</b>.' },
      { sel: '#keys', tab: 'fretboard', t: 'The key', b: 'Choose the home note. Try C, then G: the same pattern moves up the neck.' },
      { sel: '#labelSeg', tab: 'fretboard', t: 'Notes or intervals', b: '<b>Intervals</b> shows each note’s job: 1 is the root, 3 makes it major or minor, 5 is the strong partner. Thinking in intervals is how you play in any key.' },
      { sel: '#pat', tab: 'fretboard', t: 'One position at a time', b: 'Guitarists learn scales as patterns in one hand position. Choose Pattern 1, learn it, then link it to Pattern 2.' },
      { sel: '#boardPanel', tab: 'fretboard', t: 'Play and listen', b: 'Press <b>Play</b> and watch each note light up as it sounds. Tap any dot to hear that note.' },
      { sel: '#fbCirc', tab: 'fretboard', t: 'The small circle', b: 'The dark slice is the key of the scale on the neck; the highlighted slices are its chords. Tap one to show it on the neck. Once a chord is picked, the circle marks the chords that usually come next.' },
      { sel: '#pickBtn', tab: 'fretboard', t: 'Pick notes', b: 'Turns the neck into a note picker: tap notes, hear them together, and send them to the chord creator or straight into your progression. The lowest note becomes the bass.' },
      { sel: '#chordPanel', tab: 'fretboard', t: 'Chords inside the scale', b: 'Every 7-note scale contains seven chords. Tap one to see where its notes sit inside the scale, and its shapes open right below it.' },
      { sel: '#pinBtn', tab: 'fretboard', t: 'Keep the neck in view', b: 'The neck stays pinned at the top while you scroll through chords and shapes, so you can always see the fretboard. Tap to unpin it.' },
    ],
    keys: [
      { sel: '#circle', tab: 'keys', t: 'The circle of fifths', b: 'Clockwise adds a sharp, anticlockwise adds a flat. The inner ring holds each key’s relative minor. The shaded slice holds the key’s main chords.' },
      { sel: '#hmSeg', tab: 'keys', t: 'Major or minor', b: 'Switch the same home note between major (bright) and minor (dark).' },
      { sel: '#keyInfo', tab: 'keys', t: 'Chords in the key', b: 'I, IV and V are the main chords; vi, ii and iii are their minor cousins. Tap a chord and its shapes open right below it.' },
      { sel: '.nextbox', tab: 'keys', t: 'What comes next', b: 'Tap a chord and this shows the chords that usually follow it, from strong pulls to colourful surprises, highlighted on the circle. Tap one to keep going and build a progression step by step.' },
      { sel: '#keyScales', tab: 'keys', t: 'Scales to play over them', b: 'Any of these fits the chords of the key. Pentatonic is the easiest place to start improvising melodies.' },
    ],
    progression: [
      { sel: 'details[data-sec="chords"]', tab: 'progression', t: 'Your chords', b: 'Each card is one chord. The arrows change the shape, − and + change how many beats it lasts, and you can drag cards to reorder.' },
      { sel: 'details[data-sec="common"]', tab: 'progression', t: 'Chord suggestions', b: 'Try the <b>2–5–1</b>: in C it is Dm → G → C. ii sets up V, V pulls home to I. Use the style chips (J-pop, C-pop, blues…) to narrow the list. Press Hear, then Use.' },
      { sel: 'details[data-sec="analysis"]', tab: 'progression', t: 'What your chords are doing', b: 'The analysis finds the key, numbers every chord (I, ii, V…), names cadences and familiar progressions, and suggests what could come next.' },
      { sel: '#playSub', tab: 'progression', t: 'Tempo', b: 'Slow it down to practise (try ½× speed), then bring it back up. The click track keeps you in time.' },
      { sel: 'details[data-sec="rhythm"]', tab: 'progression', page: 'strum', t: 'Strumming', b: 'Pick a pattern and watch the strum chart light up as it plays. You can also record your own strumming and the site writes the pattern down.' },
      { sel: 'details[data-sec="find"]', tab: 'progression', t: 'Find any chord', b: 'Type a name like Cm7, F#dim or D/F#, hear each shape, and add the one you like.' },
      { sel: '#midiProgBtn', tab: 'progression', t: 'Take it to your DAW', b: 'Download your progression as a MIDI file: chords, bass, tempo and chord names, ready to drag into Ableton, Logic, FL Studio or any DAW.' },
      { sel: 'details[data-sec="saved"]', tab: 'progression', t: 'Save it', b: 'Name your progression and save it to come back to later. Then open the <b>Studio</b> to write a melody over it.' },
    ],
    patterns: [
      { sel: '#styleSeg', tab: 'progression', t: 'Pick a pattern', b: 'Tap one to hear a bar of it. Pop and Rock are great first patterns.' },
      { sel: '#rhythmView', tab: 'progression', t: 'Read the strum chart', b: '↓ down, ↑ up, faint arrows are soft ghost strums, × is a muted strum. Count along: 1 & 2 & 3 & 4 &.' },
      { sel: '#rNew', tab: 'progression', t: 'Make your own', b: 'Build a pattern box by box, play it on the strum pad, or record your own guitar and let the site write it down, pauses included.' },
    ],
    listen: [
      { sel: '#tunerPanel', tab: 'listen', t: 'Tune first', b: 'Press <b>Start tuner</b> and play one open string at a time. Needle left means too low (tune up), right means too high. A chime plays when a string is in tune. Other tunings (Drop D, Open G…) are in the list.' },
      { sel: '#listenPanel', tab: 'listen', t: 'Chord listener', b: 'Strum a chord and it names it, from major and minor to 9ths, diminished and slash chords, and gives its number in your key. <b>Upload a clip</b> reads a whole recording like the chord track in a DAW. Add what it hears to your progression.' },
      { sel: '#scalePanel', tab: 'listen', t: 'Scale listener', b: 'Play a scale, riff or melody one note at a time. It counts the notes you used and lists the scales that contain them. Start and end on the note that feels like home.' },
      { sel: '#tracePanel', tab: 'listen', t: 'What you played, on the neck', b: 'Every note it hears lands on this fretboard. Tap a wrong note to remove it, compare with a scale, or open your pattern on the Fretboard page.' },
    ],
    studio: [
      { sel: '#imCtl', tab: 'improv', t: 'Pick a backing', b: 'Choose a key, a scale and a backing: <b>Use my progression</b> plays your own chords with your strumming pattern, or pick a 12-bar blues or a famous progression.' },
      { sel: '#imForms', tab: 'improv', t: 'The chords as they play', b: 'A small shape for every bar. The one playing lights up. Tap one to hear it and start from there.' },
      { sel: '#imTools', tab: 'improv', t: 'Draw or drop in ideas', b: 'The <b>Pencil</b> adds notes, the <b>Pointer</b> selects and moves them. The ideas (Three up, Question, Answer…) drop a ready-made phrase from the scale wherever you click.' },
      { sel: '#imRoll', tab: 'improv', t: 'The piano roll', b: 'Tinted rows are the notes of the chord playing: the strongest notes to land on. Drag notes to move them, drag a right edge to resize, and click the chord ruler to set where Play starts.' },
      { sel: '#imRecRow', tab: 'improv', t: 'Record your guitar', b: 'Play single notes into the microphone after a count-in and they land on the grid as notes you can edit, like recording MIDI guitar into a DAW.' },
      { sel: '#imKeysBtn', tab: 'improv', t: 'Keyboard shortcuts', b: 'On a computer: Space plays, Ctrl+Z undoes, R records, and more. Press <b>?</b> any time to see them all.' },
      { sel: '#mapBars', tab: 'improv', t: 'Scale map', b: 'Pick a bar, then a scale for its chord. The labels say why each one fits: in the key, easy, bluesy, borrowed and so on.' },
      { sel: '#mapLegend', tab: 'improv', t: 'Reading the neck', b: 'Big amber dots and the amber square are the chord’s notes and root: land on them. Small blue dots are passing notes. Green rings are the next chord’s notes. Switch layers on and off here.' },
      { sel: '#mapBlocks', tab: 'improv', t: 'Build with blocks', b: 'Pieces of the scale position, or your own block of tapped dots. Add one and the cursor moves on, so the next block joins on, like Lego. Change scale when the chord changes.' },
      { sel: '#mapMove', tab: 'improv', t: 'Into the next chord', b: 'The notes both chords share, where the 3rd and 7th move, and which scale notes change. <b>Add a run</b> writes a short phrase that lands on the new chord right on the change.' },
      { sel: '#midiImBtn', tab: 'improv', t: 'Finish it in your DAW', b: 'When an idea works, download it as a MIDI file: your melody, the chords and a bass line on separate tracks, with the tempo, key and chord names. Drag it into your DAW and keep going there.' },
      { sel: '#imGuide', tab: 'improv', t: 'Learn and listen', b: 'Nine short lessons, from three notes to a whole melody, and example melodies explained bar by bar. Each one opens in the Studio.' },
    ],
  };
  const GUIDE = { learn: false, seen: {}, intro: false, firstVisit: false };
  // first visit: the Guide opens by itself once. Closing it (or starting a tour) means it never opens by itself again.
  try { GUIDE.firstVisit = !localStorage.getItem('fretboard-guide-seen') && !localStorage.getItem('fretboard-tab') && !localStorage.getItem('fretboard-tours'); } catch (e) {}
  const markGuideSeen = () => { GUIDE.intro = false; try { localStorage.setItem('fretboard-guide-seen', '1'); } catch (e) {} };
  try {
    GUIDE.learn = localStorage.getItem('fretboard-learn') === '1';
    GUIDE.seen = JSON.parse(localStorage.getItem('fretboard-tours') || '{}') || {};
  } catch (e) {}
  const saveGuide = () => { try { localStorage.setItem('fretboard-learn', GUIDE.learn ? '1' : '0'); localStorage.setItem('fretboard-tours', JSON.stringify(GUIDE.seen)); } catch (e) {} };
  function syncLearn() {
    if (root && root.classList) root.classList.toggle('learning', GUIDE.learn);
  }
  function renderGuide() {
    const p = $('guidePanel');
    if (!p) return;
    const fxb = (v, l) => `<button type="button" data-fx="${v}" aria-pressed="${FX === v}">${l}</button>`;
    p.innerHTML = `<div class="gp-head"><b>Guide</b><button type="button" class="ib" id="guideClose" aria-label="Close the guide">${ICON.x}</button></div>`
      + (GUIDE.intro ? `<p class="gp-text gp-welcome"><b>Welcome!</b> This guide opens by itself only on your first visit. Close it and it stays closed; the <b>Guide</b> button brings it back whenever you want.</p>` : '')
      + `<p class="gp-text">New to the site or to music theory? Take a short tour, or read <button type="button" class="ip-link inl" data-info="roman">what chord numbers (I, IV, V, 2–5–1) mean</button>. Already know your way around? Just close this.</p>`
      + `<button type="button" class="tapbtn strong gp-main" data-tour="welcome">Take the tour of the site</button>`
      + `<div class="gp-label">Tours of each part</div><div class="gp-tours">`
      + [['fretboard', 'Fretboard and scales'], ['keys', 'Keys and the circle of fifths'], ['progression', 'Building a progression'], ['patterns', 'Strumming patterns'], ['listen', 'Tuner and listeners'], ['studio', 'Studio and scale map']].map(([k, l]) => `<button type="button" class="tapbtn" data-tour="${k}">${l}${GUIDE.seen[k] ? ' <span class="gp-done">✓</span>' : ''}</button>`).join('')
      + `</div>`
      + `<label class="check gp-learn"><input type="checkbox" id="learnToggle"${GUIDE.learn ? ' checked' : ''}> <span><b>Learning mode</b><br><small>Shows a short tour the first time you open each part, and makes the <i>i</i> buttons glow so they are easy to find.</small></span></label>`
      + `<div class="gp-label">Button effects</div><div class="seg">${fxb('subtle', 'Subtle')}${fxb('pixel', 'Pixel sparkles')}${fxb('off', 'Off')}</div>`;
  }
  function openGuide(open) {
    const p = $('guidePanel');
    if (!p) return;
    if (!open && !p.hidden) markGuideSeen();
    p.hidden = !open;
    $('guideBtn').setAttribute('aria-expanded', String(!!open));
    if (open) { closeInfo(); renderGuide(); try { openShare(false); } catch (e) {} }
  }

  // (i) notes
  let infoOpen = null, infoAnchor = null;
  function closeInfo() {
    const pop = $('infoPop');
    if (pop) pop.hidden = true;
    infoOpen = null;
  }
  /* ---------- What each scale is: shown by the (i) next to the fretboard title, and next to scales elsewhere ---------- */
  // mood: how it sounds; what: how it is built; use: where you hear it and what to play it over
  const SCALE_INFO = {
    'Major (Ionian)': { mood: 'Bright, happy, settled.', what: 'The scale everything else is measured against: seven notes in the step pattern whole, whole, half, whole, whole, whole, half. Do–re–mi is the major scale. Its other name, <b>Ionian</b>, is its name as the 1st of the seven modes.', use: 'Pop, folk, rock, country, classical, nursery songs. Play it over the major chord on the same root (C major scale over C), or over any chord in that key.' },
    'Natural minor (Aeolian)': { mood: 'Sad, serious, dark.', what: 'The major scale started from its 6th note: A minor uses the same notes as C major, with A as home. Compared with major it lowers the 3rd, 6th and 7th. As a mode it is called <b>Aeolian</b>.', use: 'Rock ballads, metal, pop, film music. Play it over minor chords (A natural minor over Am) and minor-key songs.' },
    'Harmonic minor': { mood: 'Dramatic, exotic, classical.', what: 'Natural minor with the 7th raised a half step. That makes the big jump between ♭6 and 7 (a step and a half) that gives it its Middle-Eastern sound, and it turns the V chord major (E in A minor), so it pulls home strongly.', use: 'Classical, neoclassical metal, flamenco, Middle-Eastern flavours. Great over the V7 chord of a minor key (over E7 when you are in A minor).' },
    'Melodic minor': { mood: 'Smooth, jazzy, bittersweet.', what: 'Natural minor with both the 6th and 7th raised: a minor scale whose top half is major. Jazz players use it going both up and down; in classical music it goes back to natural minor on the way down.', use: 'Jazz over minor chords such as m6 and m(maj7). Its modes give jazz sounds like Lydian dominant and the altered scale.' },
    'Major pentatonic': { mood: 'Open, sunny, can’t-go-wrong.', what: 'Five notes: the major scale without its 4th and 7th, the two notes that clash most easily. With no half steps between its notes, it rarely clashes with the key’s chords.', use: 'Country, folk, pop, Southern rock, happy blues melodies. The easiest scale to improvise with over a major key.' },
    'Minor pentatonic': { mood: 'Bluesy, cool, rock.', what: 'Five notes: the natural minor scale without its 2nd and 6th. It uses the same notes as the major pentatonic three frets (a minor 3rd) higher: A minor pentatonic = C major pentatonic.', use: 'The go-to scale for guitar melodies: blues, rock, funk, metal. Works over minor chords, and over blues progressions in the same key even when the chords are major.' },
    'Blues': { mood: 'Gritty, soulful, crying.', what: 'Minor pentatonic plus one extra note: the ♭5, the "blue note". Slide through it on the way between 4 and 5 rather than resting on it.', use: 'Blues, rock, jazz. Over a 12-bar blues or any dominant 7th chord on the same root.' },
    'Whole tone': { mood: 'Dreamy, floating, unresolved.', what: 'Six notes, every one a whole step apart. With no half steps there is no clear home note, so it sounds like a dream sequence. There are only two different whole-tone scales.', use: 'Impressionist music (Debussy), film dream scenes, jazz over augmented chords and 7♯5 chords.' },
    'Diminished (whole-half)': { mood: 'Tense, mysterious, symmetrical.', what: 'Eight notes alternating whole step, half step. It repeats every minor 3rd, so it only exists in three versions.', use: 'Jazz and metal over diminished 7th chords (C°7 with C whole-half). Horror and suspense moods.' },
    'Chromatic': { mood: 'Every note there is.', what: 'All twelve notes, each a half step apart. It is not a key: it is the full set of notes music is made from.', use: 'Passing notes that slide between scale notes, finger exercises, and learning where every note sits on the neck.' },
    'Ionian': { mood: 'Bright and happy: the plain major sound.', what: 'Mode 1: the major scale itself, from the 1st note. In C: C D E F G A B.', use: 'Anywhere a major key is home. Over maj7 chords (Cmaj7).' },
    'Dorian': { mood: 'Minor, but cool and hopeful.', what: 'Mode 2: the major scale played from its 2nd note (D to D using C major’s notes). It is natural minor with a raised 6th, which brightens it.', use: 'Funk, jazz, Santana-style rock, Celtic music. Over m7 chords, especially in vamps that stay on one minor chord.' },
    'Phrygian': { mood: 'Dark, Spanish, heavy.', what: 'Mode 3: the major scale from its 3rd note (E to E with C major’s notes). The ♭2 right above home gives it a tense, Spanish sound.', use: 'Flamenco, metal riffs, film tension. Over minor chords where the ♭2 adds menace.' },
    'Lydian': { mood: 'Floating, magical, wonder.', what: 'Mode 4: the major scale from its 4th note (F to F with C major’s notes). The raised 4th (♯4) gives it a dreamy lift.', use: 'Film scores (flying, magic, space), dream pop, jazz. Over maj7 chords, especially maj7♯11.' },
    'Mixolydian': { mood: 'Major and bluesy, laid-back.', what: 'Mode 5: the major scale from its 5th note (G to G with C major’s notes). Major with a ♭7, so it fits dominant 7th chords exactly.', use: 'Rock, blues, funk, Celtic folk, jam bands. Over dominant 7th chords (G7) and I–♭VII rock progressions.' },
    'Aeolian': { mood: 'Sad and serious: the plain minor sound.', what: 'Mode 6: the major scale from its 6th note (A to A with C major’s notes). The same as the natural minor scale.', use: 'Minor-key rock, pop and ballads. Over minor chords, especially i–♭VI–♭VII progressions.' },
    'Locrian': { mood: 'Unstable, dark, unsettled.', what: 'Mode 7: the major scale from its 7th note (B to B with C major’s notes). Its ♭5 makes the home chord diminished, so it never feels at rest.', use: 'Rarely a home key; used in metal and jazz over half-diminished chords (Bm7♭5, the ii of a minor key).' },
    'Dominant (Mixolydian)': { mood: 'Bluesy major.', what: 'The Mixolydian mode used for what it fits best: dominant 7th chords. Major scale with a ♭7.', use: 'Over any 7th chord that is not resolving dramatically: blues, funk, rock vamps.' },
    'Lydian dominant': { mood: 'Bright, quirky, jazzy.', what: 'Mixolydian with a raised 4th (♯4), or Lydian with a ♭7. It is the 4th mode of melodic minor. Also called the "acoustic" or "Simpsons" scale.', use: 'Jazz over 7♯11 chords and over dominant chords that do not resolve down a fifth (like ♭VII7 or a tritone substitute).' },
    'Altered': { mood: 'Maximum tension.', what: 'Every note that can be altered is: ♭9, ♯9, ♭5, ♯5 around the 3rd and ♭7. It is the 7th mode of melodic minor.', use: 'Jazz over the V7 chord right before it resolves (G7alt → C), for the strongest pull home.' },
    'Phrygian dominant': { mood: 'Spanish, Middle-Eastern, intense.', what: 'The 5th mode of harmonic minor: Phrygian with a major 3rd. Its ♭2 and major 3rd make the famous flamenco and klezmer sound.', use: 'Flamenco, metal, Middle-Eastern music. Over the V7 chord of a minor key (E7 in A minor).' },
    'Diminished (half-whole)': { mood: 'Tense, slippery, jazzy.', what: 'Eight notes alternating half step, whole step: the whole-half scale started one note later. It holds ♭9, ♯9, ♯11 and 13 together.', use: 'Jazz over dominant 7♭9 and 13♭9 chords.' },
    'Bebop dominant': { mood: 'Swinging, flowing jazz lines.', what: 'Mixolydian with an extra passing note: the major 7th between ♭7 and the root. With eight notes, chord tones land on the beat when you run it in steady eighth notes.', use: 'Bebop and swing melodies over dominant 7th chords.' },
  };
  const KIND_INFO = {
    arp: (e) => `<p>An <b>arpeggio</b> is a chord played one note at a time: here the ${esc(e.name.toLowerCase())}. Instead of strumming, you pick its notes in order, up and down.</p><p>Improvisers play arpeggios over the matching chord, because every note is a chord tone and sounds strong. It is also the best way to learn which notes make each chord, all over the neck.</p>`,
    diatonic: (e) => `<p>One of the chords that belong to the key, shown as an arpeggio. <b>${esc(e.name)}</b> tells you which step of the scale it is built on (the Roman numeral) and its type.</p><p>Diatonic chords all use only the notes of one key, so they fit together. Learning them as arpeggios shows you the chord tones to aim for when you improvise over each chord.</p>`,
    drop: (e) => `<p>A <b>${esc(e.name)}</b> chord as a drop voicing: the four notes spread across the strings the way jazz guitarists play them, by dropping one note of a close stack down an octave. Pick a string set and an inversion (which note is lowest).</p>`,
  };
  function entryInfo(e) {
    if (!e) return null;
    const f = String(e.f || '').replace(/b/g, '♭').replace(/#/g, '♯');
    if (e.kind === 'scale') {
      const s = SCALE_INFO[e.name];
      if (!s) return { t: e.name, b: `<p>Notes, counted from the root: <b>${esc(f)}</b>.</p>` };
      return { t: e.name, b: `<p class="ip-mood">${s.mood}</p><p>${s.what}</p><p><b>Notes from the root:</b> ${esc(f)}</p><p><b>Where you hear it:</b> ${s.use}</p><p class="ip-tip">Tip: press Play to hear it go up and down, and choose a <b>Pattern</b> to learn one hand position at a time.</p>` };
    }
    const k = KIND_INFO[e.kind];
    return { t: e.name, b: (k ? k(e) : '') + (f ? `<p><b>Notes from the root:</b> ${esc(f)}</p>` : '') };
  }

  function showInfo(key, btn) {
    // "entry" = whatever is on the fretboard now; "scale:<id>" = one library entry
    const it = key === 'entry' ? entryInfo(ENTRIES.find((e) => e.id === S.id)) : key.indexOf('scale:') === 0 ? entryInfo(ENTRIES.find((e) => e.id === key.slice(6))) : INFO[key];
    const pop = $('infoPop');
    if (!it || !pop) return;
    if (infoOpen === key) { closeInfo(); return; }
    infoOpen = key;
    const fromNote = !!(btn && pop.contains && pop.contains(btn));
    const body = typeof it.b === 'function' ? it.b() : it.b;
    pop.innerHTML = `<div class="ip-head"><span class="ip-i">i</span><b>${it.t}</b><button type="button" class="ib" id="infoClose" aria-label="Close">${ICON.x}</button></div><div class="ip-body">${body}</div>`
      + (it.tour ? `<button type="button" class="tapbtn ip-tour" data-tour="${it.tour}">Show me around this part</button>` : '');
    pop.hidden = false;
    if (fromNote) btn = infoAnchor || btn; else infoAnchor = btn;
    const r = btn.getBoundingClientRect();
    const w = Math.min(it.xwide ? 720 : it.wide ? 440 : 360, window.innerWidth - 24);
    pop.classList.toggle('xwide', !!it.xwide);
    pop.style.width = w + 'px';
    if (window.innerWidth < 600) { pop.classList.add('sheet'); pop.style.left = ''; pop.style.top = ''; return; }
    pop.classList.remove('sheet');
    const left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2));
    pop.style.left = left + 'px';
    const below = r.bottom + 10;
    const h = pop.offsetHeight;
    pop.style.top = (below + h < window.innerHeight - 10 ? below : Math.max(10, r.top - h - 10)) + 'px';
  }

  // step-by-step tour: a spotlight on one part of the page, with a card that explains it
  const TOUR = { name: null, i: 0, raf: 0 };
  function startTour(name) {
    if (!TOURS[name]) return;
    openGuide(false);
    closeInfo();
    TOUR.name = name;
    TOUR.i = 0;
    let lay = $('tourLayer');
    if (!lay) return;
    lay.hidden = false;
    showStep(0, 1);
  }
  function endTour() {
    if (TOUR.name) { GUIDE.seen[TOUR.name] = true; saveGuide(); }
    TOUR.name = null;
    cancelAnimationFrame(TOUR.raf);
    const lay = $('tourLayer');
    if (lay) lay.hidden = true;
  }
  const visibleEl = (sel) => { const el = document.querySelector(sel); if (!el || !el.getBoundingClientRect) return null; const r = el.getBoundingClientRect(); return r.width || r.height ? el : null; };
  function showStep(i, dir) {
    const steps = TOURS[TOUR.name];
    if (!steps) return;
    // skip parts that are not on the page right now (for example the chord list of a 5-note scale)
    while (i >= 0 && i < steps.length) {
      const s = steps[i];
      if (s.tab && LAYOUT === 'tabs') {
        // a step names its tab, and its page when that tab has several (the strumming step is on its own page)
        const want = s.page || (s.tab === 'progression' ? 'chords' : null);
        if (TAB !== s.tab || (want && PAGE !== want)) setTab(s.tab, want || undefined);
      }
      if (s.sel) { try { revealPage(document.querySelector(s.sel)); } catch (e) {} }
      if (s.sel) { const el = document.querySelector(s.sel); const d = el && el.closest ? el.closest('details') : null; if (d && !d.open) d.open = true; }
      if (!s.sel || visibleEl(s.sel)) break;
      i += dir || 1;
    }
    if (i < 0) i = 0;
    if (i >= steps.length) { endTour(); return; }
    TOUR.i = i;
    const s = steps[i];
    const el = s.sel ? visibleEl(s.sel) : null;
    if (el && el.scrollIntoView) { wantJump = true; el.scrollIntoView({ block: 'center', behavior: calmMotion() ? 'auto' : 'smooth' }); }
    const card = $('tourCard');
    const dots = steps.map((x, k) => `<i class="${k === i ? 'on' : k < i ? 'done' : ''}"></i>`).join('');
    card.innerHTML = `<div class="tc-top"><span class="tc-count">${i + 1} / ${steps.length}</span><span class="tc-dots">${dots}</span></div>`
      + `<h3 id="tourTitle">${s.t}</h3><p>${s.b}</p>`
      + `<div class="tc-acts"><button type="button" class="tc-skip" id="tourSkip">Skip tour</button><span></span>`
      + (i > 0 ? `<button type="button" class="tapbtn" id="tourBack">Back</button>` : '')
      + `<button type="button" class="tapbtn strong" id="tourNext">${i === steps.length - 1 ? 'Finish' : 'Next'}</button></div>`;
    card.classList.remove('enter');
    void card.offsetWidth;
    card.classList.add('enter');
    cancelAnimationFrame(TOUR.raf);
    const follow = () => { placeTour(el); TOUR.raf = requestAnimationFrame(follow); };
    follow();
    const nx = $('tourNext');
    if (nx && nx.focus) nx.focus({ preventScroll: true });
  }
  function placeTour(el) {
    const spot = $('tourSpot'), card = $('tourCard');
    if (!spot || !card) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const w = Math.min(380, vw - 24);
    card.style.width = w + 'px';
    if (!el) {
      spot.style.cssText = 'left:50%;top:50%;width:0;height:0;';
      card.style.left = (vw - w) / 2 + 'px';
      card.style.top = Math.max(12, (vh - card.offsetHeight) / 2) + 'px';
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 8;
    const top = Math.max(4, r.top - pad), bottom = Math.min(vh - 4, r.bottom + pad);
    spot.style.cssText = `left:${Math.max(4, r.left - pad)}px;top:${top}px;width:${Math.min(vw - 8, r.width + pad * 2)}px;height:${Math.max(0, bottom - top)}px;`;
    const ch = card.offsetHeight;
    let y;
    if (vw < 600) y = vh - ch - 12;
    else if (bottom + 12 + ch < vh) y = bottom + 12;
    else if (top - 12 - ch > 0) y = top - 12 - ch;
    else y = vh - ch - 12;
    card.style.top = y + 'px';
    card.style.left = Math.max(12, Math.min(vw - w - 12, (vw < 600 ? (vw - w) / 2 : r.left))) + 'px';
  }
  function fbKeyClick(t) {
    const fc = t.closest('[data-c]');
    if (fc && t.closest('#fbCirc')) {
      // a chord of the scale, from the circle or the suggestions: the same as tapping its card
      const turnOn = String(S.chord) !== fc.getAttribute('data-c');
      S.chord = turnOn ? fc.getAttribute('data-c') : 'none';
      S.cx = null;
      render();
      if (turnOn && lastVM && lastVM.chord) audition(lastVM.chord);
      return true;
    }
    const k = t.closest('[data-fbkey]');
    if (!k) return false;
    const [pc, md] = k.getAttribute('data-fbkey').split(':');
    setHome(+pc, md === 'minor' ? 'minor' : 'major');
    playHome();
    say('Moved to ' + (S.flats ? FLAT_NAMES : SHARP_NAMES)[+pc] + ' ' + md + '.');
    return true;
  }
  function pinClick(t) {
    if (!t.closest('#pinBtn')) return false;
    PIN = !PIN;
    try { localStorage.setItem('fretboard-pin', PIN ? '1' : '0'); } catch (e) {}
    pinPaint(lastVM);
    return true;
  }
  function guideClick(t) {
    if (t.closest('#guideBtn')) { openGuide($('guidePanel').hidden); return true; }
    if (t.closest('#guideClose')) { openGuide(false); return true; }
    const tb = t.closest('[data-tour]');
    if (tb) { startTour(tb.getAttribute('data-tour')); return true; }
    const fxb = t.closest('[data-fx]');
    if (fxb) { FX = fxb.getAttribute('data-fx'); try { localStorage.setItem('fretboard-fx', FX); } catch (e) {} renderGuide(); return true; }
    if (t.closest('#tourNext')) { showStep(TOUR.i + 1, 1); return true; }
    if (t.closest('#tourBack')) { showStep(TOUR.i - 1, -1); return true; }
    if (t.closest('#tourSkip')) { endTour(); return true; }
    if (t.closest('#tourLayer')) return true; // the dimmed page waits while the tour is open
    const ib = t.closest('[data-info]');
    if (ib) { showInfo(ib.getAttribute('data-info'), ib); return true; }
    if (t.closest('#infoClose')) { closeInfo(); return true; }
    if (infoOpen && !t.closest('#infoPop')) closeInfo();
    const gp = $('guidePanel');
    if (gp && !gp.hidden && !t.closest('#guidePanel')) openGuide(false);
    return false;
  }
  // Learning mode: the first visit to each part starts its tour
  function maybeLearnTour(tab) {
    if (!GUIDE.learn || TOUR.name) return;
    const name = !GUIDE.seen.welcome ? 'welcome' : tab === 'improv' ? 'studio' : tab;
    if (TOURS[name] && !GUIDE.seen[name]) setTimeout(() => { if (!TOUR.name) startTour(name); }, 400);
  }

  /* ---------- Common progressions ---------- */
  let cpArmed = null, cpPlay = 0;
  let cpGenre = 'all';
  try { cpGenre = localStorage.getItem('fretboard-cp-genre') || 'all'; } catch (e) { /* ignore */ }
  const CP_GENRES = (() => { const seen = []; COMMON_PROGS.forEach((d) => (d.genres || []).forEach((g) => { if (seen.indexOf(g) < 0) seen.push(g); })); const ORDER = ['Pop', 'J-pop', 'Anime', 'C-pop', 'K-pop', 'City pop', 'Ballad', 'R&B / soul', 'Neo-soul', 'Gospel', 'Jazz', 'Bossa nova', 'Rock', 'Folk', 'Country', 'Blues', 'Oldies', 'Classical', 'Film', 'Flamenco']; const at = (g) => (ORDER.indexOf(g) < 0 ? 99 : ORDER.indexOf(g)); return seen.sort((a, b) => at(a) - at(b)); })();
  function renderCommon() {
    const grid = $('cpGrid');
    if (!grid) return;
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    const mode = S.hm === 'minor' ? 'minor' : 'major';
    const seventh = S.chordType !== 'triad';
    const tonic = names[((S.hk % 12) + 12) % 12];
    $('cpRoot').innerHTML = options(names.map((n, i) => [i, n]), ((S.hk % 12) + 12) % 12);
    seg('cpMode', 'hm', [['major', 'Major'], ['minor', 'Minor']], mode);
    seg('cpType', 'ctype', CTYPE_OPTS, S.chordType === 'ninth' ? 'ninth' : seventh ? 'seventh' : 'triad');
    $('secCommonSum').textContent = 'in ' + tonic + ' ' + mode;
    if (cpGenre !== 'all' && CP_GENRES.indexOf(cpGenre) < 0) cpGenre = 'all';
    const inMode = COMMON_PROGS.filter((d) => d.mode === mode);
    const count = (g) => inMode.filter((d) => (d.genres || []).indexOf(g) >= 0).length;
    $('cpGenres').innerHTML = [['all', 'All', inMode.length]].concat(CP_GENRES.map((g) => [g, g, count(g)]))
      .map(([v, label, c]) => `<button type="button" class="cpg${c ? '' : ' empty'}" data-cpg="${esc(v)}" aria-pressed="${v === cpGenre}">${esc(label)}<small>${c}</small></button>`).join('');
    const shown = cpGenre === 'all' ? inMode : inMode.filter((d) => (d.genres || []).indexOf(cpGenre) >= 0);
    const other = mode === 'major' ? 'minor' : 'major';
    const otherN = cpGenre === 'all' ? 0 : COMMON_PROGS.filter((d) => d.mode === other && (d.genres || []).indexOf(cpGenre) >= 0).length;
    $('cpNote').innerHTML = cpGenre === 'all' ? '' : (shown.length ? shown.length + ' ' + esc(cpGenre) + ' progression' + (shown.length === 1 ? '' : 's') + ' in ' + mode + '.' : 'No ' + esc(cpGenre) + ' progressions in ' + mode + '.')
      + (otherN ? ` <button type="button" class="linkbtn" data-seg="hm" data-v="${other}">${otherN} more in ${other} →</button>` : '');
    let cpAll = false;
    try { cpAll = localStorage.getItem('fretboard-cp-all') === '1'; } catch (e) {}
    const CP_FIRST = 4;
    const cut = cpGenre === 'all' && !cpAll && shown.length > CP_FIRST + 1;
    const more = $('cpMore');
    if (more) { more.hidden = cpGenre !== 'all' || shown.length <= CP_FIRST + 1; more.textContent = cut ? `Show all ${shown.length} progressions` : 'Show fewer'; more.setAttribute('aria-expanded', String(!cut)); }
    // the short list starts with the best-known progressions of each kind
    const FEATURED = ['axis', '251', 'blues', 'royal', '50s', 'andalusian', 'epic', 'm251', 'minorpop', 'mroyalV'];
    grid.classList.toggle('short', cut);
    const pick = cut ? shown.slice().sort((x, y) => { const a = FEATURED.indexOf(x.id), b2 = FEATURED.indexOf(y.id); return (a < 0 ? 99 : a) - (b2 < 0 ? 99 : b2); }).slice(0, CP_FIRST) : shown;
    grid.innerHTML = pick.map((d) => {
      const chords = cpLevel(progChords(d, tonic, seventh), d);
      const armed = cpArmed === d.id;
      return `<div class="cpcard" data-cpcard="${d.id}"><div class="cp-top"><b>${esc(d.name)}</b></div>`
        + `<div class="cp-gen">${(d.genres || []).map((g) => `<span>${esc(g)}</span>`).join('')}</div>`
        + `<div class="cp-roman">${esc(chords.map((c) => c.roman).join(' – '))}</div>`
        + `<div class="cp-chords">${chords.map((c, k) => `<span class="cp-ch" data-cpk="${k}">${esc(c.name)}</span>`).join('')}</div>`
        + `<p class="cp-hint">${esc(d.hint)}</p>`
        + `<div class="cp-acts"><button type="button" class="tapbtn" data-cp="${d.id}" data-cpact="hear">${ICON.speaker} Hear</button>`
        + `<button type="button" class="tapbtn" data-cp="${d.id}" data-cpact="add">${ICON.plus} Add</button>`
        + `<button type="button" class="tapbtn key${armed ? ' danger' : ''}" data-cp="${d.id}" data-cpact="use">${armed ? 'Replace your ' + P.slots.length + ' chords?' : 'Use this'}</button></div></div>`;
    }).join('');
  }
  // with 9th chords chosen, each 7th chord takes the 9th its key gives it (Imaj9, ii9, V9; V7♭9 in minor)
  function cpLevel(chords, d) {
    if (S.chordType !== 'ninth') return chords;
    const key = { tonic: ((S.hk % 12) + 12) % 12, mode: d.mode === 'minor' ? 'minor' : 'major' };
    return chords.map((c) => {
      const root = c.tones[0].pc, pcs = c.tones.map((t) => t.pc);
      const sym = chordAtLevel(root, pcs, '9th', key);
      const qi = ARP_ENTRIES.findIndex((e) => e.sym === sym);
      if (!['maj9', '9', 'm9', '7♭9'].includes(sym) || qi < 0) return c;
      const rn = c.tones[0].name;
      const ch = pickerChord(qi, root, S.flats, rn.indexOf('♭') >= 0 ? true : rn.indexOf('♯') >= 0 ? false : undefined);
      return Object.assign({}, c, { name: ch.name, tones: ch.tones, roman: String(c.roman || '').replace(/(maj7|m7|7)$/, (m) => (m === 'm7' ? 'm' : '')) + { maj9: 'maj9', '9': '9', m9: '9', '7♭9': '7♭9' }[sym] });
    });
  }
  function cpChords(id) {
    const d = COMMON_PROGS.find((x) => x.id === id);
    if (!d) return null;
    const names = S.flats ? FLAT_NAMES : SHARP_NAMES;
    return { d, chords: cpLevel(progChords(d, names[((S.hk % 12) + 12) % 12], S.chordType !== 'triad'), d) };
  }
  function cpAction(id, act) {
    const r = cpChords(id);
    if (!r) return;
    if (act === 'hear') {
      // each chord for two beats, its name lighting up as it sounds
      const token = ++cpPlay;
      const gap = Math.max(0.45, beatSec() * 2) * 1000;
      r.chords.forEach((c, k) => setTimeout(() => {
        if (token !== cpPlay) return;
        audition(c);
        qsa(document, '[data-cpcard="' + id + '"] .cp-ch').forEach((el) => el.classList.toggle('on', +el.getAttribute('data-cpk') === k));
      }, k * gap));
      setTimeout(() => { if (token === cpPlay) qsa(document, '.cp-ch.on').forEach((el) => el.classList.remove('on')); }, r.chords.length * gap + 300);
      return;
    }
    if (act === 'use' && P.slots.length && cpArmed !== id) {
      cpArmed = id;
      renderCommon();
      setTimeout(() => { if (cpArmed === id) { cpArmed = null; renderCommon(); } }, 3500);
      return;
    }
    if (act === 'use') { stopProg(); P.slots = []; }
    cpArmed = null;
    const room = PROG_MAX - P.slots.length;
    const take = r.chords.slice(0, Math.max(0, room));
    take.forEach((c) => addToProg(c, null, { quiet: true }));
    renderCommon();
    const msg = take.length < r.chords.length ? 'Added ' + take.length + ' of ' + r.chords.length + ' chords (the progression holds ' + PROG_MAX + ').' : (act === 'use' ? 'Your progression is now ' : 'Added ') + r.d.name + ': ' + take.map((c) => c.name).join(' – ') + '.';
    say(msg);
    flash((act === 'use' ? 'Now: ' : 'Added ') + r.d.name);
  }

  /* ---------- events ---------- */
  // Whatever you press stays where it is on screen, even when lists above it grow or redraw
  let wantJump = false;
  function keepPlace(e) {
    const t = e.target;
    const el = t && t.closest ? t.closest('button, [data-circ]') : null;
    const sel = el ? pressSelector(el) : '';
    const top = el && el.getBoundingClientRect ? el.getBoundingClientRect().top : null;
    wantJump = false;
    handleClick(e);
    if (top === null || wantJump || !sel || !window.scrollBy) return;
    const now = el.isConnected ? el : document.querySelector(sel);
    if (!now || !now.getBoundingClientRect) return;
    const d = now.getBoundingClientRect().top - top;
    if (Math.abs(d) > 1) window.scrollBy(0, d);
  }
  document.addEventListener('click', keepPlace);

  function handleClick(e) {
    const t = e.target;
    if (!t || !t.closest) return;
    if (authClick(t)) return;
    if (tempoClick(t, e)) return;
    if (libCatClick(t)) return;
    if (t.closest('[data-authopen-google]')) { authGoogle(); return; }
    if (heroClick(t)) return;
    if (acctTopClick(t)) return;
    if (shareClick(t)) return;
    if (ideaClick(t)) return;
    if (TOUR.name || t.closest('[data-info]') || t.closest('#guideBtn') || t.closest('#guidePanel') || t.closest('#infoPop') || infoOpen) {
      if (guideClick(t)) { if (t.closest('summary')) e.preventDefault(); return; }
    }
    if (t.closest('#soundOn')) {
      if (keepAlive) { try { keepAlive.pause(); } catch (err) {} }
      mediaSession();
      const c = audio();
      if (c) pluckAt(64, c.currentTime + 0.05, 1.2, { vol: 0.2 });
      setTimeout(soundStatus, 500);
      return;
    }
    const dh = t.closest('[data-dhear]');
    if (dh) { const sl = P.slots[+dh.getAttribute('data-dhear')]; if (sl) auditionSlot(sl); return; }
    if (guideClick(t)) { if (t.closest('summary')) e.preventDefault(); return; }
    if (pkClick(t)) return;
    const cpg = t.closest('[data-cpg]');
    if (cpg) { cpGenre = cpg.getAttribute('data-cpg'); try { localStorage.setItem('fretboard-cp-genre', cpGenre); } catch (e) { /* ignore */ } renderCommon(); return; }
    const cpb = t.closest('[data-cpact]');
    if (cpb) { cpAction(cpb.getAttribute('data-cp'), cpb.getAttribute('data-cpact')); return; }
    if (pageClick(t)) return;
    const go = t.closest('[data-go]');
    if (go) { setTab(go.getAttribute('data-go')); return; }
    const lg = t.closest('[data-lang]');
    if (lg) { setLang(lg.getAttribute('data-lang')); return; }
    const lay = t.closest('[data-layout]');
    if (lay) {
      setLayout(lay.getAttribute('data-layout'));
      if (LAYOUT === 'tabs') setTab(TAB);
      return;
    }
    const addb = t.closest('[data-add]');
    if (addb) {
      addFromList(addb.dataset.add);
      return;
    }
    const adds = t.closest('[data-addshape]');
    if (adds) {
      addFromShape(+adds.dataset.addshape, adds.dataset.src);
      return;
    }
    if (t.closest('#rvHear')) { previewRhythm(rhythmShown || P.style); return; }
    if (edClick(t)) return;
    if (t.closest('#cpMore')) {
      let all = false; try { all = localStorage.getItem('fretboard-cp-all') === '1'; } catch (err) {}
      try { localStorage.setItem('fretboard-cp-all', all ? '0' : '1'); } catch (err) {}
      renderCommon();
      if (all) { const s = document.querySelector('details[data-sec="common"]'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'start' }); }
      return;
    }
    if (midiClick(t)) return;
    const plv = t.closest('[data-proglevel]');
    if (plv) { progLevel(plv.getAttribute('data-proglevel')); return; }
    if (anClick(t)) return;
    if (cmpClick(t)) return;
    if (pgClick(t)) return;
    if (lessonClick(t)) return;
    if (earClick(t)) return;
    if (aiClick(t)) return;
    if (imClick(t, e)) return;
    if (pinClick(t)) return;
    if (fbKeyClick(t)) return;
    if (tuClick(t)) return;
    if (lsClick(t)) return;
    if (slClick(t)) return;
    if (anaClick(t)) return;
    if (acctClick(t)) return;
    const ll = t.closest('[data-libload]');
    if (ll) { libLoad(ll.dataset.libload); return; }
    const ld = t.closest('[data-libdel]');
    if (ld) { libDelete(ld.dataset.libdel); return; }
    const pq = t.closest('[data-pq]');
    if (pq) {
      PK.q = +pq.dataset.pq;
      PK.forced = undefined;
      renderPicker(true);
      return;
    }
    const cs = t.closest('[data-cs]');
    if (cs) {
      pickHit(+cs.dataset.cs, true);
      return;
    }
    const act = t.closest('[data-act]');
    if (act) {
      slotAction(act.dataset.act, +act.dataset.i);
      return;
    }
    const item = t.closest('.item');
    if (item) {
      S.id = item.dataset.id;
      S.pos = 'all';
      S.pat = 'all';
      S.chord = 'none';
      render();
      renderLibrary();
      // on a phone the library sits above the neck: bring the neck into view so you see what you picked
      if (window.innerWidth < 760) { const bp = $('boardPanel'); if (bp && bp.scrollIntoView) setTimeout(() => bp.scrollIntoView({ block: 'start', behavior: calmMotion() ? 'auto' : 'smooth' }), 60); }
      return;
    }
    const kxk = t.closest('[data-kxk]');
    if (kxk) { S.cx = null; setHome(+kxk.dataset.kxk, S.hm === 'minor' ? 'minor' : 'major'); playHome(); return; }
    const key = t.closest('.key[data-k]');
    if (key) {
      S.key = +key.dataset.k;
      S.hk = S.key;
      S.cx = null;
      S.pos = 'all';
      render();
      return;
    }
    const nv = t.closest('[data-nxview]');
    if (nv) {
      S.nxView = nv.dataset.nxview === 'keys' ? 'keys' : 'chords';
      if (S.nxView === 'keys') S.cx = null;
      render();
      return;
    }
    const gk = t.closest('[data-gokey]');
    if (gk) {
      const [pc, m] = gk.dataset.gokey.split(':');
      setHome(+pc, m === 'minor' ? 'minor' : 'major');
      playHome();
      return;
    }
    const hb = t.closest('[data-h]') || t.closest('[data-nh]');
    if (hb) {
      const ch = hubList[+(hb.dataset.h !== undefined ? hb.dataset.h : hb.dataset.nh)];
      if (ch) {
        const on = S.cx && S.cx.name === ch.name && S.cx.roman === ch.roman;
        S.cx = on ? null : { name: ch.name, roman: ch.roman, tones: ch.tones };
        S.nxView = 'chords';
        S.chord = 'none';
        const cur = ENTRIES.find((e) => e.id === S.id);
        if (!on && cur && cur.kind === 'drop') S.id = (S.hm === 'minor' ? byName('Scales', 'Natural minor (Aeolian)') : byName('Scales', 'Major (Ionian)')).id;
        render();
        if (!on) audition(ch); // hear it; its shapes open right under the chord list, so the page stays put
      }
      return;
    }
    const sb = t.closest('[data-sc]');
    if (sb) {
      const sc = hubScales[+sb.dataset.sc];
      if (sc) {
        S.key = sc.pc;
        S.id = sc.id;
        S.pat = 'all';
        S.chord = 'none';
        render();
        showBoard();
      }
      return;
    }
    const rb = t.closest('[data-rk]');
    if (rb) {
      const k = hubKeys[+rb.dataset.rk];
      if (k) setHome(k.pc, k.mode);
      return;
    }
    const cg = t.closest('[data-circ]');
    if (cg) {
      circleGo(cg.dataset.circ);
      return;
    }
    const shb = t.closest('[data-shape]');
    if (shb) {
      playShape(+shb.dataset.shape, shb.dataset.src);
      return;
    }
    const cb = t.closest('.chordbtn');
    if (cb) {
      const turnOn = String(S.chord) !== cb.dataset.c;
      S.chord = turnOn ? cb.dataset.c : 'none';
      S.cx = null;
      render();
      if (turnOn && lastVM && lastVM.chord) audition(lastVM.chord); // hear it before choosing a shape
      return;
    }
    const sg = t.closest('[data-seg]');
    if (sg) {
      if (sg.dataset.seg === 'speed') { setSongTempo(null, +sg.dataset.v); return; }
      if (sg.dataset.seg === 'pstyle') { P.style = sg.dataset.v; saveProg(); renderProg(); previewRhythm(P.style); return; }
      if (sg.dataset.seg === 'labels') S.labels = sg.dataset.v;
      else if (sg.dataset.seg === 'hm') { setHome(S.hk, sg.dataset.v); return; }
      else if (sg.dataset.seg === 'ctype') { S.chordType = sg.dataset.v; S.chord = 'none'; S.cx = null; }
      else S.flats = sg.dataset.v === 'flat';
      render();
      return;
    }
    const dot = t.closest('[data-midi]');
    if (dot && NP.on && dot.closest && dot.closest('#neck')) {
      pkToggle(+dot.getAttribute('data-s'), +dot.getAttribute('data-f'), +dot.getAttribute('data-midi'), +attr(dot, 'data-pc'));
      return;
    }
    if (dot) {
      pluck(+dot.getAttribute('data-midi'), 0, 1.4);
      const pc = attr(dot, 'data-pc');
      const note = lastVM && lastVM.pat.notes.find((n) => n.pc === pc);
      if (note) {
        const s = dot.getAttribute('data-s');
        const f = dot.getAttribute('data-f');
        const pick = (el) => (el.getAttribute('data-s') === s && el.getAttribute('data-f') === f ? 'lit' : attr(el, 'data-pc') === pc ? 'echo' : '');
        light(0, 700, pick, note.name, fmtLabel(note.label));
        if (!busy) schedule(() => { if (!busy) $('now').style.visibility = 'hidden'; }, 750);
      }
    }
  }
  $('q').addEventListener('input', (e) => {
    S.q = e.target.value;
    renderLibrary();
    if (!S.q.trim()) { const list = $('libList'); if (list) list.scrollTop = 0; }
  });
  $('from').addEventListener('change', (e) => { S.from = +e.target.value; S.pos = 'all'; render(); });
  $('to').addEventListener('change', (e) => { S.to = +e.target.value; S.pos = 'all'; render(); });
  $('ghost').addEventListener('change', (e) => { S.ghost = e.target.checked; render(); });
  $('pat').addEventListener('change', (e) => { S.pat = e.target.value; S.patOcc = 0; if (S.pat === 'all') autoStop(); render(); });
  $('patOcc').addEventListener('change', (e) => { S.patOcc = +e.target.value; render(); });
  document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('[data-cmpview]'); if (b) { S.cmpJoin = b.getAttribute('data-cmpview') === 'one'; render(); } });
  $('cmpKey').addEventListener('change', (e) => { S.cmpKey = e.target.value; render(); });
  $('cmpKeyA').addEventListener('change', (e) => { S.key = +e.target.value; render(); });
  // the two necks scroll together (on a phone the neck is wider than the screen)
  {
    let syncing = false;
    const pair = () => [$('neck') && $('neck').closest('.neck-scroll'), $('cmpNeckWrap')];
    pair().forEach((el, k) => { if (el) el.addEventListener('scroll', () => { if (syncing || !S.cmpOn) return; const o = pair()[1 - k]; if (o) { syncing = true; o.scrollLeft = el.scrollLeft; requestAnimationFrame(() => { syncing = false; }); } }, { passive: true }); });
  }
  $('cmpPat').addEventListener('change', (e) => { S.pat = e.target.value; S.patOcc = 0; render(); });
  $('autoBtn').addEventListener('click', () => { if (AUTO.on) autoStop(); else autoStart(); });
  $('autoBars').addEventListener('change', (e) => { S.autoBars = +e.target.value; Object.assign(AUTO, { beats: 0, beat: -1, step: 0 }); save(); });
  $('autoOrder').addEventListener('change', (e) => { S.autoOrder = e.target.value; save(); try { autoPaint(current()); } catch (err) {} });
  $('autoClick').addEventListener('change', (e) => { S.autoClick = e.target.checked; save(); });
  $('chordOnly').addEventListener('change', (e) => { S.chordOnly = e.target.checked; render(); });
  $('themeBtn').addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark'));
  try {
    if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintThemeBtn);
  } catch (e) {}
  paintThemeBtn();
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const cg = e.target && e.target.closest && e.target.closest('[data-circ]');
    if (cg) {
      e.preventDefault();
      circleGo(cg.dataset.circ);
    }
  });
  $('zoom').addEventListener('change', (e) => { S.zoom = e.target.checked; render(); });
  $('dSet').addEventListener('change', (e) => { S.set = +e.target.value; S.pos = 'all'; render(); });
  $('dInv').addEventListener('change', (e) => { S.inv = +e.target.value; S.pos = 'all'; render(); });
  $('dPos').addEventListener('change', (e) => { S.pos = e.target.value; render(); });
  $('playBtn').addEventListener('click', playCurrent);

  /* progression controls */
  const toggleProg = () => (PL.on ? stopProg() : startProg());
  $('progPlay').addEventListener('click', toggleProg);
  $('strumPlay').addEventListener('click', toggleProg);
  $('dockPlay').addEventListener('click', () => { if (LAYOUT === 'tabs' && TAB === 'improv') { if (IREC.on) irStop(true); else imPlay(); syncDock(); return; } toggleProg(); });
  $('dockGo').addEventListener('click', () => {
    if (LAYOUT === 'tabs' && TAB === 'improv') { const p = $('imPanel'); if (p && p.scrollIntoView) p.scrollIntoView({ block: 'start', behavior: calmMotion() ? 'auto' : 'smooth' }); return; }
    if (LAYOUT === 'tabs') setTab('progression');
    const p = $('progPanel');
    if (p && p.scrollIntoView) p.scrollIntoView({ block: 'start', behavior: calmMotion() ? 'auto' : 'smooth' });
  });
  $('loop').addEventListener('change', (e) => { P.loop = e.target.checked; saveProg(); });
  $('click').addEventListener('change', (e) => { P.click = e.target.checked; saveProg(); });
  $('progClear').addEventListener('click', () => {
    if (!P.slots.length) return;
    if (!clearArmed) {
      // no pop-up dialogs here, so the button asks a second time
      clearArmed = 1;
      renderProg();
      setTimeout(() => { clearArmed = 0; renderProg(); }, 3000);
      return;
    }
    clearArmed = 0;
    stopProg();
    P.slots = [];
    saveProg();
    renderProg();
    say('The progression is empty.');
  });
  $('pcRoot').addEventListener('change', (e) => { PK.root = +e.target.value; PK.forced = undefined; renderPicker(true); });
  if ($('pcBass') && $('pcBass').addEventListener) $('pcBass').addEventListener('change', (e) => { PK.bass = +e.target.value; renderPicker(true); });
  $('chordSearch').addEventListener('input', (e) => renderSearch(e.target.value));
  $('chordSearch').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); pickHit(0, true); }
  });
  $('pcHear').addEventListener('click', () => renderPicker(true));
  $('pcAdd').addEventListener('click', () => { if (PK.chord) addToProg(PK.chord); });

  // drag a chord card onto another to move it (mouse); the arrow buttons do the same by touch or keyboard
  let dragFrom = -1;
  const slotOf = (e) => (e.target && e.target.closest ? e.target.closest('.slot') : null);
  const clearOver = () => Array.prototype.forEach.call($('progSlots').querySelectorAll('.slot'), (el) => el.classList.remove('over', 'drag'));
  document.addEventListener('dragstart', (e) => {
    const s = slotOf(e);
    if (!s) return;
    dragFrom = +s.dataset.slot;
    s.classList.add('drag');
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', String(dragFrom)); } catch (err) {}
    }
  });
  document.addEventListener('dragover', (e) => {
    const s = slotOf(e);
    if (!s || dragFrom < 0) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    Array.prototype.forEach.call($('progSlots').querySelectorAll('.slot'), (el) => el.classList.toggle('over', el === s && +s.dataset.slot !== dragFrom));
  });
  document.addEventListener('drop', (e) => {
    const s = slotOf(e);
    if (!s || dragFrom < 0) return;
    e.preventDefault();
    const to = +s.dataset.slot;
    const from = dragFrom;
    dragFrom = -1;
    if (to !== from) {
      P.slots = moveItem(P.slots, from, to);
      saveProg();
      say('Moved chord ' + (from + 1) + ' to position ' + (to + 1) + '.');
    }
    renderProg();
  });
  document.addEventListener('dragend', () => {
    dragFrom = -1;
    clearOver();
  });

  // keep a small player at the bottom of the page while the workspace is out of view
  try {
    if (window.IntersectionObserver && $('progPanel')) {
      new window.IntersectionObserver((en) => {
        progVisible = !!(en[0] && en[0].isIntersecting);
        syncDock();
      }, { threshold: 0.1 }).observe($('progPanel'));
    }
  } catch (e) {}

  document.addEventListener('input', (e) => { if (e.target && e.target.id === 'lePos') leSlide(e.target.value); });
  document.addEventListener('change', (e) => {
    const v = e.target && e.target.getAttribute ? e.target.getAttribute('data-view') : null;
    if (v) { VIEW[v] = !!e.target.checked; saveView(); renderPatterns(); if (!PL.on) renderRhythm(P.style, -1); return; }
    if (e.target && e.target.id === 'edBeats') {
      const nb = +e.target.value;
      if (REC.on) stopRec();
      ED.steps = regridSteps(ED.steps.join(''), ED.grid, ED.beats, ED.grid, nb).split('');
      ED.picks = regridPicks(ED.picks, ED.grid, ED.beats, ED.grid, nb);
      ED.beats = nb;
      renderEditor();
      return;
    }
  });
  document.addEventListener('input', (e) => { if (e.target && e.target.id === 'edName') ED.name = e.target.value; if (e.target && e.target.id === 'imTrkVol') imTrack().vol = Math.max(0, Math.min(1.5, (+e.target.value || 0) / 100)); });
  document.addEventListener('change', (e) => {
    const id = e.target && e.target.id;
    if (id === 'recMetro') ED.metro = !!e.target.checked;
    if (id && id.indexOf('im') === 0 && imChange(id, e.target.value, e.target)) return;
    if (id === 'traceCmp') { TR.cmp = e.target.value; renderTrace(); }
    if (id === 'tuTuning') { TU.tuning = e.target.value; TU.done = {}; TU.lock = -1; TU.read = null; tuSave(); renderTuner(); }
    if (id === 'tuA4') { TU.a4 = +e.target.value || 440; tuSave(); renderTuner(); }
    if (id === 'heroKeep') { try { localStorage.setItem('fretboard-hero-skip', e.target.checked ? '0' : '1'); } catch (er) {} flash(e.target.checked ? 'The welcome page opens when you open the site' : 'The site now opens straight to your last page'); }
    if (id === 'tuDing') { TU.ding = !!e.target.checked; tuSave(); if (TU.ding) tuChime(); }
    if (id === 'traceFill') { TR.fill = !!e.target.checked; renderTrace(); }
    if (id === 'padSlot') { ED.padSlot = +e.target.value || 0; renderEditor(); }
    if (id === 'instSel') {
      INST = INSTS.indexOf(e.target.value) >= 0 ? e.target.value : 'steel';
      try { localStorage.setItem('fretboard-inst', INST); } catch (err) {}
      warmUp();
      const ch = P.slots[0] || C_MAJOR_TRIAD;
      const tries = (n) => { const pk = PACKS[INST]; if (!pk || pk.state !== 'loading' || n > 40) { setTimeout(() => audition(ch), pk && pk.state === 'ready' ? 350 : 0); return; } setTimeout(() => tries(n + 1), 100); };
      tries(0);
    }
    if (id === 'learnToggle') { GUIDE.learn = !!e.target.checked; saveGuide(); syncLearn(); if (GUIDE.learn) maybeLearnTour(TAB); }
    if (id === 'cpRoot') setHome(+e.target.value, S.hm === 'minor' ? 'minor' : 'major');
    if (id === 'txAuto') { ED.txAuto = !!e.target.checked; if (ED.take) applyTake(); }
    if (id === 'txFile' && e.target.files && e.target.files[0]) transcribeFile(e.target.files[0]);
    if (id === 'lsFile' && e.target.files && e.target.files[0]) { lsFile(e.target.files[0]); e.target.value = ''; }
    if (id === 'leRoot' || id === 'leQual' || id === 'leBass' || id === 'lePos' || id === 'leFret') leChange(id, e.target.value);
    if (id === 'leGhost') { LE.ghost = !!e.target.checked; try { localStorage.setItem('fretboard-le-ghost', LE.ghost ? '1' : '0'); } catch (err) {} renderLsEdit(); }
    if (id === 'slFile' && e.target.files && e.target.files[0]) { slFile(e.target.files[0]); e.target.value = ''; }
  });
  if (window.addEventListener) window.addEventListener('resize', () => { if (ED.tx) drawTx(); drawTake(); });
  document.addEventListener('change', (e) => {
    if (e.target && e.target.getAttribute && e.target.getAttribute('data-mx') !== null) { MX[e.target.getAttribute('data-mx')] = !!e.target.checked; mxSave(); return; }
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-mxreps')) { MX.reps = +e.target.value || 1; mxSave(); return; }
    if (e.target && e.target.id === 'playStyle') { P.style = e.target.value; saveProg(); renderProg(); previewRhythm(P.style); return; }
    const ty = e.target && e.target.closest ? e.target.closest('[data-slottype]') : null;
    if (ty) {
      const sl = P.slots[+ty.getAttribute('data-slottype')];
      if (sl && slotRetype(sl, ty.value)) { saveProg(); renderProg(); auditionSlot(sl); say('Changed to ' + sl.name + '.'); }
      return;
    }
    const s = e.target && e.target.closest ? e.target.closest('[data-slotstyle]') : null;
    if (!s) return;
    const sl = P.slots[+s.getAttribute('data-slotstyle')];
    if (!sl) return;
    sl.style = s.value;
    saveProg();
    renderProg();
    if (sl.style) previewRhythm(sl.style);
  });
  $('libSave').addEventListener('click', () => libSave(false));
  $('progSave').addEventListener('click', async () => { libEcho = true; try { await libSave(false); } finally { libEcho = false; } });
  $('libSaveNew').addEventListener('click', () => libSave(true));
  $('libName').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); libSave(false); } });

  const C_MAJOR_TRIAD = { name: 'C', tones: [{ name: 'C', pc: 0, label: '1' }, { name: 'E', pc: 4, label: '3' }, { name: 'G', pc: 7, label: '5' }] };
  (function () {
    const sel = $('instSel');
    if (!sel) return;
    sel.innerHTML = Object.keys(SAMPLED).map((k) => `<option value="${k}">${esc(SAMPLED[k])}</option>`).join('') + '<option value="synth">Simple synth (original)</option>';
    sel.value = INST;
  })();
  /* tabs: Fretboard, Keys and chords, Progression, Listen (the link remembers which one: #fretboard, #keys, #progression, #listen) */
  const TABS = ['fretboard', 'keys', 'progression', 'listen', 'improv', 'lessons', 'analyze'];
  let TAB = 'fretboard';
  let LAYOUT = root && root.classList && root.classList.contains('alltabs') ? 'one' : 'tabs';
  try { const l = localStorage.getItem('fretboard-layout'); if (l === 'one' || l === 'tabs') LAYOUT = l; } catch (e) {}
  // Tabs: one area at a time. One page: everything together; the tab buttons jump to each part.
  function setLayout(l) {
    setTimeout(() => tabLead(TAB), 0);
    LAYOUT = l === 'one' ? 'one' : 'tabs';
    const st = $('dockStrip');
    if (st && st.setAttribute) st.setAttribute('data-key', '');
    if (root && root.classList) root.classList.toggle('alltabs', LAYOUT === 'one');
    qsa(document, '[data-layout]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-layout') === LAYOUT)));
    try { localStorage.setItem('fretboard-layout', LAYOUT); } catch (e) {}
    syncDock();
    try { pinPaint(lastVM); } catch (e) {}
  }
  /* Four areas (Explore, Learn & practise, Create, Listen), each with pages you swipe between, like GarageBand's instruments.
     Every page lives in one of the seven tabs above (TAB), so the rest of the code keeps using TAB; PAGE says which part of it shows.
     Old links still work: #fretboard, #keys, #progression, #studio (and #improv), #listen, #lessons, #analyze. */
  // ---- Thai (ไทย): the interface's words, swapped in place. Names of notes, chords and scales stay as they are (they are
  // what Thai guitar teachers use too); the long lesson texts are still in English.
  const I18N_TH = {"Where ideas collide: from the first riff to the finished song.": "ที่ไอเดียมาบรรจบกัน: ตั้งแต่ริฟแรกจนถึงเพลงที่เสร็จสมบูรณ์", "Pick a key and a pattern. The neck shows only that pattern, with every position from the nut to the 22nd fret.": "เลือกคีย์และแพทเทิร์น คอกีตาร์จะแสดงเฉพาะแพทเทิร์นนั้น ทุกตำแหน่งตั้งแต่นัตจนถึงเฟรตที่ 22", "Share and export": "แชร์และส่งออก", "Guide": "คู่มือ", "Home": "หน้าแรก", "Explore": "สำรวจ", "Learn & practise": "เรียนและฝึก", "Create": "สร้างสรรค์", "Listen": "ฟัง", "Layout": "การจัดหน้า", "Tabs": "แท็บ", "One page": "หน้าเดียว", "Scales on the neck": "สเกลบนคอกีตาร์", "Scales": "สเกล", "Keys and chords": "คีย์และคอร์ด", "Keys": "คีย์", "Library": "คลัง", "on the neck now": "อยู่บนคอกีตาร์ตอนนี้", "Modes": "โหมด", "Arpeggios": "อาร์เปจจิโอ", "All": "ทั้งหมด", "7 notes": "7 โน้ต", "6 notes": "6 โน้ต", "8 notes": "8 โน้ต", "12 notes": "12 โน้ต", "Key": "คีย์", "Labels": "ป้ายกำกับ", "Notes": "โน้ต", "Intervals": "ขั้นคู่", "None": "ไม่แสดง", "Accidentals": "เครื่องหมายแปลงเสียง", "♭ Flats": "♭ แฟลต", "♯ Sharps": "♯ ชาร์ป", "Pattern": "แพทเทิร์น", "From fret": "จากเฟรต", "To fret": "ถึงเฟรต", "Show other notes faintly": "แสดงโน้ตอื่นแบบจาง ๆ", "Neck pinned": "ตรึงคอกีตาร์แล้ว", "Pin the neck": "ตรึงคอกีตาร์", "Compare": "เปรียบเทียบ", "Pick notes": "เลือกโน้ต", "Play": "เล่น", "Stop": "หยุด", "Auto": "อัตโนมัติ", "Next pattern every": "เปลี่ยนแพทเทิร์นทุก", "Order": "ลำดับ", "Click": "เสียงจังหวะ", "Shows each pattern in turn, in time with the song tempo, so you can keep playing.": "แสดงทีละแพทเทิร์นตามจังหวะเพลง คุณจึงเล่นต่อไปได้โดยไม่ต้องหยุด", "Chords in this scale": "คอร์ดในสเกลนี้", "Tap a chord to hear it and show it on the neck, inside the scale. Press + to add it to your progression.": "แตะคอร์ดเพื่อฟังและดูบนคอกีตาร์ภายในสเกล กด + เพื่อเพิ่มลงในทางเดินคอร์ดของคุณ", "Triads": "ทรัยแอด", "7th chords": "คอร์ด 7", "9th chords": "คอร์ด 9", "Hide other scale notes": "ซ่อนโน้ตอื่นในสเกล", "Nearby keys": "คีย์ใกล้เคียง", "relative minor": "ไมเนอร์สัมพันธ์", "Notes in this pattern": "โน้ตในแพทเทิร์นนี้", "Step pattern (semitones)": "ระยะห่าง (ครึ่งเสียง)", "Guitar sounds:": "เสียงกีตาร์:", "Explore a key: the circle of fifths, the chords that belong to it, and where each chord likes to go next.": "สำรวจคีย์: วงจรคู่ห้า คอร์ดที่อยู่ในคีย์ และคอร์ดแต่ละตัวมักไปต่อที่ไหน", "Key explorer": "สำรวจคีย์", "Choose a key": "เลือกคีย์", "Major": "เมเจอร์", "Minor": "ไมเนอร์", "Next chords": "คอร์ดถัดไป", "Related keys": "คีย์ที่เกี่ยวข้อง", "Strong pull": "แรงดึงมาก", "Common": "พบบ่อย", "Colour": "เพิ่มสีสัน", "Secondary dominants": "โดมิแนนต์รอง (secondary dominant)", "Borrowed from the parallel minor": "ยืมจากไมเนอร์คู่ขนาน", "Substitutes and leading-tone chords": "คอร์ดแทนและคอร์ดลีดดิงโทน", "Scales for this key": "สเกลสำหรับคีย์นี้", "Modes with the same notes": "โหมดที่ใช้โน้ตชุดเดียวกัน", "Home scale": "สเกลหลัก", "Pentatonic and blues": "เพนทาโทนิกและบลูส์", "On the tonic": "บนโทนิก", "Relative minor": "ไมเนอร์สัมพันธ์", "From the parallel minor": "จากไมเนอร์คู่ขนาน", "Parallel minor": "ไมเนอร์คู่ขนาน", "Dominant (V)": "โดมิแนนต์ (V)", "Subdominant (IV)": "ซับโดมิแนนต์ (IV)", "Music theory from the first note, then how to improvise. Every lesson plays its example on the neck.": "ทฤษฎีดนตรีตั้งแต่โน้ตตัวแรก แล้วต่อด้วยการด้นสด ทุกบทเรียนเล่นตัวอย่างให้ดูบนคอกีตาร์", "Lessons": "บทเรียน", "Ear training": "ฝึกฟัง", "Ear": "ฝึกฟัง", "Practice game": "เกมฝึกซ้อม", "Practice": "ฝึกซ้อม", "Start with the basics of music theory, then learn to improvise. Every lesson has an example you can play: the notes light up on the neck as they sound, and the words follow along.": "เริ่มจากพื้นฐานทฤษฎีดนตรี แล้วเรียนการด้นสด ทุกบทเรียนมีตัวอย่างให้กดเล่น โน้ตจะสว่างบนคอกีตาร์ตามเสียง พร้อมคำอธิบายไปทีละห้อง", "Part 1 · Music theory basics": "ส่วนที่ 1 · พื้นฐานทฤษฎีดนตรี", "Part 2 · Learn to improvise": "ส่วนที่ 2 · เรียนการด้นสด", "Part 3 · Example melodies, bar by bar": "ส่วนที่ 3 · ตัวอย่างทำนอง ทีละห้อง", "Part 4 · Improvising in different styles": "ส่วนที่ 4 · การด้นสดในสไตล์ต่าง ๆ", "Part 5 · Famous progressions in real songs": "ส่วนที่ 5 · ทางเดินคอร์ดดังในเพลงจริง", "Play example": "เล่นตัวอย่าง", "Press play to hear it and watch the notes on the neck.": "กดเล่นเพื่อฟังและดูโน้ตบนคอกีตาร์", "Hear intervals, chords and scale degrees and name them. The ones you miss come back more often.": "ฟังขั้นคู่ คอร์ด และลำดับขั้นในสเกล แล้วบอกชื่อ ข้อที่ตอบผิดจะกลับมาบ่อยขึ้น", "Hear it, then name it. Start with a few sounds that are easy to tell apart and add more as you get them right: the ones you miss come back more often. Keys: 1–9 to answer, Space to hear it again, Enter for the next one.": "ฟังแล้วบอกชื่อ เริ่มจากเสียงไม่กี่แบบที่แยกง่าย แล้วเพิ่มเมื่อตอบถูก ข้อที่ผิดจะกลับมาบ่อยขึ้น ปุ่มลัด: 1–9 เพื่อตอบ, Space ฟังอีกครั้ง, Enter ข้อต่อไป", "Chords": "คอร์ด", "Scale degrees": "ลำดับขั้นในสเกล", "Progressions": "ทางเดินคอร์ด", "Melodies": "ทำนอง", "Rhythms": "จังหวะ", "Up": "ขึ้น", "Down": "ลง", "Together": "พร้อมกัน", "Mixed": "สลับกัน", "Level": "ระดับ", "4th, 5th, octave": "คู่ 4, คู่ 5, ออกเทฟ", "+ 2nds and 3rds": "+ คู่ 2 และคู่ 3", "+ 6ths and 7ths": "+ คู่ 6 และคู่ 7", "All twelve": "ครบทั้ง 12", "Major or minor": "เมเจอร์หรือไมเนอร์", "+ diminished, augmented": "+ ดิมินิช, ออกเมนเต็ด", "Seventh chords": "คอร์ด 7", "All eight": "ครบทั้ง 8", "1, 3 and 5": "1, 3 และ 5", "1 to 5": "1 ถึง 5", "All seven": "ครบทั้ง 7", "Three loops": "3 ลูป", "+ two minor ones": "+ แบบไมเนอร์ 2 แบบ", "3 notes: 1, 2, 3": "3 โน้ต: 1, 2, 3", "4 notes: 1 to 5": "4 โน้ต: 1 ถึง 5", "4 notes: whole scale": "4 โน้ต: ทั้งสเกล", "8th notes": "โน้ตเขบ็ต 1 ชั้น", "16th notes": "โน้ตเขบ็ต 2 ชั้น", "Start": "เริ่ม", "Play again": "เล่นอีกครั้ง", "Just the note": "เฉพาะโน้ต", "Just the tune": "เฉพาะทำนอง", "Undo": "ย้อนกลับ", "Next question →": "ข้อต่อไป →", "Hear the answer": "ฟังคำตอบ", "Hear yours": "ฟังคำตอบของคุณ", "Right!": "ถูกต้อง!", "Which interval?": "ขั้นคู่อะไร?", "Which kind of chord?": "คอร์ดชนิดไหน?", "Which note of the scale is the last one?": "โน้ตตัวสุดท้ายคือขั้นที่เท่าไรของสเกล?", "Which progression?": "ทางเดินคอร์ดแบบไหน?", "Which rhythm did you hear?": "ได้ยินจังหวะแบบไหน?", "Write down the rest of the tune, note by note (the first note, 1, is filled in).": "เขียนทำนองที่เหลือทีละโน้ต (โน้ตแรกคือ 1 ใส่ไว้ให้แล้ว)", "You will hear two notes. Name the distance between them.": "คุณจะได้ยินโน้ตสองตัว บอกระยะห่างระหว่างกัน", "You will hear one chord. Is it major, minor, or another kind?": "คุณจะได้ยินคอร์ดหนึ่งตัว เป็นเมเจอร์ ไมเนอร์ หรือชนิดอื่น?", "You will hear four chords that set the key (I – IV – V – I), then one note. Name its scale degree.": "คุณจะได้ยินคอร์ดสี่ตัวที่บอกคีย์ (I – IV – V – I) แล้วตามด้วยโน้ตหนึ่งตัว บอกว่าเป็นขั้นที่เท่าไรของสเกล", "You will hear four chords, one per bar. Name the progression: listen for where it starts and for the minor chord.": "คุณจะได้ยินคอร์ดสี่ตัว ห้องละหนึ่งตัว บอกชื่อทางเดินคอร์ด: ฟังว่าเริ่มที่ไหนและคอร์ดไมเนอร์อยู่ตรงไหน", "You will hear the key (I – IV – V – I), then a short tune that starts on 1. Tap its notes in order.": "คุณจะได้ยินคีย์ (I – IV – V – I) แล้วตามด้วยทำนองสั้น ๆ ที่เริ่มจาก 1 แตะโน้ตตามลำดับ", "You will hear four clicks to count you in, then a one-bar rhythm on one note. Pick the boxes that match: a filled box is a note starting.": "คุณจะได้ยินเสียงนับเข้าสี่ครั้ง แล้วตามด้วยจังหวะหนึ่งห้องบนโน้ตตัวเดียว เลือกแถวช่องที่ตรงกัน: ช่องทึบคือจุดที่โน้ตเริ่ม", "How it works:": "หลักการ:", "Play along as the notes light up in time, or answer the site’s phrases to practise improvising.": "เล่นตามโน้ตที่สว่างขึ้นตามจังหวะ หรือตอบวลีของเว็บเพื่อฝึกด้นสด", "Game": "เกม", "Scale patterns": "แพทเทิร์นสเกล", "Improvise: call and response": "ด้นสด: ถาม-ตอบ", "Beginner": "เริ่มต้น", "Intermediate": "กลาง", "Advanced": "ขั้นสูง", "Expert": "ผู้เชี่ยวชาญ", "Scale": "สเกล", "Pick another scale": "เลือกสเกลอื่น", "Tempo": "ความเร็ว", "Notes per beat": "โน้ตต่อจังหวะ", "Hear the notes": "ได้ยินโน้ต", "Backing chords": "คอร์ดประกอบ", "Speed up a little each round": "เร่งความเร็วขึ้นเล็กน้อยทุกรอบ", "Listen to me and score": "ฟังฉันเล่นและให้คะแนน", "Build a chord progression, choose its tempo and strumming, and play it on a loop.": "สร้างทางเดินคอร์ด เลือกความเร็วและรูปแบบการตี แล้วเล่นวนซ้ำ", "Melody": "ทำนอง", "Improviser": "ผู้ช่วยด้นสด", "Progression workspace": "พื้นที่ทำงานทางเดินคอร์ด", "Common progressions": "ทางเดินคอร์ดยอดนิยม", "Mode": "โหมด", "Hear": "ฟัง", "Use this": "ใช้อันนี้", "Your chords": "คอร์ดของคุณ", "empty": "ว่าง", "Song tempo and playback": "ความเร็วเพลงและการเล่น", "Song tempo": "ความเร็วเพลง", "Speed": "ความเร็ว", "Strumming pattern": "รูปแบบการตี", "Loop": "วนซ้ำ", "Click track": "เสียงเมโทรนอม", "Save progression": "บันทึกทางเดินคอร์ด", "Save changes": "บันทึกการแก้ไข", "MIDI for your DAW": "MIDI สำหรับ DAW", "Chord creator": "สร้างคอร์ด", "Clear all": "ล้างทั้งหมด", "Root": "โน้ตราก", "Bass note": "โน้ตเบส", "Type": "ชนิด", "Hear it": "ฟัง", "+ Add to progression": "+ เพิ่มลงทางเดินคอร์ด", "Close": "ปิด", "Find any chord": "ค้นหาคอร์ด", "Add best shape": "เพิ่มรูปที่ดีที่สุด", "Chord type": "ชนิดคอร์ด", "Open position": "ตำแหน่งสายเปิด", "Analysis": "การวิเคราะห์", "Strumming and picking pattern": "รูปแบบการตีและการเกา", "Chord": "คอร์ด", "+ New pattern": "+ รูปแบบใหม่", "Suggested patterns": "รูปแบบแนะนำ", "Tips": "เคล็ดลับ", "Strumming": "การตี", "Picking": "การเกา", "Save": "บันทึก", "The Studio: write or record a melody over your chords, with the scales that fit each one.": "สตูดิโอ: เขียนหรืออัดทำนองบนคอร์ดของคุณ พร้อมสเกลที่เข้ากับแต่ละคอร์ด", "Studio": "สตูดิโอ", "Suggest a start": "แนะนำจุดเริ่มต้น", "✦ Improvise for me": "✦ ด้นสดให้ฉัน", "Clear": "ล้าง", "Backing": "ดนตรีประกอบ", "Record guitar": "อัดกีตาร์", "Count-in": "นับเข้า", "Save melody": "บันทึกทำนอง", "Describe an idea in your own words. The improviser writes it over your chords and explains every bar.": "อธิบายไอเดียด้วยคำพูดของคุณเอง ผู้ช่วยด้นสดจะเขียนทำนองบนคอร์ดของคุณและอธิบายทุกห้อง", "Improvise for me": "ด้นสดให้ฉัน", "Improvise": "ด้นสด", "Tune your guitar: play one string at a time and bring the needle to the middle.": "ตั้งสายกีตาร์: ดีดทีละสายแล้วหมุนลูกบิดจนเข็มอยู่ตรงกลาง", "Tuner": "ตั้งสาย", "Hear my playing": "ฟังการเล่นของฉัน", "My playing": "การเล่นของฉัน", "Analyze a song": "วิเคราะห์เพลง", "Analyze": "วิเคราะห์", "Play one open string at a time and turn the peg until the needle sits in the green.": "ดีดสายเปล่าทีละสาย แล้วหมุนลูกบิดจนเข็มอยู่ในโซนสีเขียว", "Start tuner": "เริ่มตั้งสาย", "Hear the note": "ฟังโน้ต", "Tuning": "การตั้งสาย", "Reference": "เสียงอ้างอิง", "Play your guitar: the site names the chords you strum and works out the scale of what you play.": "เล่นกีตาร์ของคุณ: เว็บจะบอกชื่อคอร์ดที่คุณตี และหาว่าสิ่งที่คุณเล่นอยู่ในสเกลอะไร", "Chord listener": "ฟังคอร์ด", "Listen live": "ฟังสด", "Upload a clip": "อัปโหลดคลิป", "Tips for better results": "เคล็ดลับให้ผลแม่นขึ้น", "Scale listener": "ฟังสเกล", "Play a scale or a melody one note at a time, and see which scale it is.": "เล่นสเกลหรือทำนองทีละโน้ต แล้วดูว่าเป็นสเกลอะไร", "Start over": "เริ่มใหม่", "What you played, on the neck": "สิ่งที่คุณเล่น บนคอกีตาร์", "Show on the Fretboard": "แสดงบนคอกีตาร์", "Hear it back": "ฟังย้อนหลัง", "Open a song or a video: see and hear its chords, melody, scales and theory, and fix anything that is off.": "เปิดเพลงหรือวิดีโอ: ดูและฟังคอร์ด ทำนอง สเกล และทฤษฎี แล้วแก้ส่วนที่ไม่ตรงได้", "Song analyzer": "วิเคราะห์เพลง", "Open a song or video": "เปิดเพลงหรือวิดีโอ", "Try a demo song": "ลองเพลงตัวอย่าง", "What you get:": "สิ่งที่คุณจะได้:", "Check it by ear:": "ตรวจด้วยหู:", "Swipe for more": "ปัดเพื่อดูเพิ่ม", "Start playing": "เริ่มเล่น", "Take the 1-minute tour": "ดูทัวร์ 1 นาที", "Language": "ภาษา", "Lessons with examples": "บทเรียนพร้อมตัวอย่าง", "Show all 22 progressions": "แสดงทางเดินคอร์ดทั้ง 22 แบบ", "Nothing yet. Press": "ยังไม่มี กด", "minor 2nd": "ไมเนอร์ 2", "major 2nd": "เมเจอร์ 2", "minor 3rd": "ไมเนอร์ 3", "major 3rd": "เมเจอร์ 3", "perfect 4th": "เพอร์เฟกต์ 4", "tritone": "ไทรโทน", "perfect 5th": "เพอร์เฟกต์ 5", "minor 6th": "ไมเนอร์ 6", "major 6th": "เมเจอร์ 6", "minor 7th": "ไมเนอร์ 7", "major 7th": "เมเจอร์ 7", "octave": "ออกเทฟ", "major": "เมเจอร์", "minor": "ไมเนอร์", "diminished": "ดิมินิช", "augmented": "ออกเมนเต็ด", "Your tune:": "ทำนองของคุณ:", "Not quite.": "ยังไม่ถูก", "Use it offline": "ใช้แบบออฟไลน์", "Install as an app": "ติดตั้งเป็นแอป", "Keep all guitar sounds offline": "เก็บเสียงกีตาร์ทั้งหมดไว้ใช้ออฟไลน์", "Update the offline sounds": "อัปเดตเสียงสำหรับออฟไลน์", "Share the idea": "แชร์ไอเดีย", "Take it to your DAW": "นำไปใช้ใน DAW", "Copy as text": "คัดลอกเป็นข้อความ", "Two necks": "สองคอกีตาร์", "One neck, combined": "รวมบนคอเดียว", "Tick two scales to compare": "ติ๊กสองสเกลเพื่อเปรียบเทียบ", "Key of the second scale": "คีย์ของสเกลที่สอง", "Compare two scales": "เปรียบเทียบสองสเกล", "Close compare": "ปิดการเปรียบเทียบ", "top neck": "คอบน", "second neck": "คอที่สอง", "Two scales ticked. Untick one to pick another.": "ติ๊กครบสองสเกลแล้ว เอาติ๊กออกหนึ่งอันเพื่อเลือกอันอื่น", "Tick a second scale to compare.": "ติ๊กสเกลที่สองเพื่อเปรียบเทียบ", "Two scales at most: untick one first.": "เลือกได้สูงสุดสองสเกล: เอาติ๊กออกก่อนหนึ่งอัน", "Hear both": "ฟังทั้งสอง", "Swap them": "สลับกัน", "In both": "มีในทั้งสอง", "Compare scales": "เปรียบเทียบสเกล", "Tick two scales and see them on two fretboards, one right under the other: the notes they share and the ones that change.": "ติ๊กสองสเกลแล้วดูบนคอกีตาร์สองคอ วางซ้อนบนล่าง: โน้ตที่มีร่วมกันและโน้ตที่เปลี่ยนไป", "Tick two scales (click, or Shift-click to add one more). The first goes on the top fretboard, the second on the fretboard right under it.": "ติ๊กสองสเกล (คลิก หรือ Shift+คลิกเพื่อเพิ่มอีกอัน) สเกลแรกอยู่บนคอกีตาร์ด้านบน สเกลที่สองอยู่บนคอกีตาร์ที่อยู่ใต้ลงมา", "Key of the top scale": "คีย์ของสเกลด้านบน", "Where on the neck": "ตำแหน่งบนคอกีตาร์", "Show": "แสดง", "Whole neck": "ทั้งคอกีตาร์", "Show the comparison": "แสดงการเปรียบเทียบ", "under it": "คอล่าง", "Second scale": "สเกลที่สอง", "Dominant scales": "สเกลโดมิแนนต์", "Full screen": "เต็มจอ", "Exit full screen": "ออกจากเต็มจอ", "Full screen (Esc to leave)": "เต็มจอ (กด Esc เพื่อออก)", "Leave full screen (Esc)": "ออกจากเต็มจอ (Esc)", "This browser did not allow full screen": "เบราว์เซอร์นี้ไม่อนุญาตให้เต็มจอ", "Learn": "เรียน", "Tour": "ทัวร์", "Where ideas collide": "ที่ไอเดียมาบรรจบกัน", "Strumming and picking": "การตีคอร์ดและการเกา", "Patterns": "แพทเทิร์น", "Strumming and picking patterns for your progression: pick one, watch the chart, make your own or record it from your guitar.": "แพทเทิร์นการตีคอร์ดและการเกาสำหรับคอร์ดของคุณ: เลือกแบบที่ชอบ ดูชาร์ต สร้างเอง หรืออัดจากกีตาร์ของคุณ", "Choose how your progression is played: a strum or a picking pattern. Watch the chart light up as it plays, make your own, or strum on the pad or your guitar and the site writes the pattern for you. The pattern you pick here plays your chords on the Chords page.": "เลือกวิธีเล่นคอร์ดของคุณ: ตีคอร์ดหรือเกา ดูชาร์ตสว่างขึ้นขณะเล่น สร้างแพทเทิร์นเอง หรือตีบนแพดหรือกีตาร์ของคุณแล้วเว็บจะเขียนแพทเทิร์นให้ แพทเทิร์นที่เลือกตรงนี้จะใช้เล่นคอร์ดในหน้าคอร์ด", "Play your progression with this pattern": "เล่นคอร์ดของคุณด้วยแพทเทิร์นนี้", "Chord suggestions": "คอร์ดแนะนำ", "Build a chord progression and play it. Start from a suggestion or find any chord below, then drag a card, or use its arrows, to reorder.": "สร้างทางเดินคอร์ดแล้วเล่น เริ่มจากคอร์ดแนะนำหรือค้นหาคอร์ดใดก็ได้ด้านล่าง แล้วลากการ์ดหรือใช้ลูกศรเพื่อจัดลำดับ", "Nothing here yet. Pick one of the": "ยังไม่มีคอร์ด เลือกจาก", "My saved progressions": "ทางเดินคอร์ดที่บันทึกไว้"};
  let LANG = (() => { try { const v = localStorage.getItem('fretboard-lang'); if (v === 'th' || v === 'en') return v; } catch (e) {} return /^th/i.test((navigator && navigator.language) || '') ? 'th' : 'en'; })();
  // a few phrases with numbers in them
  const I18N_RX = [[/^of (\d+) right$/, '/ $1 ข้อถูก'], [/^(\d+) in a row$/, 'ถูกติดกัน $1 ข้อ'], [/^Bar (\d+)$/, 'ห้อง $1'], [/^Pattern (\d+) · starts on (\S+)$/, 'แพทเทิร์น $1 · เริ่มที่ $2'], [/^Same key \((\S+)\)$/, 'คีย์เดียวกัน ($1)'], [/^(\S+) \(same notes\)$/, '$1 (โน้ตชุดเดียวกัน)']];
  const I18N_ORIG = new WeakMap(), I18N_SET = new WeakMap(), I18N_ATTR = ['aria-label', 'title', 'placeholder'];
  function i18nText(n) {
    if (I18N_SET.get(n) === n.nodeValue) return;   // our own change
    if (I18N_ORIG.has(n) && I18N_SET.has(n)) { I18N_ORIG.delete(n); I18N_SET.delete(n); }   // the page wrote new words here
    const raw = n.nodeValue, key = raw.trim();
    if (LANG !== 'th' || !key) return;
    let t = I18N_TH[key];
    if (!t) { const rx = I18N_RX.find((r) => r[0].test(key)); if (rx) t = key.replace(rx[0], rx[1]); }
    if (!t) return;
    const v = raw.replace(key, t);
    I18N_ORIG.set(n, raw); I18N_SET.set(n, v); n.nodeValue = v;
  }
  function i18nAttrs(el) {
    if (LANG !== 'th' || !el.getAttribute) return;
    I18N_ATTR.forEach((a) => { const v = el.getAttribute(a); if (v && I18N_TH[v.trim()]) { if (!el.__i18n) el.__i18n = {}; el.__i18n[a] = v; el.setAttribute(a, I18N_TH[v.trim()]); } });
  }
  function i18nTree(root) {
    if (!root || LANG !== 'th') return;
    if (root.nodeType === 3) { i18nText(root); return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE|svg|TEXTAREA)$/.test(root.nodeName)) return;
    i18nAttrs(root);
    const w = document.createTreeWalker(root, 5, { acceptNode: (n) => (n.nodeType === 1 && /^(SCRIPT|STYLE|svg|TEXTAREA)$/.test(n.nodeName) ? 2 : 1) });
    let n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) i18nText(n); else i18nAttrs(n); }
  }
  // back to English: put every word back
  function i18nRestore() {
    const w = document.createTreeWalker(document.body, 5);
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) { if (I18N_ORIG.has(n) && I18N_SET.get(n) === n.nodeValue) n.nodeValue = I18N_ORIG.get(n); I18N_ORIG.delete(n); I18N_SET.delete(n); }
      else if (n.__i18n) { Object.keys(n.__i18n).forEach((a) => n.setAttribute(a, n.__i18n[a])); n.__i18n = null; }
    }
  }
  let i18nObs = null, i18nQ = [], i18nPending = false;
  function i18nWatch() {
    if (i18nObs || !window.MutationObserver) return;
    i18nObs = new MutationObserver((ms) => {
      if (LANG !== 'th') return;
      ms.forEach((m) => { if (m.type === 'characterData') i18nQ.push(m.target); else m.addedNodes.forEach((x) => i18nQ.push(x)); if (m.type === 'attributes') i18nQ.push(m.target); });
      if (!i18nPending) { i18nPending = true; Promise.resolve().then(() => { i18nPending = false; const q = i18nQ; i18nQ = []; q.forEach((x) => { try { if (x.nodeType === 3) i18nText(x); else i18nTree(x); } catch (e) {} }); }); }
    });
    i18nObs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: I18N_ATTR });
  }
  function setLang(l) {
    LANG = l === 'th' ? 'th' : 'en';
    try { localStorage.setItem('fretboard-lang', LANG); } catch (e) {}
    document.documentElement.lang = LANG;
    qsa(document, '[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === LANG)));
    if (LANG === 'th') { i18nWatch(); i18nTree(document.body); } else i18nRestore();
  }
  const PAGES = {
    scales: { tab: 'fretboard', area: 'explore', name: 'Scales on the neck', short: 'Scales',  hash: 'fretboard', lead: 'Pick a key and a pattern. The neck shows only that pattern, with every position from the nut to the 22nd fret.' },
    compare: { tab: 'fretboard', area: 'explore', name: 'Compare scales', short: 'Compare', hash: 'compare', lead: 'Tick two scales and see them on two fretboards, one right under the other: the notes they share and the ones that change.' },
    keys: { tab: 'keys', area: 'explore', name: 'Keys and chords', hash: 'keys', lead: 'Explore a key: the circle of fifths, the chords that belong to it, and where each chord likes to go next.' },
    lessons: { tab: 'lessons', area: 'learn', name: 'Lessons', hash: 'lessons', lead: 'Music theory from the first note, then how to improvise. Every lesson plays its example on the neck.' },
    ear: { tab: 'lessons', area: 'learn', name: 'Ear training', short: 'Ear', hash: 'ear', lead: 'Hear intervals, chords and scale degrees and name them. The ones you miss come back more often.' },
    practice: { tab: 'fretboard', area: 'learn', name: 'Practice game', short: 'Practice',  hash: 'practice', lead: 'Play along as the notes light up in time, or answer the site’s phrases to practise improvising.' },
    chords: { tab: 'progression', area: 'create', name: 'Chords', hash: 'progression', lead: 'Build a chord progression, choose its tempo and strumming, and play it on a loop.' },
    strum: { tab: 'progression', area: 'create', name: 'Strumming and picking', short: 'Strumming', hash: 'strum', lead: 'Strumming and picking patterns for your progression: pick one, watch the chart, make your own or record it from your guitar.' },
    melody: { tab: 'improv', area: 'create', name: 'Melody', hash: 'studio', lead: 'The Studio: write or record a melody over your chords, with the scales that fit each one.' },
    improviser: { tab: 'improv', area: 'create', name: 'Improviser', hash: 'improviser', lead: 'Describe an idea in your own words. The improviser writes it over your chords and explains every bar.' },
    tuner: { tab: 'listen', area: 'listen', name: 'Tuner', hash: 'tuner', lead: 'Tune your guitar: play one string at a time and bring the needle to the middle.' },
    hear: { tab: 'listen', area: 'listen', name: 'Hear my playing', short: 'My playing',  hash: 'hear', lead: 'Play your guitar: the site names the chords you strum and works out the scale of what you play.' },
    analyze: { tab: 'analyze', area: 'listen', name: 'Analyze a song', short: 'Analyze',  hash: 'analyze', lead: 'Open a song or a video: see and hear its chords, melody, scales and theory, and fix anything that is off.' },
  };
  const AREAS = [
    { id: 'explore', pages: ['scales', 'compare', 'keys'] },
    { id: 'learn', pages: ['lessons', 'ear', 'practice'] },
    { id: 'create', pages: ['chords', 'strum', 'melody', 'improviser'] },
    { id: 'listen', pages: ['tuner', 'hear', 'analyze'] },
  ];
  const PAGE_ORDER = AREAS.reduce((a, x) => a.concat(x.pages), []);
  const TAB_PAGE = { fretboard: 'scales', keys: 'keys', progression: 'chords', listen: 'tuner', improv: 'melody', lessons: 'lessons', analyze: 'analyze' };
  const HASH_ALIAS = { fretboard: 'scales', progression: 'chords', studio: 'melody', improv: 'melody', listen: 'tuner' };
  const hashPage = (h) => HASH_ALIAS[h] || (PAGES[h] ? h : null);
  const pageHash = (p) => '#' + (PAGES[p] || PAGES.scales).hash;
  let PAGE = 'scales';
  const tabHash = (t) => pageHash(t === TAB ? PAGE : TAB_PAGE[t]);
  const areaOf = (p) => AREAS.find((a) => a.id === (PAGES[p] || PAGES.scales).area);
  const PAGE_SEL = { strum: '#strumPanel', compare: '#cmpPick', ear: '#earPanel', scales: '#boardPanel', practice: '#pgPanel', melody: '#imPanel', improviser: '.imaiwrap', tuner: '#tunerPanel', hear: '#listenPanel' };
  const TAB_TARGET = { fretboard: 'boardPanel', keys: 'keyPanel', progression: 'progPanel', listen: 'tunerPanel', improv: 'imPanel', lessons: 'lsnPanel', analyze: 'anPanel' };
  const ARR = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const touchy = () => { try { return !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches); } catch (e) { return false; } };
  function renderPageBar() {
    const ar = areaOf(PAGE);
    qsa(document, 'button[data-area]').forEach((b) => b.setAttribute('aria-selected', String(b.getAttribute('data-area') === ar.id)));
    const bar = $('pageBar');
    if (!bar) return;
    const i = ar.pages.indexOf(PAGE), nm = (p) => esc(PAGES[p].name);
    const arrow = (d) => { const to = ar.pages[i + d]; return `<button type="button" class="pgarr" data-pagestep="${d}" aria-label="${d < 0 ? 'Previous' : 'Next'} page${to ? ': ' + nm(to) : ''}"${to ? '' : ' disabled'}>${ARR(d)}</button>`; };
    bar.innerHTML = `<div class="pgpills" role="tablist" aria-label="Pages">${ar.pages.map((p) => `<button type="button" role="tab" class="pgpill" data-page="${p}" aria-selected="${p === PAGE}">${PAGES[p].short ? `<span class="pgfull">${nm(p)}</span><span class="pgshort">${esc(PAGES[p].short)}</span>` : nm(p)}</button>`).join('')}</div><div class="pgarrs">` + arrow(-1) + arrow(1) + '</div>';
    const on = bar.querySelector('[aria-selected="true"]');
    try { if (on && on.scrollIntoView && on.parentNode.scrollWidth > on.parentNode.clientWidth) on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
    const hint = $('swipeHint');
    let swiped = false;
    try { swiped = localStorage.getItem('fretboard-swiped') === '1'; } catch (e) {}
    if (hint) hint.hidden = swiped || !touchy();
  }
  function tabLead() { try { const ld = $('tabLead'); if (ld) ld.textContent = LAYOUT === 'one' ? 'Scales, chords, keys and progressions on a real fretboard you can hear, plus lessons, a practice game, a tuner, listeners, a studio and a song analyzer.' : (PAGES[PAGE] || PAGES.scales).lead; } catch (e) {} }
  // the new page slides in from the side it came from
  function pageSlide(from, to) {
    if (calmMotion() || !from || from === to) return;
    const lay = document.querySelector && document.querySelector('.layout');
    if (!lay || !lay.classList) return;
    lay.classList.remove('page-in-r', 'page-in-l');
    void lay.offsetWidth;
    lay.classList.add(PAGE_ORDER.indexOf(to) > PAGE_ORDER.indexOf(from) ? 'page-in-r' : 'page-in-l');
    setTimeout(() => lay.classList.remove('page-in-r', 'page-in-l'), 320);
  }
  let pageReady = false;
  function setTab(t, pg) {
    if (pg && PAGES[pg]) t = PAGES[pg].tab;
    if (TABS.indexOf(t) < 0) t = 'fretboard';
    if (!pg || !PAGES[pg] || PAGES[pg].tab !== t) pg = PAGES[PAGE] && PAGES[PAGE].tab === t ? PAGE : TAB_PAGE[t];
    const before = PAGE;
    PAGE = pg;
    try { localStorage.setItem('fretboard-page', PAGE); localStorage.setItem('fretboard-area-' + PAGES[PAGE].area, PAGE); } catch (e) {}
    try { if (t !== 'lessons' && LAYOUT === 'tabs') ldStop(); } catch (e) {}
    tabLead();
    if (t === 'improv') { try { renderImprov(); } catch (e) {} }
    if (t === 'lessons') { try { if (!lessonsDone) renderLessons(); earRender(); } catch (e) {} }
    // the comparison lives on its own page (in the one-page layout it waits for its button)
    { const want = PAGE === 'compare' && LAYOUT === 'tabs'; if (want !== !!S.cmpOn) { if (want) cmpEnter(); else S.cmpOn = false; try { render(); } catch (e) {} } }
    if (PAGE === 'improviser') { const d = document.querySelector && document.querySelector('.imaiwrap'); if (d && !d.open) d.open = true; }
    if (t !== 'analyze' && LAYOUT === 'tabs') { try { anPause(); } catch (e) {} }
    if (PAGE !== 'practice' && LAYOUT === 'tabs') { try { pgStop(); } catch (e) {} }
    if (PAGE !== 'scales' && LAYOUT === 'tabs') { try { autoStop(); } catch (e) {} }
    renderPageBar();
    const app = $('app');
    if (LAYOUT === 'one') {
      TAB = t;
      if (app && app.setAttribute) app.setAttribute('data-page', PAGE);
      try { localStorage.setItem('fretboard-tab', t); } catch (e) {}
      try { if (mayWriteHash() && location.hash !== pageHash(PAGE)) history.replaceState(null, '', pageHash(PAGE)); } catch (e) {}
      const el = (PAGE_SEL[PAGE] && document.querySelector(PAGE_SEL[PAGE])) || $(TAB_TARGET[t]);
      const nav = document.querySelector && document.querySelector('.tabs');
      if (el && el.getBoundingClientRect && window.scrollTo) {
        wantJump = true;
        const off = nav ? nav.getBoundingClientRect().height + 8 : 8;
        window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - off, behavior: calmMotion() ? 'auto' : 'smooth' });
      }
      syncDock();
      return;
    }
    const changed = t !== TAB, moved = PAGE !== before;
    TAB = t;
    if (app && app.setAttribute) { app.setAttribute('data-tab', t); app.setAttribute('data-page', PAGE); }
    try { localStorage.setItem('fretboard-tab', t); } catch (e) {}
    try { if (mayWriteHash() && location.hash !== pageHash(PAGE)) history.replaceState(null, '', pageHash(PAGE)); } catch (e) {}
    if (changed) maybeLearnTour(t);
    if (moved) {
      if (pageReady) pageSlide(before, PAGE);
      wantJump = true;
      const nav = document.querySelector && document.querySelector('.tabs');
      if (nav && window.scrollTo && nav.getBoundingClientRect().top < 0) window.scrollTo(0, window.scrollY + nav.getBoundingClientRect().top - 2);
    }
    pageReady = true;
    syncDock();
  }
  function setPage(p) { if (PAGES[p]) setTab(PAGES[p].tab, p); }
  function stepPage(d) {
    const ar = areaOf(PAGE), to = ar.pages[ar.pages.indexOf(PAGE) + d];
    if (to) setPage(to);
    return !!to;
  }
  function goArea(id) {
    const ar = AREAS.find((a) => a.id === id);
    if (!ar) return;
    let p = ar.pages[0];
    if (LAYOUT === 'tabs') { try { const last = localStorage.getItem('fretboard-area-' + id); if (ar.pages.indexOf(last) >= 0) p = last; } catch (e) {} }
    setPage(p);
  }
  // a part of the page that sits on another page of the same area: open that page first
  function revealPage(el) {
    if (!el || !el.closest || LAYOUT !== 'tabs') return;
    const host = el.closest('[data-page-of]');
    if (!host) return;
    const list = host.getAttribute('data-page-of').split(/\s+/);
    if (list.indexOf(PAGE) < 0 && PAGES[list[0]]) setPage(list[0]);
  }
  function pageClick(t) {
    const ar = t.closest('button[data-area]');
    if (ar) { goArea(ar.getAttribute('data-area')); return true; }
    const st = t.closest('[data-pagestep]');
    if (st) { if (!st.disabled) stepPage(+st.getAttribute('data-pagestep')); return true; }
    const pb = t.closest('button[data-page]');
    if (pb) { setPage(pb.getAttribute('data-page')); return true; }
    return false;
  }
  // swipe sideways anywhere on the page for the next or previous page of the area (not on the neck, sliders or anything that scrolls sideways)
  const SW = { on: false, x: 0, y: 0, t: 0 };
  function swipeStartOk(el) {
    for (let n = el; n && n !== document.body && n.nodeType === 1; n = n.parentNode) {
      if (n.matches && n.matches('input, select, textarea, [contenteditable="true"], svg, canvas, .neck-scroll, .imroll, .noswipe, .guide-panel, #tourCard, #hero')) return false;
      if (n.scrollWidth > n.clientWidth + 4) {
        let ox = '';
        try { ox = getComputedStyle(n).overflowX; } catch (e) {}
        if (ox === 'auto' || ox === 'scroll') return false;
      }
    }
    return true;
  }
  document.addEventListener('touchstart', (e) => {
    SW.on = false;
    if (LAYOUT !== 'tabs' || HERO.on || TOUR.name || !e.touches || e.touches.length !== 1) return;
    const tg = e.target;
    if (!tg || !tg.closest || !tg.closest('.layout, #pageBar, #swipeHint')) return;
    if (!swipeStartOk(tg)) return;
    SW.on = true; SW.x = e.touches[0].clientX; SW.y = e.touches[0].clientY; SW.t = Date.now();
  }, { passive: true });
  document.addEventListener('touchmove', (e) => { if (SW.on && e.touches && e.touches.length > 1) SW.on = false; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!SW.on) return;
    SW.on = false;
    const tch = e.changedTouches && e.changedTouches[0];
    if (!tch) return;
    const dx = tch.clientX - SW.x, dy = tch.clientY - SW.y, dt = Date.now() - SW.t;
    if (dt > 800 || Math.abs(dx) < 70 || Math.abs(dx) < 1.8 * Math.abs(dy)) return;
    try { const sel = window.getSelection && String(window.getSelection()); if (sel) return; } catch (err) {}
    if (stepPage(dx < 0 ? 1 : -1)) { try { localStorage.setItem('fretboard-swiped', '1'); } catch (err) {} const h = $('swipeHint'); if (h) h.hidden = true; }
  }, { passive: true });
  if (window.addEventListener) window.addEventListener('hashchange', () => { const raw = (location.hash || '').slice(1); if (raw === 'home') { if (!HERO.on) showHero(true); return; } const p = hashPage(raw); if (p) { if (HERO.on) showHero(false); setPage(p); } });
  // folded sections stay folded next time
  try {
    const open = JSON.parse(localStorage.getItem('fretboard-secs') || '{}');
    qsa(document, 'details[data-sec]').forEach((d) => { if (open[d.getAttribute('data-sec')] === false) d.open = false; });
  } catch (e) {}
  document.addEventListener('toggle', (e) => {
    const d = e.target;
    if (!d || !d.getAttribute || !d.getAttribute('data-sec')) return;
    try {
      const open = JSON.parse(localStorage.getItem('fretboard-secs') || '{}');
      open[d.getAttribute('data-sec')] = d.open;
      localStorage.setItem('fretboard-secs', JSON.stringify(open));
    } catch (err) {}
  }, true);

  traceLoad();
  renderLibrary();
  renderTuner();
  // the lessons (dozens of examples) are built when their page is first opened, or once the page is idle, so a phone shows the site sooner
  try { offlineInit(); } catch (e) {}
  try { if (IM_FRESH && P.slots.length) imUseMine(true); renderImprov(); } catch (e) { console.error(e); }
  try { if (LANG === 'th') setLang('th'); else qsa(document, '[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === 'en'))); } catch (e) { console.error(e); }
  try {
    if (LAYOUT !== 'tabs' || TAB === 'lessons') renderLessons();
    else { const later = window.requestIdleCallback || ((f) => setTimeout(f, 1200)); later(() => { if (!lessonsDone) { try { renderLessons(); } catch (e) {} } }, { timeout: 3000 }); }
  } catch (e) { console.error(e); }
  render();
  renderProg();
  renderLib();
  initLib();
  try { pwDefault(); edDefault(); } catch (e) {}
  let startPage = 'scales';
  try {
    const h = hashPage((location.hash || '').slice(1));
    const saved = localStorage.getItem('fretboard-page');
    startPage = h || (PAGES[saved] ? saved : TAB_PAGE[localStorage.getItem('fretboard-tab')] || 'scales');
  } catch (e) {}
  const startTab = PAGES[startPage].tab;
  // a shared idea in the address (read here, once everything it needs is set up)
  try { const m = /[?&]idea=([^&#]+)/.exec(location.search || ''); if (m) IDEA = ideaUnpack(m[1]); } catch (e) { IDEA = null; }
  try { renderIdeaBar(); } catch (e) {}
  syncLearn();
  setLayout(LAYOUT);
  if (LAYOUT === 'tabs') setTab(startTab, startPage);
  else { TAB = startTab; PAGE = startPage; renderPageBar(); tabLead(); }
  // the welcome page opens whenever the site is opened at its plain address (not a link to a tab or a shared idea), unless the visitor turned it off
  let heroAtStart = true;
  try { heroAtStart = localStorage.getItem('fretboard-hero-skip') !== '1'; } catch (e) {}
  const hashNow = HASH0;
  if (hashNow === 'home' || (heroAtStart && !hashNow && !IDEA)) { try { showHero(true); } catch (e) {} }
  else if (GUIDE.firstVisit) setTimeout(() => { const gp = $('guidePanel'); if (gp && gp.hidden && !TOUR.name) { GUIDE.intro = true; openGuide(true); } }, 700);
})();
