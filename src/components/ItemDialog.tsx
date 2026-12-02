import { useEffect, useRef, useState } from 'react'
import { detectEmbed, displayDomain, safeHref } from '../links'
import type { Item, Tab } from '../types'
import { FavouriteButton } from './ItemCard'
import MediaPlayer from './MediaPlayer'

interface ItemDialogProps {
  item: Item
  traditionName: string
  onEdit: () => void
  onToggleFavourite: () => void
  onDelete: () => void
  onClose: () => void
}

const TAB_LABELS: Record<Tab, string> = {
  practice: 'Practice',
  theory: 'Theory',
  both: 'Practice and Theory',
}

/** Shows one item's details, with Edit and Delete. */
export default function ItemDialog({
  item,
  traditionName,
  onEdit,
  onToggleFavourite,
  onDelete,
  onClose,
}: ItemDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  const href = item.kind === 'link' ? safeHref(item.url) : null
  const embed = item.kind === 'link' ? detectEmbed(item.url) : null
  const longText = item.kind === 'link' ? item.notes : item.body

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="item-heading"
      className={`m-auto w-full rounded-3xl ${
        item.kind === 'text' || (embed && embed.kind !== 'none')
          ? 'max-w-2xl'
          : 'max-w-xl'
      } border border-line bg-surface p-0 text-ink shadow-soft backdrop:bg-black/60 backdrop:backdrop-blur-sm`}
    >
      <div className="space-y-6 p-8">
        <div className="flex items-start gap-3">
          <h2 id="item-heading" className="flex-1 font-serif text-2xl leading-snug">
            {item.title}
          </h2>
          <FavouriteButton
            favourite={item.favourite}
            title={item.title}
            onToggle={onToggleFavourite}
            className="mt-0.5"
          />
        </div>

        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-ink-faint">Teacher</dt>
          <dd className="text-ink-muted">{item.teacher}</dd>
          <dt className="text-ink-faint">Tradition</dt>
          <dd className="text-ink-muted">{traditionName}</dd>
          <dt className="text-ink-faint">Category</dt>
          <dd className="text-ink-muted">{TAB_LABELS[item.tab]}</dd>
        </dl>

        {embed && embed.kind !== 'none' && (
          <MediaPlayer embed={embed} title={item.title} />
        )}

        {item.kind === 'link' && (
          <div className="flex items-center gap-4 rounded-2xl border border-line bg-canvas px-5 py-4">
            <span className="min-w-0 flex-1 truncate text-sm text-ink-muted">
              {displayDomain(item.url)}
            </span>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-full border border-accent/50 px-4 py-1.5 text-sm text-accent transition-colors duration-200 hover:bg-accent hover:text-canvas focus-visible:outline-2 focus-visible:outline-accent"
              >
                Open link <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <span className="text-sm text-ink-faint">Link can’t be opened</span>
            )}
          </div>
        )}

        <section aria-label={item.kind === 'link' ? 'Notes' : 'Text'}>
          {item.kind === 'link' && (
            <h3 className="mb-2 text-sm text-ink-faint">Notes</h3>
          )}
          {longText ? (
            <p className="max-h-[55vh] overflow-y-auto leading-relaxed whitespace-pre-wrap text-ink">
              {longText}
            </p>
          ) : (
            <p className="text-sm text-ink-faint italic">
              {item.kind === 'link' ? 'No notes yet.' : 'No text yet.'}
            </p>
          )}
        </section>

        <div className="flex items-center gap-3 border-t border-line pt-5">
          {confirmingDelete ? (
            <>
              <p className="flex-1 text-sm text-ink" role="alert">
                Delete this item? This can’t be undone.
              </p>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className={quietButton}
                autoFocus
              >
                Keep it
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="rounded-full bg-red-400/90 px-5 py-2 text-sm font-medium text-canvas transition-colors duration-200 hover:bg-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
              >
                Delete
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className={`${quietButton} hover:text-red-300`}
              >
                Delete
              </button>
              <span className="flex-1" />
              <button type="button" onClick={onEdit} className={quietButton}>
                Edit
              </button>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                autoFocus
                className="rounded-full bg-accent px-6 py-2 text-sm font-medium text-canvas transition-colors duration-200 hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Close
              </button>
            </>
          )}
        </div>
      </div>
    </dialog>
  )
}

const quietButton =
  'rounded-full px-4 py-2 text-sm text-ink-muted transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent'
