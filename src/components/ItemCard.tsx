import { useState } from 'react'
import { detectEmbed } from '../links'
import type { Item } from '../types'

interface ItemCardProps {
  item: Item
  subtitle: string
  onOpen: () => void
  onToggleFavourite: () => void
}

export default function ItemCard({
  item,
  subtitle,
  onOpen,
  onToggleFavourite,
}: ItemCardProps) {
  return (
    <li className="group flex items-center rounded-xl bg-canvas/50 pr-2 transition-colors duration-200 hover:bg-raised">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-4 rounded-xl px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Leading item={item} />

        <span className="min-w-0 flex-1">
          <span className="block truncate text-ink">{item.title}</span>
          <span className="mt-0.5 block truncate text-sm text-ink-muted">
            {subtitle}
          </span>
        </span>
      </button>

      <FavouriteButton
        favourite={item.favourite}
        title={item.title}
        onToggle={onToggleFavourite}
        // Unstarred items only show the outline star on hover or focus.
        className={item.favourite ? '' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'}
      />
    </li>
  )
}

/** A star that marks or unmarks an item as a favourite. */
export function FavouriteButton({
  favourite,
  title,
  onToggle,
  className = '',
}: {
  favourite: boolean
  title: string
  onToggle: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={favourite}
      aria-label={`Favourite: ${title}`}
      title={favourite ? 'Remove from favourites' : 'Add to favourites'}
      className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-[color,opacity] duration-200 focus-visible:outline-2 focus-visible:outline-accent ${
        favourite ? 'text-accent hover:text-accent-strong' : 'text-ink-faint hover:text-accent'
      } ${className}`}
    >
      <StarIcon filled={favourite} />
    </button>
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

export function StarIcon({ filled = true }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? 0 : 1.6}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
    </svg>
  )
}
