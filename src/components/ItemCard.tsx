import type { Item } from '../types'

interface ItemCardProps {
  item: Item
  traditionName: string
}

export default function ItemCard({ item, traditionName }: ItemCardProps) {
  return (
    <li className="flex items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-4 shadow-soft transition-colors duration-200 hover:bg-raised">
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-canvas text-ink-muted"
      >
        {item.kind === 'link' ? <LinkIcon /> : <PenIcon />}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-ink">{item.title}</p>
        <p className="mt-0.5 truncate text-sm text-ink-muted">
          {item.teacher}
          <span className="mx-2 text-ink-faint">·</span>
          {traditionName}
        </p>
      </div>

      {item.favourite && (
        <span className="text-accent" title="Favourite">
          <StarIcon />
          <span className="sr-only">Favourite</span>
        </span>
      )}
    </li>
  )
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" />
      <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" />
    </svg>
  )
}

function PenIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  )
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
    </svg>
  )
}
