# Dharma Diary — Spec (v1)

A personal library of guided meditations and dharma teachings saved from the internet, with a light journaling element. Built for one person first, published openly so anyone can use it.

---

## 1. Purpose and principles

- **What it is:** a calm, private place to collect links to meditations and teachings, add notes to them, and write or paste your own text entries alongside them.
- **Who it's for:** the author first. Published as open-source code on GitHub and hosted as a free website, so others can use it without rebuilding it.
- **Privacy model:** each person's data lives only in their own browser. No accounts, no server, no tracking.
- **Content:** the app stores links, never the media itself. Audio and video stay on their original sites and are embedded or linked.
- **Scope discipline:** v1 is small and finishable. Anything not listed in Section 2 goes to the Later list (Section 6).

---

## 2. v1 scope

### 2.1 Layout
- Two main tabs: **Practice** and **Theory**.
- Inside each tab, items are **grouped**. By default they're grouped by **Teacher**, and a toggle switches the grouping to **Tradition**.
- Groups appear as a scrollable list of names (e.g. *Tara Brach*, *Jack Kornfield*, *Me*, *Unknown*), each showing an item count.
- Clicking a group expands it like an accordion and shows its items. Clicking again collapses it.
- Groups are sorted alphabetically, with **Me** and **Unknown** (or **Unspecified** for traditions) always last.
- The app is designed for laptop or desktop browsers. A mobile layout isn't required in v1.

### 2.2 Item types
There are two kinds of item, and both appear together in the same tabs and groups.

1. **Link item.** A URL to a meditation, talk, article or other page, plus a free-text **notes** field.
2. **Text entry.** Text you write or paste into the app: your own thoughts, copied passages, anything else. Its teacher defaults to **Me**.

### 2.3 Fields shared by every item
- **Title** (required)
- **Tab:** Practice, Theory, or Both. Chosen when adding. An item marked Both appears in both tabs.
- **Teacher:** free text with autocomplete from teachers already used, so "Tara Brach" and "tara brach" don't become separate teachers. Matching ignores case and trims whitespace. **Unknown** and **Me** are always available.
- **Tradition:** exactly one per item.
  - The app starts with a starter list: Theravāda, Zen, Tibetan / Vajrayāna, Pure Land, Secular / Mindfulness, Mixed.
  - Users can **add their own** traditions, from the same picker used when adding an item.
  - **Mixed** is how you mark an item that spans traditions.
  - Items without a tradition are grouped under **Unspecified**.
- **Favourite:** a bookmark or star toggle.

### 2.4 Adding, editing and deleting
- One "Add" button opens a form. It first asks whether you're adding a link or a text entry.
- Every item can be edited and deleted. Deleting asks for confirmation.

### 2.5 Links and embeds
- **Any URL** can be saved.
- Where possible, the link plays inside the app:
  - **YouTube:** embedded player (prefer the youtube-nocookie.com domain). The thumbnail comes from the video ID.
  - **SoundCloud:** embedded SoundCloud widget player.
  - **Direct audio files** (.mp3, .m4a, .ogg, .wav, e.g. Dharma Seed download links): the browser's built-in audio player.
  - **Everything else:** a link card that opens the original page in a new tab.
- **Titles:** the user types the title for every link. Auto-filling titles (for YouTube and SoundCloud via oEmbed, or for any site) is on the Later list.
- **Broken links:** no automatic checking. If a link has died, the user finds out when opening it and can edit or delete the item.

### 2.6 Search and favourites
- A **search box** searches titles, teachers, traditions, notes and text-entry bodies, ignoring case.
- Search results appear as a flat list, overriding the grouped view until the search is cleared.
- A **Favourites** filter shows only favourited items within the current tab.

### 2.7 Backup
- **Export:** download the entire library as a single JSON file.
- **Import:** load a previously exported JSON file. Before importing, the app warns that this will replace the current library. Merging is on the Later list.
- The app shows a small reminder (e.g. in settings or the footer) that data lives only in this browser and should be backed up.

### 2.8 Design
- Minimal and calm, similar in mood to the Waking Up app, but with an original look (no borrowed branding or assets).
- **Dark neutral colour scheme** (charcoal or near-black backgrounds, warm off-white text, one muted accent colour).
- **Soft edges:** rounded corners, gentle shadows, generous spacing.
- Clean sans-serif body text. Headings may use a serif or the same family.
- Subtle transitions, no flashy animation.
- Only a dark theme in v1.

