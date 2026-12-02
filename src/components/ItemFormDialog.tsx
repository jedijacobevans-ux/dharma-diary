import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type SubmitEvent,
} from 'react'
import { canonicalTeacher } from '../grouping'
import { normaliseUrl, withEmbedFields } from '../links'
import type { Item, Tab, Tradition } from '../types'
import { LinkIcon, PenIcon } from './ItemCard'
import TeacherInput from './TeacherInput'
import TraditionPicker from './TraditionPicker'

type Kind = Item['kind']

interface ItemFormDialogProps {
  traditions: Tradition[]
  /** Teachers already used by other items, for suggestions and matching. */
  teachers: string[]
  defaultTab: Tab
  /** The item being edited. Leave out when adding a new one. */
  initial?: Item
  /** Saves the item, plus a tradition if one was added for it. */
  onSave: (item: Item, newTraditions: Tradition[]) => void
  onClose: () => void
}

const TAB_OPTIONS: { id: Tab; label: string }[] = [
  { id: 'practice', label: 'Practice' },
  { id: 'theory', label: 'Theory' },
  { id: 'both', label: 'Both' },
]

/** The teacher a new item starts with: text entries are usually your own. */
const DEFAULT_TEACHER: Record<Kind, string> = { link: '', text: 'Me' }

/**
 * The form for adding or editing an item. When adding, it first asks whether
 * it's a link or a text entry.
 */
