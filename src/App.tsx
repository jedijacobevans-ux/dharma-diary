import { useState } from 'react'
import AddItemDialog from './components/AddItemDialog'
import EmptyState from './components/EmptyState'
import Header from './components/Header'
import ItemCard from './components/ItemCard'
import Tabs, { type ViewTab } from './components/Tabs'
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
    // If the new item belongs only to the other tab, switch so it's visible.
    if (item.tab !== 'both' && item.tab !== tab) setTab(item.tab)
  }

  // Items marked "both" appear in both tabs.
  const items = library.items.filter(
    (item) => item.tab === tab || item.tab === 'both',
  )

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

      <nav className="mt-12">
        <Tabs active={tab} onChange={setTab} />
      </nav>

      <main className="mt-8">
        {items.length === 0 ? (
          <EmptyState tabLabel={TAB_LABELS[tab]} />
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                traditionName={traditionName(item.traditionId)}
              />
            ))}
          </ul>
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
