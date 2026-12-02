import { useState } from 'react'
import { detectEmbed } from '../links'
import type { Item } from '../types'

interface ItemCardProps {
  item: Item
  subtitle: string
  onOpen: () => void
}

export default function ItemCard({ item, subtitle, onOpen }: ItemCardProps) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center gap-4 rounded-xl bg-canvas/50 px-4 py-3 text-left transition-colors duration-200 hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Leading item={item} />

        <span className="min-w-0 flex-1">
          <span className="block truncate text-ink">{item.title}</span>
          <span className="mt-0.5 block truncate text-sm text-ink-muted">
            {subtitle}
          </span>
        </span>

        {item.favourite && (
          <span className="text-accent" title="Favourite">
            <StarIcon />
            <span className="sr-only">Favourite</span>
          </span>
        )}
      </button>
    </li>
  )
}

/**
 * The small picture at the start of each line: a YouTube thumbnail, or an
 * icon for the kind of item. Every one is the same size, so titles line up.
 */
function Leading({ item }: { item: Item }) {
  const [thumbnailFailed, setThumbnailFailed] = useState(false)
  const embed = item.kind === 'link' ? detectEmbed(item.url) : null
  const thumbnail =
    embed?.kind === 'youtube' && !thumbnailFailed ? embed.thumbnailUrl : null

  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface text-ink-muted"
    >
      {thumbnail ? (
        <img
          src={thumbnail}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setThumbnailFailed(true)}
          className="size-full object-cover opacity-90"
        />
      ) : item.kind === 'text' ? (
        <PenIcon />
      ) : embed?.kind === 'youtube' ? (
        <PlayIcon />
      ) : embed?.kind === 'soundcloud' || embed?.kind === 'audio' ? (
        <AudioIcon />
      ) : (
        <LinkIcon />
      )}
    </span>
  )
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
      <path d="M8 5.5v13l10.5-6.5z" />
    </svg>
  )
}

function AudioIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" />
    </svg>
  )
}

export function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" />
      <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" />
    </svg>
  )
}

export function PenIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  )
}

export function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
    </svg>
  )
}