export default function ItemFormDialog({
  traditions,
  teachers,
  defaultTab,
  initial,
  onSave,
  onClose,
}: ItemFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const editing = initial !== undefined

  // null = still choosing between link and text entry
  const [kind, setKind] = useState<Kind | null>(initial?.kind ?? null)
  const [url, setUrl] = useState(initial?.kind === 'link' ? initial.url : '')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [tab, setTab] = useState<Tab>(initial?.tab ?? defaultTab)
  const [teacher, setTeacher] = useState(initial?.teacher ?? '')
  // '' = Unspecified
  const [traditionId, setTraditionId] = useState(initial?.traditionId ?? '')
  const [notes, setNotes] = useState(
    initial?.kind === 'link' ? initial.notes : '',
  )
  const [body, setBody] = useState(initial?.kind === 'text' ? initial.body : '')
  const [error, setError] = useState<string | null>(null)
  // Traditions added in this form. They're only saved along with the item.
  const [createdTraditions, setCreatedTraditions] = useState<Tradition[]>([])
  const allTraditions = [...traditions, ...createdTraditions]

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  function createTradition(name: string): string {
    const tradition: Tradition = {
      id: crypto.randomUUID(),
      name,
      createdAt: new Date().toISOString(),
    }
    setCreatedTraditions((current) => [...current, tradition])
    return tradition.id
  }

  function choose(next: Kind) {
    // Swap in the new kind's default teacher, unless one was typed already.
    if (teacher === '' || teacher === DEFAULT_TEACHER.link || teacher === DEFAULT_TEACHER.text) {
      setTeacher(DEFAULT_TEACHER[next])
    }
    setError(null)
    setKind(next)
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (kind === null) return

    let cleanUrl: string | null = null
    if (kind === 'link') {
      cleanUrl = normaliseUrl(url)
      if (!cleanUrl) {
        setError('That link doesn’t look right. Paste the full web address.')
        return
      }
    }
    if (!title.trim()) {
      setError('Please give it a title.')
      return
    }

    const now = new Date().toISOString()
    // Editing keeps the item's identity, creation time and favourite star.
    const shared = {
      id: initial?.id ?? crypto.randomUUID(),
      title: title.trim(),
      tab,
      teacher: canonicalTeacher(teacher, teachers),
      traditionId: traditionId || null,
      favourite: initial?.favourite ?? false,
      createdAt: initial?.createdAt ?? now,
      updatedAt: now,
    }
    // Only a tradition added here *and* chosen for this item gets saved.
    const newTradition = createdTraditions.filter((t) => t.id === traditionId)

    if (kind === 'link' && cleanUrl) {
      onSave(
        withEmbedFields({
          ...shared,
          kind: 'link',
          url: cleanUrl,
          embed: 'none', // filled in by withEmbedFields from the URL
          notes: notes.trim(),
        }),
        newTradition,
      )
    } else {
      // Keep the text's own line breaks and indentation; only trim the ends.
      onSave(
        { ...shared, kind: 'text', body: body.replace(/^\s*\n|\s+$/g, '') },
        newTradition,
      )
    }
  }

  const heading =
    kind === null
      ? 'What would you like to add?'
      : kind === 'link'
        ? editing ? 'Edit link' : 'Add a link'
        : editing ? 'Edit text entry' : 'Add a text entry'

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="item-form-heading"
      className={`m-auto w-full rounded-3xl border border-line bg-surface p-0 text-ink shadow-soft backdrop:bg-black/60 backdrop:backdrop-blur-sm ${
        kind === 'text' ? 'max-w-2xl' : 'max-w-lg'
      }`}
    >
      {kind === null ? (
        <div className="space-y-5 p-8">
          <h2 id="item-form-heading" className="font-serif text-2xl">
            {heading}
          </h2>
          <div className="grid gap-3">
            <ChoiceButton
              icon={<LinkIcon />}
              label="Link"
              description="A meditation, talk or article from the web"
              onClick={() => choose('link')}
              autoFocus
            />
            <ChoiceButton
              icon={<PenIcon />}
              label="Text entry"
              description="Your own words, or a passage you paste in"
              onClick={() => choose('text')}
            />
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className={quietButton}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5 p-8">
          <h2 id="item-form-heading" className="font-serif text-2xl">
            {heading}
          </h2>

          {kind === 'link' && (
            <Field label="Link" htmlFor="item-url">
              <input
                id="item-url"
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
          )}

          <Field label="Title" htmlFor="item-title">
            <input
              id="item-title"
              type="text"
              // No browser suggestions from previously typed titles.
              autoComplete="off"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
              autoFocus={kind === 'text'}
            />
          </Field>

          <fieldset>
            <legend className={labelClass}>Category</legend>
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
            <Field label="Teacher" htmlFor="item-teacher">
              <TeacherInput
                id="item-teacher"
                value={teacher}
                onChange={setTeacher}
                teachers={teachers}
                className={inputClass}
              />
            </Field>

            <Field label="Tradition" htmlFor="item-tradition">
              <TraditionPicker
                id="item-tradition"
                traditions={allTraditions}
                value={traditionId}
                onChange={setTraditionId}
                onCreate={createTradition}
                className={inputClass}
              />
            </Field>
          </div>

          {kind === 'link' ? (
            <Field label="Notes" htmlFor="item-notes">
              <textarea
                id="item-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={`${inputClass} resize-y leading-relaxed`}
              />
            </Field>
          ) : (
            <Field label="Text" htmlFor="item-body">
              <textarea
                id="item-body"
                rows={12}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write, or paste a passage…"
                className={`${inputClass} max-h-[50vh] resize-y leading-relaxed`}
              />
            </Field>
          )}

          {error && (
            <p role="alert" className="text-sm text-accent-strong">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            {!editing && (
              <button
                type="button"
                onClick={() => setKind(null)}
                className={quietButton}
              >
                <span aria-hidden="true">←</span> Back
              </button>
            )}
            <span className="flex-1" />
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className={quietButton}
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
      )}
    </dialog>
  )
}

const labelClass = 'text-sm text-ink-muted'

const inputClass =
  'mt-2 block w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-ink placeholder:text-ink-faint outline-none transition-colors duration-200 focus:border-accent/70'

const quietButton =
  'rounded-full px-5 py-2.5 text-sm text-ink-muted transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent'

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

function ChoiceButton({
  icon,
  label,
  description,
  onClick,
  autoFocus,
}: {
  icon: ReactNode
  label: string
  description: string
  onClick: () => void
  autoFocus?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      autoFocus={autoFocus}
      className="flex items-center gap-4 rounded-2xl border border-line bg-canvas px-5 py-4 text-left transition-colors duration-200 hover:border-accent/50 hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent"
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-accent"
      >
        {icon}
      </span>
      <span>
        <span className="block text-ink">{label}</span>
        <span className="mt-0.5 block text-sm text-ink-muted">
          {description}
        </span>
      </span>
    </button>
  )
}
