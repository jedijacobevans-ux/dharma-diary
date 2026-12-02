import { useState } from 'react'
import EmptyState from './components/EmptyState'
import Header from './components/Header'
import ItemCard from './components/ItemCard'
import Tabs, { type ViewTab } from './components/Tabs'
import { sampleItems, sampleTraditions } from './sampleData'

const TAB_LABELS: Record<ViewTab, string> = {
  practice: 'Practice',
  theory: 'Theory',
}

function traditionName(id: string | null): string {
  if (id === null) return 'Unspecified'
  return sampleTraditions.find((t) => t.id === id)?.name ?? 'Unspecified'
}

export default function App() {
  const [tab, setTab] = useState<ViewTab>('practice')

  // Items marked "both" appear in both tabs.
  const items = sampleItems.filter(
    (item) => item.tab === tab || item.tab === 'both',
  )

  return (
    <div className="mx-auto max-w-3xl px-8 py-14">
      <Header />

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
    </div>
  )
}
