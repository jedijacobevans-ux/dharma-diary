# Dharma Diary

A private place to keep guided meditations and teachings you find online, alongside your own notes.

**Use it here: https://jedijacobevans-ux.github.io/dharma-diary/**

No account, no sign-up, nothing to install.

## What it does

- **Save links** to meditations, talks and articles from anywhere on the web, with your own notes.
- **Write or paste text entries**: your reflections, or passages worth keeping.
- **Two sections, Practice and Theory.** An item can go in either or both.
- **Grouped by teacher or by tradition**
- **Plays inside the app**: YouTube videos, SoundCloud tracks and direct audio files (such as Dharma Seed downloads). Other links open in a new tab.
- **Search** titles, teachers, traditions, notes and text, across both sections or just one.
- **Favourites**: star items and filter to show only those.
- **Backups**: export your whole library as a file and import it again later.
- **Meditation timer**: a Timer tab with an end bell and optional interval bells. It keeps running while you browse your library.

## Your privacy

- **Your library is stored only in your own browser** (in its local storage). It is never sent to a server, because there isn't one.
- **No accounts, no analytics, no tracking.**
- **The app stores links, not the media itself.** When you play something, it streams from its original site (YouTube, SoundCloud and so on), and that site's own privacy policy applies. YouTube videos use YouTube's reduced-tracking player (youtube-nocookie.com). Thumbnail images for YouTube items load from YouTube's image server.

### Back up your library

Because everything lives in one browser, **clearing that browser's data erases your library**. A different browser or computer won't have it either. To keep it safe:

1. Click **Export backup** at the bottom of the page now and then. This downloads a file such as `dharma-diary-backup-2026-12-02.json`.
2. To restore it, or move it to another browser, click **Import backup** and choose that file. Importing **replaces** the library that's currently in the browser, and the app asks before doing so.

## Run your own copy (optional)

 To use Dharma Diary, just open the [website](https://jedijacobevans-ux.github.io/dharma-diary/). It works the same either way, and your library stays private in your browser.

Running your own copy on your computer is for when you want to change how the app looks or works, or when you'd simply like it to run without the website. It takes about 15 minutes the first time. You'll type a few commands, but each one is given in full below. Copy and paste them.

### 1. Install Node.js (one time only)

Node.js is a free program the app needs in order to run on your computer.

1. Go to **[nodejs.org](https://nodejs.org)** and click the big download button marked **LTS**.
2. Open the downloaded file and click through the installer, accepting the defaults. Your computer may ask for your password.

### 2. Download Dharma Diary (one time only)

1. At the top of this GitHub page, click the green **Code** button, then **Download ZIP**.
2. Find the downloaded file (usually in your **Downloads** folder) and double-click it to unzip it. You'll get a folder called **dharma-diary-main**.
3. Move that folder somewhere easy to find, such as your **Documents** folder.

### 3. Open a terminal in that folder

A terminal is a window where you type commands instead of clicking.

- **Mac:** open the **Terminal** app (press Cmd+Space, type "Terminal" and press Return). Type `cd` followed by a space, but don't press Return yet. Drag the **dharma-diary-main** folder from Finder into the Terminal window, which fills in its location. Now press Return.
- **Windows:** open the **dharma-diary-main** folder in File Explorer. Click in the address bar at the top (where the folder's location is shown), type `cmd` and press Enter. A terminal opens, already in the right folder.

### 4. Set it up (one time only)

In the terminal, paste this and press Return (Enter on Windows):

```
npm install
```

It downloads what the app needs. This takes a minute or two and prints a lot of text, which is normal. Warnings are fine, as long as it doesn't end with a line saying **ERR!**.

### 5. Start it

Paste this and press Return:

```
npm run dev
```

After a few seconds it shows a line with **http://localhost:5173**. Open that address in your web browser, and Dharma Diary appears.

**Keep the terminal window open while you use the app.** Closing it stops the app. To stop it on purpose, click in the terminal and press **Ctrl+C**.

### Next time

You only need steps 3 and 5: open a terminal in the folder, then run `npm run dev`.

### Good to know

- **Your copy has its own library.** Items you save in your copy are kept separately from the website, even in the same browser. To move your library between them, use **Export backup** in one and **Import backup** in the other.
- **Something went wrong?** Close the terminal, open a new one in the folder (step 3), and try the step again. If it still fails, [open an issue](https://github.com/jedijacobevans-ux/dharma-diary/issues) and paste the text the terminal showed.

### For developers

```bash
git clone https://github.com/jedijacobevans-ux/dharma-diary.git
cd dharma-diary
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check and build into dist/
npm run lint     # oxlint
```

Requires Node.js 20.19 or newer.

## How it's built

React, TypeScript, Vite and Tailwind CSS. There's no backend. All saving goes through one small module ([`src/storage.ts`](src/storage.ts)), so syncing between devices could be added later without changing the rest of the app. Every push to `main` is built and published to GitHub Pages automatically ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).

[`SPEC.md`](SPEC.md) describes what's in this version and what's planned for later.

## Licence

[MIT](LICENSE): free to use, change and share.

The timer's bells come from Freesound, both released under [CC0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain): the end bell is ["singing bowl hit 3.wav"](https://freesound.org/s/202003/) by ryancacophony, and the interval bell is ["singing bowl strike sound"](https://freesound.org/s/271370/) by inoshirodesign.
