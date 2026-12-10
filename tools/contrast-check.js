const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
for (const scheme of ['light', 'dark']) for (const tab of ['fretboard', 'keys', 'progression', 'listen', 'studio', 'home']) {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.addInitScript((sc) => { try { localStorage.setItem('fretboard-theme', sc); } catch (e) {} }, scheme);   // the theme as chosen with the button
  await p.goto('file://' + __dirname + '/tabs.html#' + tab); await p.waitForTimeout(400);
  const bad = await p.evaluate(() => {
    const parse = (c) => { if (!c) return null; let m = c.match(/^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/); if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : +m[4]]; m = c.match(/[\d.]+/g); if (!m) return null; return [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]]; };
    const lum = (v) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(v[0]) + 0.7152 * f(v[1]) + 0.0722 * f(v[2]); };
    const bgOf = (el) => { while (el) { const v = parse(getComputedStyle(el).backgroundColor); if (v && v[3] > 0.5) return v; el = el.parentElement; } return [255, 255, 255, 1]; };
    const out = [];
    document.querySelectorAll('button, a, label, span, b, p, small, h2, h3, h4, td, li, summary, select, input').forEach((el) => {
      if (!el.offsetParent || !el.textContent.trim() && el.tagName !== 'SELECT') return;
      if ([...el.childNodes].every((n) => n.nodeType !== 3 || !n.textContent.trim()) && el.tagName !== 'SELECT') return;   // only elements with their own text
      const st = getComputedStyle(el); if (st.visibility === 'hidden' || +st.opacity < 0.5) return;
      const c = parse(st.color), g = bgOf(el); if (!c) return;
      const a = lum(c), z = lum(g); const r = (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05);
      if (r < 3) out.push(el.tagName + '.' + String(el.className).slice(0, 24) + ' "' + el.textContent.trim().slice(0, 26) + '" ' + r.toFixed(2));
    });
    return out;
  });
  console.log(scheme, tab, bad.length ? bad.slice(0, 12).join(' | ') : 'ok');
  await p.close();
}
await b.close(); })();
