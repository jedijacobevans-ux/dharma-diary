export default function Header() {
  return (
    <header className="flex items-center justify-between gap-4">
      <div>
        <h1 className="font-serif text-3xl tracking-tight text-ink">
          Dharma Diary
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Meditations, teachings and notes
        </p>
      </div>

      {/* Not working yet: the Add form arrives in Step 2. */}
      <button
        type="button"
        title="Adding items arrives in the next step"
        className="flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-canvas shadow-soft transition-colors duration-200 hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span aria-hidden="true" className="text-base leading-none">
          +
        </span>
        Add
      </button>
    </header>
  )
}
