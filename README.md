# Kidooo Birthday Website

A responsive Vite + vanilla JavaScript birthday experience for Kidooo.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173/`).

## Production build

```bash
npm run build
npm run preview
```

Vite writes the production site to `dist/`. The Vite config uses a relative base so the build can be deployed from a GitHub Pages repository path.

## Included features

- Password entrance accepts `kidooo` and `Kidooo`.
- Warm light theme by default, with the original dark theme switch.
- Falling flower petals on both the login screen and the unlocked birthday experience. They stay behind the content and popups and respect reduced-motion preferences.
- Single-page birthday story flow, play corner, four-leaf clover interaction and celebration popup.
- 143 unique birthday wishes in `wishes.js`.
- Background piano track in `background-music.mp3` (playback begins after the password gesture; the visitor can pause/resume it).
- Full Hinglish apology letter.
- Simplified, reliable letter opening: the sealed envelope lifts and fades smoothly, then the parchment glides into the reader and the letter text appears in a gentle ember-like reveal. Closing and reopening resets the sequence.

## Assets

Keep the HTML, CSS, JavaScript, `wishes.js`, image files and MP3 in the same project folder. Do not move or rename the referenced assets.

## Important publishing notes

The password is a front-end presentation gate, not secure authentication. Anyone who can inspect the published source can discover it. The included music file is publicly accessible when deployed, so confirm you have permission to distribute the recording before publishing.
