import type { GroupBy } from '../grouping'

const OPTIONS: { id: GroupBy; label: string }[] = [
  { id: 'teacher', label: 'Teacher' },
  { id: 'tradition', label: 'Tradition' },
]

interface GroupByToggleProps {
  value: GroupBy
  onChange: (value: GroupBy) => void
}

export default function GroupByToggle({ value, onChange }: GroupByToggleProps) {
  return (
    <div
      role="group"
      aria-label="Group by"
      className="flex items-center gap-1 text-sm"
    >
      <span className="mr-2 text-ink-faint">Group by</span>
      {OPTIONS.map((option) => {
        const selected = option.id === value
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className={`rounded-full px-3 py-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent ${
              selected
                ? 'bg-raised text-ink'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
