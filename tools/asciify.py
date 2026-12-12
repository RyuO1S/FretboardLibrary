#!/usr/bin/env python3
"""Rewrites a built HTML page (or a .js file) so it contains only ASCII bytes.

Why: some upload tools re-encode files and turn every ♭, ♯, · or – into garbage like "â™­" or "Â·".
A file that is pure ASCII cannot be damaged that way, and the browser still shows exactly the same characters:
  - in HTML text and attributes a character becomes a numeric entity (&#x266D;)
  - inside <script> it becomes a JavaScript escape (\\u266d; characters beyond U+FFFF as a surrogate pair)
  - inside <style> it becomes a CSS escape (\\266d followed by a space)
Usage: asciify.py file [file ...]   (files are rewritten in place)
"""
import re, sys

def js_esc(text):
    out = []
    for ch in text:
        o = ord(ch)
        if o < 128:
            out.append(ch)
        elif o <= 0xFFFF:
            out.append('\\u%04x' % o)
        else:
            o -= 0x10000
            out.append('\\u%04x\\u%04x' % (0xD800 + (o >> 10), 0xDC00 + (o & 0x3FF)))
    return ''.join(out)

def css_esc(text):
    return ''.join(ch if ord(ch) < 128 else '\\%x ' % ord(ch) for ch in text)

def html_esc(text):
    return ''.join(ch if ord(ch) < 128 else '&#x%X;' % ord(ch) for ch in text)

def asciify_html(s):
    out, pos = [], 0
    for m in re.finditer(r'(<script\b[^>]*>)(.*?)(</script>)|(<style\b[^>]*>)(.*?)(</style>)', s, re.S | re.I):
        out.append(html_esc(s[pos:m.start()]))
        if m.group(1):
            out.append(html_esc(m.group(1)) + js_esc(m.group(2)) + m.group(3))
        else:
            out.append(html_esc(m.group(4)) + css_esc(m.group(5)) + m.group(6))
        pos = m.end()
    out.append(html_esc(s[pos:]))
    return ''.join(out)

for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    res = js_esc(src) if path.endswith('.js') else asciify_html(src)
    res.encode('ascii')  # fails loudly if anything slipped through
    open(path, 'w', encoding='ascii', newline='').write(res)
    print('ascii-only:', path, '(%d characters escaped)' % sum(1 for c in src if ord(c) > 127))
