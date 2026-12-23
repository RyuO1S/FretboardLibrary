# Fretboard Library

A guitar music-theory site: scales, arpeggios and chord shapes on the fretboard, a key explorer with the circle of fifths, a progression workspace with strumming and picking patterns, and a chord listener.

## Run it on your own computer

The chord listener's live mode needs the microphone, and browsers only allow that on `https://` pages or on `localhost`.

```sh
./build.sh
python3 -m http.server 8000
```

Then open http://localhost:8000 in Chrome, Edge or Safari and press **Listen live**.

## Accounts (sign in and save progressions)

The site can let people sign in with an emailed link (no password), or with Google, and keep their saved progressions in their own account. It uses [Supabase](https://supabase.com) (free plan). Until it is set up, progressions are saved in each person's browser.

1. Create a free Supabase account and a new project.
2. In the project, open **SQL Editor → New query**, paste everything from `supabase/setup.sql`, and press **Run**. This makes the `progressions` table and the rules that keep each person's rows private.
3. Open **Authentication → URL Configuration**:
   - **Site URL**: where the site lives, for now `http://localhost:8000`.
   - **Redirect URLs**: add `http://localhost:8000/**`, and later your real address (for example `https://your-site.vercel.app/**`).
4. Open **Settings → API** and copy the **Project URL** and the **anon public** key into `config.js`. Never use the `service_role` key in the site.
5. Reload the site. "My progressions" in the Progression tab now shows the sign-in box.

Optional:
- **Google sign-in**: in **Authentication → Providers → Google**, follow Supabase's steps to add a Google client ID, then set `google: true` in `config.js`.
- **Email limits**: Supabase's built-in email sender only sends a few sign-in emails per hour. Before real users arrive, add your own email service under **Authentication → Emails → SMTP Settings** (Resend, Brevo and others have free plans).

## Files

- `src/head.html`: styles and page markup
- `src/theory.js`: the music engine (scales, chords, rhythm, recording and chord analysis)
- `src/ui.js`: the app
- `snd/`: guitar samples (one MP3 per instrument, with a JSON index of where each note starts)
- `config.js`: your Supabase settings for accounts (see above)
- `sw.js`, `manifest.webmanifest`, `icons/`: let the site work offline and be installed as an app (keep them next to `index.html`)
- `supabase/setup.sql`: the database table and privacy rules for accounts
- `build.sh`: joins the sources into `index.html`

## Credits

Electric guitar sounds (clean, jazz, overdrive, distortion, muted): notes from Karoryfer Samples (Black And Green Guitars, Shinyguitar, Emilyguitar), CC0, played through a modelled amp.
Improviser timing and note choices: counts measured from the 180 improvised solos in GuitarSet (Q. Xi, R. Bittner, J. Pauwels, X. Ye, J. P. Bello, ISMIR 2018), CC BY 4.0, https://zenodo.org/records/3371780. The site contains the counts only, no solos.
Acoustic guitar sounds: Musyng Kite soundfont, licensed CC BY-SA 3.0, prepared as MIDI.js soundfonts by Benjamin Gleitzman (github.com/gleitz/midi-js-soundfonts, MIT).
