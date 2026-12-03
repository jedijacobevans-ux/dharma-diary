export type ViewTab = 'practice' | 'theory'

/** What the tabs can show: one of the library's tabs, or the timer. */
export type Section = ViewTab | 'timer'

const TABS: { id: Section; label: string }[] = [
  { id: 'practice', label: 'Practice' },
  { id: 'theory', label: 'Theory' },
  { id: 'timer', label: 'Timer' },
]

interface TabsProps {
  active: Section
  onChange: (section: Section) => void
  /** Time left in a sit under way, shown on the Timer tab. */
  timerClock: string | null
}

export default function Tabs({ active, onChange, timerClock }: TabsProps) {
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
            {tab.id === 'timer' && timerClock && (
              <span className="ml-1.5 tabular-nums text-accent">
                · {timerClock}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
