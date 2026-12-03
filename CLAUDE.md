# Dharma Diary

A personal library of saved meditations and dharma teachings (links), plus simple text entries. Data lives only in the user's browser.

**SPEC.md is the source of truth.** Read it before starting each build step and keep to that step's scope (SPEC.md §8).

## Current status
- v1 complete: Steps 0–8, 10 and 11 done; Step 9 (auto-fill titles) skipped by the user and moved to the Later list. Further work comes from the Later list (SPEC.md §6).
- Step 12 (meditation timer, SPEC.md §2.9) done: `src/components/Timer.tsx`, helpers and `BellPlayer` in `src/timer.ts`. Bells are scheduled ahead in Web Audio so they ring on time in background tabs. Timer settings use `loadTimerSettings`/`saveTimerSettings` in `src/storage.ts` (separate key, not in backups). In `App.tsx`, `showTimer` sits beside `tab` (the library tab); `<Timer>` is always mounted so a sit survives tab switches. Bells: end `public/sounds/bell.m4a` (Freesound 202003, CC0, converted with `afconvert`), interval `public/sounds/interval-bell.mp3` (Freesound 271370, CC0). VS Code's built-in browser can't play the .m4a (no AAC); test sound in a real browser.
- Live site: https://jedijacobevans-ux.github.io/dharma-diary/ (GitHub Pages). `.github/workflows/deploy.yml` builds and deploys every push to main; it sets `GITHUB_PAGES=true` so `vite.config.ts` uses base `/dharma-diary/`. Licence: MIT. The README is written for public visitors.
- Backups: `src/backup.ts` (`downloadBackup`, `parseBackup`). Import validates the whole file and refuses it (changing nothing) if any item is unreadable; it replaces the library only after confirmation. Footer holds the "stored only in this browser" note and the Export/Import buttons.
- Search (`src/search.ts`): all words must match; ignores case and accents. Open question 2 decided by the user: search covers both tabs by default, with an All / Practice / Theory scope choice shown while searching. The Favourites filter also narrows search results.
- Embeds: `detectEmbed()` in `src/links.ts` is the source of truth for players; `withEmbedFields()` keeps the stored `embed`/`thumbnailUrl` in step with the URL (on save and on load). Players are in `src/components/MediaPlayer.tsx`. on.soundcloud.com short links are not supported (they fall back to a link card).
- Wording: in forms and item details, the Practice/Theory/Both field is labelled **"Category"** (the user's choice). The data field stays `tab`, and the top-level navigation is still called tabs.
- One form, `ItemFormDialog`, adds and edits both kinds; when adding it first asks "Link or text entry?". Text entries default the teacher to Me.
- Grouping rules live in `src/grouping.ts` (`groupItems`, `groupOf`, `normaliseTeacher`). After an edit, the item's group should open so it stays visible.
- Storage: `src/storage.ts` (`loadLibrary` / `saveLibrary`, key `dharma-diary`). App state lives in `App.tsx`.
- Theme colours and fonts live in the `@theme` block of `src/index.css` (user approved the warm near-black + ochre look).

## Stack
- React + TypeScript, built with Vite
- Tailwind CSS v4 via the `@tailwindcss/vite` plugin (`@import "tailwindcss";` in `src/index.css`)
- No backend, no database, no login in v1
- Hosting later: GitHub Pages or Netlify, from the public GitHub repo

## Key decisions
- All data is stored in `localStorage` under one key, as a single versioned `LibraryData` object (SPEC.md §3).
- **All storage access goes through one storage module.** No other file touches `localStorage`, so it can be swapped for sync later.
- Traditions are referenced by ID. Teachers are plain strings, matched ignoring case and surrounding spaces.
- The app stores links, never media. Embeds: YouTube (nocookie), SoundCloud, direct audio, otherwise a link card.
- Dark theme only: calm, minimal, soft edges, one muted accent. Original look, no borrowed branding.
- Desktop and laptop layout only in v1.
- Anything not in SPEC.md §2 goes on the Later list (§6), not into the code.

## Working rules
- Ask before adding any dependency beyond those in SPEC.md §4.
- The user is new to development. Explain things in plain terms, and end each step with a short "how to check it works" list.
- If something in the spec is technically hard, say so and suggest moving it to the Later list.
- Commit after each working step. Git identity uses the GitHub noreply email.

## Commands
- `npm run dev`: run locally at http://localhost:5173
- `npm run build`: type-check and build into `dist/`
- `npm run lint`: lint with oxlint

## Environment notes
- Node, Git and `gh` are installed via Homebrew at `/opt/homebrew` (Apple Silicon). The shell is bash (`~/.bash_profile`).

## UI conventions
- Every text input sets `autoComplete="off"`: the user does not want browser suggestions in the forms (only the app's own teacher suggestions).
- Teacher suggestions: `src/components/TeacherInput.tsx`; saved names go through `canonicalTeacher()` so case/spacing variants join the existing spelling. New traditions are created in `TraditionPicker` and saved only together with the item that uses them.
