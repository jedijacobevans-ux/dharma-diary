// Search across the whole library (SPEC.md section 2.6).

import { compareText } from './grouping'
import type { Item, Tradition } from './types'

/** Lower-case and strip accents, so "Theravāda" matches "theravada". */
function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

/**
 * Items matching the query, alphabetically by title. Looks in titles,
 * teachers, traditions, notes and text-entry bodies, ignoring case and
 * accents. With several words, an item must contain every word somewhere.
 */
export function searchItems(
  items: Item[],
  query: string,
  traditions: Tradition[],
): Item[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return []

  const traditionNames = new Map(traditions.map((t) => [t.id, t.name]))

  return items
    .filter((item) => {
      const haystack = fold(
        [
          item.title,
          item.teacher,
          (item.traditionId && traditionNames.get(item.traditionId)) ||
            'Unspecified',
          item.kind === 'link' ? item.notes : item.body,
        ].join('\n'),
      )
      return words.every((word) => haystack.includes(word))
    })
    .sort((a, b) => compareText(a.title, b.title))
}