### 2.9 Meditation timer *(added after v1, Step 12)*
- A third tab, **Timer**, next to Practice and Theory.
- Duration: 5, 10, 15, 20, 30, 45 or 60 minutes, or any whole number of minutes from 1 to 180.
- An **end bell** when the time is up. Optional **interval bells** every 1, 5, 10, 15, 30 or 60 minutes (none at the very end), using a different, shorter bell sound. No opening bell or settle-in countdown.
- Begin, Pause / Resume, End (stops quietly). Buttons to test each bell.
- A sit keeps running on the other tabs; the Timer tab shows the time left.
- The screen is kept awake during a sit, where the browser allows it.
- The last duration and interval are remembered in this browser, under their own storage key (`dharma-diary-timer`), outside the library and its backups.
- Bell sounds (both CC0, from Freesound): the end bell is "singing bowl hit 3.wav" by ryancacophony (`public/sounds/bell.m4a`); the interval bell is "singing bowl strike sound" by inoshirodesign (`public/sounds/interval-bell.mp3`).
- Sits are not logged (that is the Practice log on the Later list).

---

## 3. Data model

Everything is stored in the browser's localStorage under one key (e.g. `dharma-diary`), as a single versioned object. All reading and writing goes through **one storage module**, so a sync backend can replace it later without touching the rest of the app.

```ts
type Tab = "practice" | "theory" | "both";

interface Tradition {
  id: string;          // unique ID (e.g. crypto.randomUUID())
  name: string;        // "Theravāda", "Mixed", user-added names…
  createdAt: string;   // ISO timestamp
}

interface BaseItem {
  id: string;
  title: string;
  tab: Tab;
  teacher: string;          // "Unknown", "Me", or a name
  traditionId: string | null; // null = "Unspecified"
  favourite: boolean;
  createdAt: string;        // ISO timestamp (stored, not used for sorting in v1)
  updatedAt: string;        // ISO timestamp — needed for future sync
}

interface LinkItem extends BaseItem {
  kind: "link";
  url: string;
  embed: "youtube" | "soundcloud" | "audio" | "none"; // detected from URL
  thumbnailUrl?: string;
  notes: string;            // free text, may be empty
}

interface TextItem extends BaseItem {
  kind: "text";
  body: string;             // the written/pasted text
}

type Item = LinkItem | TextItem;

interface LibraryData {
  schemaVersion: 1;
  items: Item[];
  traditions: Tradition[];
}
```

Notes:
- Traditions are referenced by **ID**, not name, so renaming one later is a single change.
- Teachers are plain strings. The teacher list is derived from the items.
- `schemaVersion` lets future versions upgrade old saved data safely.
- The export file is this `LibraryData` object as JSON.

---

## 4. Tech stack

| Part | Choice | Why |
|---|---|---|
| Framework | **React** | The most common way to build apps like this, so Claude Code is very fluent in it |
| Build tool | **Vite** | One command to run locally, fast reloads |
| Language | **TypeScript** | Helps Claude catch its own mistakes. The user doesn't need to read it |
| Styling | **Tailwind CSS** | Easy to set up and keep a consistent dark, soft, minimal theme |
| Storage | **localStorage**, in a single storage module | Simplest option, inspectable, plenty of room for text and links |
| Hosting | **GitHub Pages** or **Netlify** (free) | Deploys straight from the GitHub repo |
| Source | **Public GitHub repository** | Lets others use or fork it |

No backend, database, or login in v1.

---

## 5. Explicitly out of v1
- Sorting by date added (not wanted)
- Mobile-optimised layout
- Accounts, sync, or any server

---

## 6. Later list

**Priority**
- **Cross-device access and sync** between laptop and phone (see open question 1)

**Diary features**
- Practice log (date, duration, which meditation, quality or mood of the sit)
- Multiple dated reflections per item, instead of a single notes box
- Favourite quotes and timestamps from talks
- Uploading .txt / .md files
- PDF and Word document support

**Library features**
- Mobile layout and an installable app (PWA)
- Light theme option
- Duration or length field, with filtering by length
- Managing traditions and teachers: rename, merge, delete
- Merging on import, instead of replacing
- Automatic broken-link checking
- Auto-filling titles for YouTube and SoundCloud links via oEmbed when a link is pasted, falling back to manual entry (moved out of v1; was Step 9)
- Auto-filling title, thumbnail and teacher for any website (needs a small server-side helper)
- Embeds for more sites where allowed
- Collections or playlists

