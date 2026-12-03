// The storage module: the ONLY place in the app that touches localStorage.
// Everything else calls loadLibrary() and saveLibrary(), so a sync backend
// can replace this file later without changing the rest of the app.

import type { LibraryData, TimerSettings, Tradition } from './types'

const STORAGE_KEY = 'dharma-diary'
// If saved data can't be read, a copy of it is kept here instead of being lost.
const BACKUP_KEY = 'dharma-diary-unreadable-backup'

const CURRENT_SCHEMA_VERSION = 1

const STARTER_TRADITIONS = [
  'Theravāda',
  'Zen',
  'Tibetan / Vajrayāna',
  'Pure Land',
  'Secular / Mindfulness',
  'Mixed',
]

function createEmptyLibrary(): LibraryData {
  const now = new Date().toISOString()
  const traditions: Tradition[] = STARTER_TRADITIONS.map((name) => ({
    id: crypto.randomUUID(),
    name,
    createdAt: now,
  }))
  return { schemaVersion: CURRENT_SCHEMA_VERSION, items: [], traditions }
}

function isLibraryData(value: unknown): value is LibraryData {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    v.schemaVersion === CURRENT_SCHEMA_VERSION &&
    Array.isArray(v.items) &&
    Array.isArray(v.traditions)
  )
}

/**
 * Upgrades data saved by an older version of the app to the current shape.
 * Only schema version 1 exists so far; future versions add steps here.
 */
function migrate(value: unknown): LibraryData | null {
  return isLibraryData(value) ? value : null
}

/**
 * Whether this browser lets the app save anything. Some privacy settings
 * block site storage entirely; reading it then throws an error.
 */
export function storageAvailable(): boolean {
  try {
    const testKey = `${STORAGE_KEY}-test`
    localStorage.setItem(testKey, '1')
    localStorage.removeItem(testKey)
    return true
  } catch {
    return false
  }
}

/**
 * Loads the library from this browser. On first use, creates an empty
 * library with the starter traditions and saves it straight away, so the
 * tradition IDs stay the same from then on.
 */
export function loadLibrary(): LibraryData {
  // With storage blocked, run with an empty library that isn't saved.
  if (!storageAvailable()) return createEmptyLibrary()

  const raw = localStorage.getItem(STORAGE_KEY)

  if (raw === null) {
    const fresh = createEmptyLibrary()
    saveLibrary(fresh)
    return fresh
  }

  let parsed: unknown = null
  try {
    parsed = JSON.parse(raw)
  } catch {
    // Fall through to the unreadable-data handling below.
  }

  const library = migrate(parsed)
  if (library) return library

  // The saved data is damaged or from an unknown version. Keep a copy rather
  // than overwrite it, then start fresh.
  console.error('Dharma Diary: saved data could not be read; a copy was kept.')
  localStorage.setItem(BACKUP_KEY, raw)
  const fresh = createEmptyLibrary()
  saveLibrary(fresh)
  return fresh
}

/**
 * Saves the whole library to this browser. Throws if the browser refuses,
 * for example when storage is full or disabled.
 */
export function saveLibrary(library: LibraryData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(library))
}

// The timer's settings live under their own key, outside the library, so
// they don't change the library's schema or appear in backups.
const TIMER_KEY = 'dharma-diary-timer'

export const DEFAULT_TIMER_SETTINGS: TimerSettings = {
  durationMin: 20,
  intervalMin: null,
}

const isWholeMinutes = (n: unknown, max: number): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= max

/** Loads the timer's last-used settings, or the defaults. */
export function loadTimerSettings(): TimerSettings {
  try {
    const raw = localStorage.getItem(TIMER_KEY)
    if (raw === null) return DEFAULT_TIMER_SETTINGS
    const v = JSON.parse(raw) as Record<string, unknown>
    return {
      durationMin: isWholeMinutes(v.durationMin, 180)
        ? v.durationMin
        : DEFAULT_TIMER_SETTINGS.durationMin,
      intervalMin: isWholeMinutes(v.intervalMin, 180) ? v.intervalMin : null,
    }
  } catch {
    return DEFAULT_TIMER_SETTINGS
  }
}

/** Remembers the timer's settings. Failing to save them is harmless. */
export function saveTimerSettings(settings: TimerSettings): void {
  try {
    localStorage.setItem(TIMER_KEY, JSON.stringify(settings))
  } catch {
    // Not remembered this time; the timer still works.
  }
}
