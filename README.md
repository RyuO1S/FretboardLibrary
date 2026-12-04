# Fretboard Library

A guitar music-theory site: interactive chord shapes on the welcome page, scales and chords on the fretboard, a key explorer with the circle of fifths, a progression workspace with strumming and picking patterns, a chord listener and tuner, a Studio for writing or recording solos over your own progression and exporting them as MIDI, and a song analyzer for locally analyzing audio or video.

## Run it on your own computer

The chord listener's live mode needs the microphone, and browsers only allow that on `https://` pages or on `localhost`.

```sh
./build.sh
python3 -m http.server 8000
```

Then open http://localhost:8000 in Chrome, Edge or Safari and press **Listen live**.

## Analyze a song

Open **Analyze** and choose an audio or video file. Its audio is decoded and analyzed in the browser; it is not uploaded to a server. The analyzer shows the song's chords, melody, tempo and key, and lets you review and edit the transcription.

## Files

- `src/head.html`: styles and page markup
- `src/theory.js`: the music engine (scales, chords, rhythm, recording, song analysis and MIDI export)
- `src/ui.js`: the app, including the Studio, lessons, scale map and song analyzer
- `config.js`: optional Supabase settings for account-based progression sync
- `snd/`: guitar samples (one MP3 per instrument, with a JSON index of where each note starts)
- `build.sh`: joins the sources into `index.html`

## Credits

Guitar sounds: Musyng Kite soundfont, licensed CC BY-SA 3.0, prepared as MIDI.js soundfonts by Benjamin Gleitzman (github.com/gleitz/midi-js-soundfonts, MIT).
