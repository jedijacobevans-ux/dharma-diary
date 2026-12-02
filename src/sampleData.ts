// TEMPORARY: hard-coded sample items so Step 1 has something to show.
// Step 2 deletes this file and replaces it with real saved data.
//
// All samples are in Practice, so the Theory tab shows the empty state.
// The URLs are placeholders, not real recordings.

import type { Item, Tradition } from './types'

const now = '2026-12-02T00:00:00.000Z'

export const sampleTraditions: Tradition[] = [
  { id: 'theravada', name: 'Theravāda', createdAt: now },
  { id: 'zen', name: 'Zen', createdAt: now },
  { id: 'secular', name: 'Secular / Mindfulness', createdAt: now },
]

export const sampleItems: Item[] = [
  {
    id: 's1',
    kind: 'link',
    title: 'Breathing with the body',
    tab: 'practice',
    teacher: 'Sample Teacher A',
    traditionId: 'theravada',
    favourite: true,
    url: 'https://example.com/breathing',
    embed: 'none',
    notes: 'Twenty minutes. Good for the morning.',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 's2',
    kind: 'link',
    title: 'Loving-kindness for difficult days',
    tab: 'practice',
    teacher: 'Sample Teacher B',
    traditionId: 'secular',
    favourite: false,
    url: 'https://example.com/metta',
    embed: 'none',
    notes: '',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 's3',
    kind: 'link',
    title: 'Just sitting',
    tab: 'practice',
    teacher: 'Unknown',
    traditionId: 'zen',
    favourite: false,
    url: 'https://example.com/shikantaza',
    embed: 'none',
    notes: '',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 's4',
    kind: 'text',
    title: 'What I noticed this week',
    tab: 'practice',
    teacher: 'Me',
    traditionId: null,
    favourite: false,
    body: 'Restlessness eases when I stop fighting it.',
    createdAt: now,
    updatedAt: now,
  },
]
