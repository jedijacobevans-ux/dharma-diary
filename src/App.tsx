import { useState } from 'react'
import AddItemDialog from './components/AddItemDialog'
import EmptyState from './components/EmptyState'
import GroupByToggle from './components/GroupByToggle'
import GroupList from './components/GroupList'
import Header from './components/Header'
import Tabs, { type ViewTab } from './components/Tabs'
import { groupItems, groupOf, type GroupBy } from './grouping'
import { loadLibrary, saveLibrary } from './storage'
import type { Item, LibraryData } from './types'

const TAB_LABELS: Record<ViewTab, string> = {
  practice: 'Practice',
  theory: 'Theory',
}

export default function App() {
  const [library, setLibrary] = useState<LibraryData>(loadLibrary)
  const [tab, setTab] = useState<ViewTab>('practice')
  const [adding, setAdding] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [groupBy, setGroupBy] = useState<GroupBy>('teacher')
  // Keys of the groups currently expanded. Everything starts collapsed.
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())

  function toggleGroup(key: string) {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function traditionName(id: string | null): string {
    if (id === null) return 'Unspecified'
    return library.traditions.find((t) => t.id === id)?.name ?? 'Unspecified'
  }

  function handleAdd(item: Item) {
    const next: LibraryData = { ...library, items: [...library.items, item] }
    try {
      saveLibrary(next)
    } catch {
      setSaveError(true)
      return
    }
    setSaveError(false)
    setLibrary(next)
    setAdding(false)
    // Make the new item visible: switch tab if needed, and open its group
    // (under both groupings, so it's still open after using the toggle).
    if (item.tab !== 'both' && item.tab !== tab) setTab(item.tab)
    setExpanded((current) =>
      new Set(current)
        .add(groupOf(item, 'teacher', next.traditions).key)
        .add(groupOf(item, 'tradition', next.traditions).key),
    )
  }

  // Items marked "both" appear in both tabs.
  const items = library.items.filter(
    (item) => item.tab === tab || item.tab === 'both',
  )
  const groups = groupItems(items, groupBy, library.traditions)

  return (
    <div className="mx-auto max-w-3xl px-8 py-14">
      <Header onAdd={() => setAdding(true)} />

      {saveError && (
        <p
          role="alert"
          className="mt-8 rounded-2xl border border-accent/40 bg-surface px-5 py-4 text-sm text-accent-strong"
        >
          The browser wouldn’t save that item. Its storage may be full or
          turned off for this site.
        </p>
      )}

      <nav className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <Tabs active={tab} onChange={setTab} />
        <GroupByToggle value={groupBy} onChange={setGroupBy} />
      </nav>

      <main className="mt-8">
        {items.length === 0 ? (
          <EmptyState tabLabel={TAB_LABELS[tab]} />
        ) : (
          <GroupList
            groups={groups}
            groupBy={groupBy}
            expanded={expanded}
            onToggle={toggleGroup}
            traditionName={traditionName}
          />
        )}
      </main>

      {adding && (
        <AddItemDialog
          traditions={library.traditions}
          defaultTab={tab}
          onSave={handleAdd}
          onClose={() => setAdding(false)}
        />
      )}
    </div>
  )
}
