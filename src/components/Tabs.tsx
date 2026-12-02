export type ViewTab = 'practice' | 'theory'

const TABS: { id: ViewTab; label: string }[] = [
  { id: 'practice', label: 'Practice' },
  { id: 'theory', label: 'Theory' },
]

interface TabsProps {
  active: ViewTab
  onChange: (tab: ViewTab) => void
}

export default function Tabs({ active, onChange }: TabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Library sections"
      className="inline-flex rounded-full border border-line bg-surface p-1"
    >
      {TABS.map((tab) => {
        const selected = tab.id === active
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={`rounded-full px-6 py-2 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent ${
              selected
                ? 'bg-raised text-ink shadow-soft'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