---

## 7. Open questions

1. **How should sync work?** (a) A hosted database with logins, which turns the free site into a service someone maintains, or (b) syncing through each user's own cloud storage file (e.g. Google Drive or Dropbox), which keeps the "your data is yours" model but is fiddlier to build. Decide before starting sync.
2. **Search scope:** v1 searches both tabs. Should it search only the current tab instead? *(Default: both tabs.)*
3. **Favourites view:** a filter inside each tab (v1 default) or a separate Favourites tab?
4. **Tradition default:** should new items default to Unspecified, or to the last tradition used? *(Default: Unspecified.)*
5. **Text entry tradition:** do text entries written by "Me" need a tradition, or should the field be hidden for them? *(Default: optional, like any item.)*

---

## 8. Build plan

Each step should end with something you can run and check in the browser. Commit to Git after every step that works.

**Step 0: Setup**
Install Node.js. Create a Vite + React + TypeScript project with Tailwind. Run it locally. Create the GitHub repository and make a first commit. Add a `CLAUDE.md` summarising the key decisions and pointing to this spec.
*Check:* the starter page opens at localhost.

**Step 1: App shell and theme**
Dark theme, header with the app name, Practice and Theory tabs, an "Add" button (not working yet), and an empty state message. Use a few hard-coded sample items.
*Check:* switching tabs works and the look feels right. Adjust the colours now, while it's cheap.

**Step 2: Storage module and adding link items**
Build the storage module (load, save, schema version). Add the form for link items with manual title, tab, teacher (plain text for now), tradition (starter list), and notes. Remove the sample data.
*Check:* add an item, refresh the page, and it's still there.

**Step 3: Grouped view**
Teacher/Tradition toggle and an accordion of groups with counts and alphabetical sorting, with Me/Unknown/Unspecified last. Items marked "Both" appear in both tabs.
*Check:* add items for three teachers and two traditions. Grouping, toggle and expand/collapse all behave correctly.

**Step 4: Item view, edit and delete**
Open an item to see its details and notes. Edit any field. Delete with confirmation.
*Check:* edit a title and teacher; the item moves to the correct group. Delete works and survives a refresh.

**Step 5: Embeds**
Detect YouTube, SoundCloud and direct audio links. Show the right player, or a link card otherwise. Add YouTube thumbnails.
*Check:* test one link of each type, plus an ordinary web page.

**Step 6: Text entries**
Add the "link or text entry?" choice to the Add form. The text entry form defaults teacher to Me. Display text entries in the same groups.
*Check:* paste a long passage, save, reopen, and edit it.

**Step 7: Teacher and tradition pickers**
Teacher autocomplete that ignores case. Adding a custom tradition from the picker.
*Check:* typing "tara" suggests "Tara Brach". A new tradition appears as its own group.

**Step 8: Search and favourites**
Search box with flat results. Favourite toggle on each item, and a Favourites filter.
*Check:* search finds words inside notes and text bodies. The filter shows only starred items.

**Step 9: Auto-fill titles** *(skipped: moved to the Later list)*

**Step 10: Export and import**
Export button that downloads JSON. Import with a replace warning. A short "your data lives in this browser" note.
*Check:* export, clear site data in the browser, import, and everything comes back.

**Step 11: Polish and deploy**
Tidy spacing, empty states and small rough edges. Write a README (what it is, privacy model, how to run it). Deploy to GitHub Pages or Netlify.
*Check:* the live URL works in a fresh browser.

**Step 12: Meditation timer** *(after v1; see §2.9)*
Timer tab with durations, end and interval bells, pause/resume, remembered settings.
*Check:* a 1-minute sit rings on time, even with the browser tab in the background. Pause and resume keep the time left. Settings survive a refresh.

---

## 9. Notes for Claude Code
- Read this spec before starting each step, and keep to the step's scope.
- Ask before adding dependencies beyond those listed in Section 4.
- Keep all storage access inside the storage module.
- The user is not an experienced developer. Explain how to run and test each step in plain terms, and end each step with a short "how to check it works" list.
- If something in the spec turns out to be technically hard, say so and suggest moving it to the Later list rather than building a complicated workaround.
