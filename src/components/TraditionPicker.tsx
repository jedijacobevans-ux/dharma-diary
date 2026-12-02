import { useState, type KeyboardEvent } from 'react'
import type { Tradition } from '../types'

const NEW = '__new__'

interface TraditionPickerProps {
  id: string
  traditions: Tradition[]
  /** The chosen tradition's ID, or '' for Unspecified. */
  value: string
  onChange: (id: string) => void
  /** Adds a tradition with this name and returns its ID. */
  onCreate: (name: string) => string
  className: string
}

/**
 * The tradition dropdown, with "Add a new tradition…" at the end. Choosing
 * that swaps the dropdown for a box to type the new name into.
 */
export default function TraditionPicker({
  id,
  traditions,
  value,
  onChange,
  onCreate,
  className,
}: TraditionPickerProps) {
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')

  function confirm() {
    const trimmed = name.trim().replace(/\s+/g, ' ')
    if (!trimmed) return
    const lower = trimmed.toLowerCase()
    if (lower === 'unspecified') {
      onChange('')
    } else {
      // Reuse an existing tradition rather than make a duplicate.
      const existing = traditions.find((t) => t.name.toLowerCase() === lower)
      onChange(existing ? existing.id : onCreate(trimmed))
    }
    setAdding(false)
    setName('')
  }

  function cancel() {
    setAdding(false)
    setName('')
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault() // add the tradition, don't save the form
      confirm()
    } else if (event.key === 'Escape') {
      event.preventDefault() // close just this box, not the form
      cancel()
    }
  }

  if (adding) {
    return (
      <div className="mt-2 flex gap-2">
        <input
          id={id}
          type="text"
          autoComplete="off"
          placeholder="New tradition"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
          className={`${className} mt-0! min-w-0`}
          autoFocus
        />
        <button
          type="button"
          onClick={confirm}
          disabled={!name.trim()}
          className="shrink-0 rounded-xl bg-raised px-3 text-sm text-ink transition-colors duration-200 hover:bg-accent hover:text-canvas disabled:opacity-40 disabled:hover:bg-raised disabled:hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          Add
        </button>
        <button
          type="button"
          onClick={cancel}
          aria-label="Cancel adding a tradition"
          className="shrink-0 rounded-xl px-2 text-ink-muted transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          ✕
        </button>
      </div>
    )
  }

  return (
    <select
      id={id}
      value={value}
      onChange={(e) => {
        if (e.target.value === NEW) setAdding(true)
        else onChange(e.target.value)
      }}
      className={className}
    >
      <option value="">Unspecified</option>
      {traditions.map((t) => (
        <option key={t.id} value={t.id}>
          {t.name}
        </option>
      ))}
      <option value={NEW}>+ Add a new tradition…</option>
    </select>
  )
}
