import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  children: ReactNode
}

/** A calm message for when there's nothing to show. */
export default function EmptyState({ title, children }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-8 py-16 text-center">
      <div
        aria-hidden="true"
        className="mx-auto mb-5 size-10 rounded-full border-2 border-accent/40"
      />
      <p className="font-serif text-xl text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">
        {children}
      </p>
    </div>
  )
}
