import {
  useEffect,
  useRef,
  useState,
  type SubmitEvent,
  type ReactNode,
} from 'react'
import type { LinkItem, Tab, Tradition } from '../types'

interface AddItemDialogProps {
  traditions: Tradition[]
  defaultTab: Tab
  onSave: (item: LinkItem) => void
  onClose: () => void
}

const TAB_OPTIONS: { id: Tab; label: string }[] = [
  { id: 'practice', label: 'Practice' },
  { id: 'theory', label: 'Theory' },
  { id: 'both', label: 'Both' },
]

/** Accepts "youtube.com/…" as well as "https://youtube.com/…". */
function normaliseUrl(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null
  const withScheme = /^[a-z][a-z\d+.-]*:/i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`
  try {
    const url = new URL(withScheme)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (!url.hostname.includes('.') && url.hostname !== 'localhost') return null
    return url.href
  } catch {
    return null
  }
}

export default function AddItemDialog({
  traditions,
  defaultTab,
  onSave,
  onClose,
}: AddItemDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [tab, setTab] = useState<Tab>(defaultTab)
  const [teacher, setTeacher] = useState('')
  const [traditionId, setTraditionId] = useState('') // '' = Unspecified
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  // Open as a modal as soon as it appears. The browser then handles the dark
  // backdrop, keeping keyboard focus inside, and closing with Esc.
  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const cleanUrl = normaliseUrl(url)
    if (!cleanUrl) {
      setError('That link doesn’t look right. Paste the full web address.')
      return
    }
    if (!title.trim()) {
      setError('Please give it a title.')
      return
    }

    const now = new Date().toISOString()
    onSave({
      id: crypto.randomUUID(),
      kind: 'link',
      url: cleanUrl,
      embed: 'none', // Step 5 detects YouTube, SoundCloud and audio links.
      title: title.trim(),
      tab,
      teacher: teacher.trim() || 'Unknown',
      traditionId: traditionId || null,
      favourite: false,
      notes: notes.trim(),
      createdAt: now,
      updatedAt: now,
    })
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="add-item-heading"
      className="m-auto w-full max-w-lg rounded-3xl border border-line bg-surface p-0 text-ink shadow-soft backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5 p-8">
        <h2 id="add-item-heading" className="font-serif text-2xl">
          Add a link
        </h2>

        <Field label="Link" htmlFor="add-url">
          <input
            id="add-url"
            type="text"
            inputMode="url"
            autoComplete="off"
            placeholder="https://…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className={inputClass}
            autoFocus
          />
        </Field>

        <Field label="Title" htmlFor="add-title">
          <input
            id="add-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
        </Field>

        <fieldset>
          <legend className={labelClass}>Tab</legend>
          <div className="mt-2 inline-flex rounded-full border border-line bg-canvas p-1">
            {TAB_OPTIONS.map((option) => (
              <label
                key={option.id}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-sm transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-accent ${
                  tab === option.id
                    ? 'bg-raised text-ink'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <input
                  type="radio"
                  name="tab"
                  value={option.id}
                  checked={tab === option.id}
                  onChange={() => setTab(option.id)}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Teacher" htmlFor="add-teacher">
            <input
              id="add-teacher"
              type="text"
              placeholder="Unknown"
              value={teacher}
              onChange={(e) => setTeacher(e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Tradition" htmlFor="add-tradition">
            <select
              id="add-tradition"
              value={traditionId}
              onChange={(e) => setTraditionId(e.target.value)}
              className={inputClass}
            >
              <option value="">Unspecified</option>
              {traditions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Notes" htmlFor="add-notes">
          <textarea
            id="add-notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`${inputClass} resize-y leading-relaxed`}
          />
        </Field>

        {error && (
          <p role="alert" className="text-sm text-accent-strong">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-full px-5 py-2.5 text-sm text-ink-muted transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-canvas transition-colors duration-200 hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Save
          </button>
        </div>
      </form>
    </dialog>
  )
}

const labelClass = 'text-sm text-ink-muted'

const inputClass =
  'mt-2 block w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-ink placeholder:text-ink-faint outline-none transition-colors duration-200 focus:border-accent/70'

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  )
}
