// Export and import of the whole library as one JSON file (SPEC.md 2.7).
// The export file is the LibraryData object itself (SPEC.md section 3).

import type { Item, LibraryData, Tab, Tradition } from './types'

/** Downloads the library as dharma-diary-backup-YYYY-MM-DD.json. */
export function downloadBackup(library: LibraryData): void {
  const json = JSON.stringify(library, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const date = new Date().toISOString().slice(0, 10)

  const link = document.createElement('a')
  link.href = url
  link.download = `dharma-diary-backup-${date}.json`
  link.click()
  // Give the browser a moment to start the download before tidying up.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export type ParseResult =
  | { ok: true; library: LibraryData }
  | { ok: false; message: string }

const TABS: Tab[] = ['practice', 'theory', 'both']
const MAX_FILE_BYTES = 20 * 1024 * 1024

const isString = (v: unknown): v is string => typeof v === 'string'
const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** Checks one tradition, keeping only the fields the app knows about. */
function readTradition(v: unknown): Tradition | null {
  if (!isRecord(v) || !isString(v.id) || !isString(v.name)) return null
  if (!v.id || !v.name.trim()) return null
  return {
    id: v.id,
    name: v.name,
    createdAt: isString(v.createdAt) ? v.createdAt : new Date().toISOString(),
  }
}

/** Checks one item, keeping only the fields the app knows about. */
function readItem(v: unknown): Item | null {
  if (!isRecord(v)) return null
  const { id, title, tab, teacher, traditionId, favourite } = v
  if (!isString(id) || !id || !isString(title)) return null
  if (!TABS.includes(tab as Tab)) return null
  if (traditionId !== null && !isString(traditionId)) return null

  const now = new Date().toISOString()
  const base = {
    id,
    title,
    tab: tab as Tab,
    teacher: isString(teacher) && teacher.trim() ? teacher : 'Unknown',
    traditionId: traditionId as string | null,
    favourite: favourite === true,
    createdAt: isString(v.createdAt) ? v.createdAt : now,
    updatedAt: isString(v.updatedAt) ? v.updatedAt : now,
  }

  if (v.kind === 'link') {
    if (!isString(v.url)) return null
    return {
      ...base,
      kind: 'link',
      url: v.url,
      // Recalculated from the URL after import, so any value is fine here.
      embed: 'none',
      notes: isString(v.notes) ? v.notes : '',
    }
  }
  if (v.kind === 'text') {
    return { ...base, kind: 'text', body: isString(v.body) ? v.body : '' }
  }
  return null
}

/**
 * Reads a backup file's text. Returns the library, or a plain-English reason
 * it can't be used. Nothing is changed here; the caller decides.
 */
export function parseBackup(text: string): ParseResult {
  if (text.length > MAX_FILE_BYTES) {
    return { ok: false, message: 'That file is too large to be a Dharma Diary backup.' }
  }

  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return {
      ok: false,
      message: 'That file isn’t a Dharma Diary backup. It couldn’t be read as one.',
    }
  }

  if (!isRecord(data) || !Array.isArray(data.items) || !Array.isArray(data.traditions)) {
    return { ok: false, message: 'That file isn’t a Dharma Diary backup.' }
  }
  if (data.schemaVersion !== 1) {
    return {
      ok: false,
      message:
        'This backup was made by a different version of Dharma Diary and can’t be read by this one.',
    }
  }

  const items: Item[] = []
  const seenIds = new Set<string>()
  let skipped = 0
  for (const raw of data.items) {
    const item = readItem(raw)
    if (item && !seenIds.has(item.id)) {
      items.push(item)
      seenIds.add(item.id)
    } else {
      skipped++
    }
  }
  const traditions = data.traditions
    .map(readTradition)
    .filter((t): t is Tradition => t !== null)

  if (skipped > 0 && items.length === 0) {
    return { ok: false, message: 'None of the items in that backup could be read.' }
  }
  if (skipped > 0) {
    return {
      ok: false,
      message: `${skipped} of the items in that backup couldn’t be read, so nothing was imported. The file may be damaged.`,
    }
  }

  return { ok: true, library: { schemaVersion: 1, items, traditions } }
}
