import type { Item, Tab } from '../types'
import ItemCard from './ItemCard'

const CATEGORY: Record<Tab, string> = {
  practice: 'Practice',
  theory: 'Theory',
  both: 'Practice and Theory',
}

interface SearchResultsProps {
  items: Item[]
  traditionName: (id: string | null) => string
  onOpenItem: (item: Item) => void
  onToggleFavourite: (item: Item) => void
}

/** Search matches as one flat list. */
export default function SearchResults({
  items,
  traditionName,
  onOpenItem,
  onToggleFavourite,
}: SearchResultsProps) {
  return (
    <section aria-label="Search results">
      <ul className="space-y-2 rounded-2xl border border-line bg-surface p-3 shadow-soft">
        {items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            subtitle={[
              item.teacher,
              traditionName(item.traditionId),
              CATEGORY[item.tab],
            ].join('  ·  ')}
            onOpen={() => onOpenItem(item)}
            onToggleFavourite={() => onToggleFavourite(item)}
          />
        ))}
      </ul>
    </section>
  )
}
