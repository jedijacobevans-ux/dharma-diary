export type Scope = 'all' | 'practice' | 'theory'

const OPTIONS: { id: Scope; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'practice', label: 'Practice' },
  { id: 'theory', label: 'Theory' },
]

interface SearchScopeProps {
  value: Scope
  onChange: (value: Scope) => void
}

/** Narrows search results to Practice or Theory, or shows both. */
export default function SearchScope({ value, onChange }: SearchScopeProps) {
  return (
    <div
      role="group"
      aria-label="Search in"
      className="flex items-center gap-1 text-sm"
    >
      <span className="mr-2 text-ink-faint">Search in</span>
      {OPTIONS.map((option) => {
        const selected = option.id === value
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className={`rounded-full px-3 py-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent ${
              selected ? 'bg-raised text-ink' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
