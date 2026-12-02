import { useId } from 'react'
import type { Group, GroupBy } from '../grouping'
import type { Item } from '../types'
import ItemCard from './ItemCard'

interface GroupListProps {
  groups: Group[]
  groupBy: GroupBy
  expanded: Set<string>
  onToggle: (key: string) => void
  traditionName: (id: string | null) => string
  onOpenItem: (item: Item) => void
  onToggleFavourite: (item: Item) => void
}

export default function GroupList({
  groups,
  groupBy,
  expanded,
  onToggle,
  traditionName,
  onOpenItem,
  onToggleFavourite,
}: GroupListProps) {
  const baseId = useId()

  // Inside a teacher group, each item shows its tradition, and vice versa.
  const subtitle = (item: Item) =>
    groupBy === 'teacher' ? traditionName(item.traditionId) : item.teacher

  return (
    <ul className="space-y-3">
      {groups.map((group, index) => {
        const open = expanded.has(group.key)
        const panelId = `${baseId}-panel-${index}`
        return (
          <li
            key={group.key}
            className="rounded-2xl border border-line bg-surface shadow-soft"
          >
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => onToggle(group.key)}
              className="flex w-full items-center gap-4 rounded-2xl px-5 py-4 text-left transition-colors duration-200 hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span className="flex-1 truncate text-ink">{group.name}</span>
              <span className="text-sm tabular-nums text-ink-faint">
                {group.items.length}
                <span className="sr-only">
                  {group.items.length === 1 ? ' item' : ' items'}
                </span>
              </span>
              <Chevron open={open} />
            </button>

            {/* Animates open and closed by growing the row from 0 to full height. */}
            <div
              id={panelId}
              inert={!open}
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
              }`}
            >
              <div className="overflow-hidden">
                <ul className="space-y-2 px-3 pb-3">
                  {group.items.map((item) => (
                    <ItemCard
                      key={item.id}
                      item={item}
                      subtitle={subtitle(item)}
                      onOpen={() => onOpenItem(item)}
                      onToggleFavourite={() => onToggleFavourite(item)}
                    />
                  ))}
                </ul>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`size-4 text-ink-muted transition-transform duration-300 ${
        open ? 'rotate-180' : ''
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
