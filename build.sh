#!/bin/sh
# Builds index.html from the sources in src/ (head.html = styles + markup, theory.js = music engine, ui.js = the app)
set -e
cd "$(dirname "$0")"
# the sources are kept pure ASCII too, so an upload or merge tool can't garble their symbols (see tools/asciify.py)
python3 tools/asciify.py src/head.html src/theory.js src/ui.js
{
  printf '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#050607">\n<link rel="icon" type="image/svg+xml" href="icons/icon.svg">\n<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Fretboard">\n<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}img{max-width:100%%}[hidden]{display:none!important}</style>\n</head>\n<body>\n'
  cat src/head.html
  printf '<script src="config.js"></script>\n<script>\n'
  cat src/theory.js
  cat src/ui.js
  printf '</script>\n</body>\n</html>\n'
} > index.html
# keep the page pure ASCII so no upload tool can garble its symbols (see tools/asciify.py)
python3 tools/asciify.py index.html config.js
echo "built index.html"
