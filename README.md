# Dharma Diary

A calm, private place to keep the guided meditations and dharma teachings you find online, alongside your own notes and reflections.

**Use it here: https://jedijacobevans-ux.github.io/dharma-diary/**

No account, no sign-up, nothing to install.

## What it does

- **Save links** to meditations, talks and articles from anywhere on the web, with your own notes.
- **Write or paste text entries**: your reflections, or passages worth keeping.
- **Two sections, Practice and Theory.** An item can go in either or both.
- **Grouped by teacher or by tradition**, in lists you can expand and collapse.
- **Plays inside the app**: YouTube videos, SoundCloud tracks and direct audio files (such as Dharma Seed downloads). Other links open in a new tab.
- **Search** titles, teachers, traditions, notes and text, across both sections or just one.
- **Favourites**: star items and filter to show only those.
- **Backups**: export your whole library as a file and import it again later.

## Your privacy

- **Your library is stored only in your own browser** (in its local storage). It is never sent to a server, because there isn't one.
- **No accounts, no analytics, no tracking.**
- **The app stores links, not the media itself.** When you play something, it streams from its original site (YouTube, SoundCloud and so on), and that site's own privacy policy applies. YouTube videos use YouTube's reduced-tracking player (youtube-nocookie.com). Thumbnail images for YouTube items load from YouTube's image server.

### Back up your library

Because everything lives in one browser, **clearing that browser's data erases your library**. A different browser or computer won't have it either. To keep it safe:

1. Click **Export backup** at the bottom of the page now and then. This downloads a file such as `dharma-diary-backup-2026-12-02.json`.
2. To restore it, or move it to another browser, click **Import backup** and choose that file. Importing **replaces** the library that's currently in the browser, and the app asks before doing so.

## Run it on your own computer

You'll need [Node.js](https://nodejs.org) (version 20.19 or newer).

```bash
git clone https://github.com/jedijacobevans-ux/dharma-diary.git
cd dharma-diary
npm install
npm run dev
```

Then open http://localhost:5173. Press Ctrl+C in the terminal to stop it.

A library saved at `localhost` is separate from the one on the live site. Use Export and Import to move it between them.

Other commands:

- `npm run build` checks the code and builds the site into `dist/`
- `npm run lint` checks the code for common mistakes

## How it's built

React, TypeScript, Vite and Tailwind CSS. There's no backend. All saving goes through one small module ([`src/storage.ts`](src/storage.ts)), so syncing between devices could be added later without changing the rest of the app. Every push to `main` is built and published to GitHub Pages automatically ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).

[`SPEC.md`](SPEC.md) describes what's in this version and what's planned for later.

## Licence

[MIT](LICENSE): free to use, change and share.
