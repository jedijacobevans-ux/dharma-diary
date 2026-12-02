import { useEffect, useRef } from 'react'

export type ImportState =
  | { kind: 'confirm'; fileName: string; currentCount: number; incomingCount: number }
  | { kind: 'error'; message: string }

interface ImportDialogProps {
  state: ImportState
  onConfirm: () => void
  onExportFirst: () => void
  onClose: () => void
}

const plural = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`

/** Asks before an import replaces the library, or explains why it can't. */
export default function ImportDialog({
  state,
  onConfirm,
  onExportFirst,
  onClose,
}: ImportDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="import-heading"
      className="m-auto w-full max-w-md rounded-3xl border border-line bg-surface p-0 text-ink shadow-soft backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="space-y-4 p-8">
        {state.kind === 'error' ? (
          <>
            <h2 id="import-heading" className="font-serif text-2xl">
              Couldn’t import
            </h2>
            <p className="leading-relaxed text-ink-muted">{state.message}</p>
            <p className="text-sm text-ink-faint">Your library hasn’t changed.</p>
            <div className="flex justify-end pt-2">
              <button type="button" onClick={close} className={primaryButton} autoFocus>
                OK
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 id="import-heading" className="font-serif text-2xl">
              Replace your library?
            </h2>
            <p className="leading-relaxed text-ink-muted">
              Importing <span className="text-ink">{state.fileName}</span> will
              replace the {plural(state.currentCount)} in this browser with
              the {plural(state.incomingCount)} in the backup.
            </p>
            <p className="text-sm leading-relaxed text-ink-faint">
              This can’t be undone. To keep a copy of what’s here now, export
              it first.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button type="button" onClick={onExportFirst} className={quietButton}>
                Export current first
              </button>
              <span className="flex-1" />
              <button type="button" onClick={close} className={quietButton} autoFocus>
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="rounded-full bg-red-400/90 px-5 py-2 text-sm font-medium text-canvas transition-colors duration-200 hover:bg-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
              >
                Replace library
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}

const quietButton =
  'rounded-full px-4 py-2 text-sm text-ink-muted transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent'

const primaryButton =
  'rounded-full bg-accent px-6 py-2 text-sm font-medium text-canvas transition-colors duration-200 hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
