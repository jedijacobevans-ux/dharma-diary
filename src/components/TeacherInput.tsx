import { useId, useState, type KeyboardEvent } from 'react'
import { normaliseTeacher } from '../grouping'

interface TeacherInputProps {
  id: string
  value: string
  onChange: (value: string) => void
  /** Teachers already used, not including Me and Unknown. */
  teachers: string[]
  className: string
}

const MAX_SUGGESTIONS = 8

/**
 * Suggestions for what's been typed, ignoring case and spacing. Names where
 * the typed text starts a word ("tara" → "Tara Brach") come first.
 */
function suggest(query: string, teachers: string[]): string[] {
  const all = [...teachers, 'Me', 'Unknown']
  const q = normaliseTeacher(query)
  if (!q) return all.slice(0, MAX_SUGGESTIONS)

  const startsWord = (name: string) =>
    normaliseTeacher(name).split(' ').some((word) => word.startsWith(q)) ||
    normaliseTeacher(name).startsWith(q)

  const matches = all.filter((name) => normaliseTeacher(name).includes(q))
  // Nothing to suggest if the only match is exactly what's typed.
  if (matches.length === 1 && normaliseTeacher(matches[0]) === q) return []

  return [
    ...matches.filter(startsWord),
    ...matches.filter((name) => !startsWord(name)),
  ].slice(0, MAX_SUGGESTIONS)
}

/** A text box for the teacher, with a list of matching teachers below it. */
export default function TeacherInput({
  id,
  value,
  onChange,
  teachers,
  className,
}: TeacherInputProps) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1) // highlighted suggestion, -1 = none

  const suggestions = open ? suggest(value, teachers) : []
  const showList = suggestions.length > 0

  function pick(name: string) {
    onChange(name)
    setOpen(false)
    setActive(-1)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!open) setOpen(true)
      setActive((i) => Math.min(i + 1, suggest(value, teachers).length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((i) => Math.max(i - 1, -1))
    } else if (event.key === 'Enter' && showList && active >= 0) {
      // Pick the highlighted teacher instead of saving the form.
      event.preventDefault()
      pick(suggestions[active])
    } else if (event.key === 'Escape' && showList) {
      // Close just the list, not the whole form.
      event.preventDefault()
      setOpen(false)
      setActive(-1)
    }
  }

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={
          showList && active >= 0 ? `${listId}-${active}` : undefined
        }
        autoComplete="off"
        placeholder="Unknown"
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false)
          setActive(-1)
        }}
        onKeyDown={handleKeyDown}
        className={className}
      />

      <ul
        id={listId}
        role="listbox"
        hidden={!showList}
        className="absolute inset-x-0 top-full z-10 mt-1 max-h-64 overflow-y-auto rounded-xl border border-line bg-raised py-1 shadow-soft"
      >
        {suggestions.map((name, index) => (
          <li
            key={name}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={index === active}
            // mousedown (not click) so the box doesn't lose focus first.
            onMouseDown={(e) => {
              e.preventDefault()
              pick(name)
            }}
            onMouseEnter={() => setActive(index)}
            className={`cursor-pointer px-4 py-2 text-sm ${
              index === active ? 'bg-accent/15 text-ink' : 'text-ink-muted'
            }`}
          >
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}
