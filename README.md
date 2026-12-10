# Fretboard Library

A guitar music-theory site organized into four areas: Explore scales and keys, Learn & practise with lessons and a play-along game, Create progressions and melodies, and Listen with a tuner, chord listener and song analyzer. The Studio can write or record solos over your own progression and export them as MIDI; song analysis runs locally in the browser.

## Run it on your own computer

The chord listener's live mode needs the microphone, and browsers only allow that on `https://` pages or on `localhost`.

```sh
./build.sh
python3 -m http.server 8000
```

Then open http://localhost:8000 in Chrome, Edge or Safari and press **Listen live**.

## Learn and practise

Open **Learn & practise → Practice game** to play scale drills across fretboard positions or answer the site's improvisation phrases. Set the level and tempo; optional microphone scoring listens to your playing.

## Analyze a song

Open **Listen → Analyze a song** and choose an audio or video file. Its audio is decoded and analyzed in the browser; it is not uploaded to a server. The analyzer shows the song's chords, melody, tempo and key, and lets you review and edit the transcription.

## Compare scales

On the Fretboard page, choose **Compare** to display a second scale beside the first. Compare scales in the same key or scales that share notes, and optionally combine them on one neck.

## Install and use offline

On supported browsers, open **Share and export → Install as an app** (or use the browser's install/Add to Home Screen command). The app shell and loaded sounds are cached on the device. Use **Keep all the guitar sounds for offline** in the same panel to cache every instrument sample. Account sign-in and cloud sync still require a network connection.

## Files

- `src/head.html`: styles and page markup
- `src/theory.js`: the music engine (scales, chords, rhythm, recording, song analysis and MIDI export)
- `src/ui.js`: the app, including its four areas and page navigation, practice game, Studio, lessons, scale map and song analyzer
- `config.js`: optional Supabase settings for account-based progression sync
- `supabase/setup.sql`: creates the progression table and per-account row security policies
- `snd/`: guitar samples (one MP3 per instrument, with a JSON index of where each note starts)
- `sw.js`, `manifest.webmanifest`, `icons/`: offline caching and installable-app metadata
- `build.sh`: joins the sources into `index.html`, including app metadata

## Credits

Guitar sounds: Musyng Kite soundfont, licensed CC BY-SA 3.0, prepared as MIDI.js soundfonts by Benjamin Gleitzman (github.com/gleitz/midi-js-soundfonts, MIT).
