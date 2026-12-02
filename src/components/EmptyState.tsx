interface EmptyStateProps {
  tabLabel: string
}

export default function EmptyState({ tabLabel }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-8 py-16 text-center">
      <div
        aria-hidden="true"
        className="mx-auto mb-5 size-10 rounded-full border-2 border-accent/40"
      />
      <p className="font-serif text-xl text-ink">Nothing in {tabLabel} yet</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">
        Use <span className="text-ink">Add</span> to save a meditation, a talk,
        or a few words of your own.
      </p>
    </div>
  )
}
