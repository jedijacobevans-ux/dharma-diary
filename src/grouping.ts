// Sorts items into the groups shown in each tab (SPEC.md section 2.1).

import type { Item, Tradition } from './types'

export type GroupBy = 'teacher' | 'tradition'

export interface Group {
  key: string // stable ID, used to remember which groups are expanded
  name: string // what the user sees
  items: Item[]
}

const UNSPECIFIED = 'Unspecified'

/** "  Tara   BRACH " and "tara brach" count as the same teacher. */
export function normaliseTeacher(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase()
}

export const compareText = (a: string, b: string) =>
  a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true })

/** Tidies spacing: "  Tara   Brach " → "Tara Brach". */
const tidy = (name: string) => name.trim().replace(/\s+/g, ' ')

/**
 * Every teacher used in these items, once each (first spelling wins),
 * alphabetically. Me and Unknown are left out: they are always offered.
 */
export function teacherNames(items: Item[]): string[] {
  const byKey = new Map<string, string>()
  for (const item of items) {
    const key = normaliseTeacher(item.teacher)
    if (key && key !== 'me' && key !== 'unknown' && !byKey.has(key)) {
      byKey.set(key, tidy(item.teacher))
    }
  }
  return [...byKey.values()].sort(compareText)
}

/**
 * The name to save for a typed teacher. If it matches a known teacher
 * ignoring case and spacing, the known spelling is used, so "tara brach"
 * joins "Tara Brach" rather than starting a new teacher.
 */
export function canonicalTeacher(input: string, known: string[]): string {
  const key = normaliseTeacher(input)
  if (!key || key === 'unknown') return 'Unknown'
  if (key === 'me') return 'Me'
  return known.find((name) => normaliseTeacher(name) === key) ?? tidy(input)
}

const byTitle = (a: Item, b: Item) => compareText(a.title, b.title)

/**
 * Rank used for sorting groups: ordinary names first (alphabetically),
 * then Me, then Unknown / Unspecified.
 */
function rank(key: string): number {
  if (key === 'teacher:me') return 1
  if (key === 'teacher:unknown' || key === 'tradition:none') return 2
  return 0
}

/** Which group an item belongs to, as a stable key plus a display name. */
export function groupOf(
  item: Item,
  groupBy: GroupBy,
  traditions: Tradition[],
): { key: string; name: string } {
  if (groupBy === 'teacher') {
    const normalised = normaliseTeacher(item.teacher) || 'unknown'
    const key = `teacher:${normalised}`
    if (normalised === 'me') return { key, name: 'Me' }
    if (normalised === 'unknown') return { key, name: 'Unknown' }
    // The first spelling seen becomes the group's display name.
    return { key, name: item.teacher.trim().replace(/\s+/g, ' ') }
  }
  const tradition = traditions.find((t) => t.id === item.traditionId)
  return tradition
    ? { key: `tradition:${tradition.id}`, name: tradition.name }
    : { key: 'tradition:none', name: UNSPECIFIED }
}

export function groupItems(
  items: Item[],
  groupBy: GroupBy,
  traditions: Tradition[],
): Group[] {
  const groups = new Map<string, Group>()

  for (const item of items) {
    const { key, name } = groupOf(item, groupBy, traditions)
    const group = groups.get(key)
    if (group) group.items.push(item)
    else groups.set(key, { key, name, items: [item] })
  }

  const sorted = [...groups.values()].sort(
    (a, b) => rank(a.key) - rank(b.key) || compareText(a.name, b.name),
  )
  for (const group of sorted) group.items.sort(byTitle)
  return sorted
}
