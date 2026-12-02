import { StarIcon } from './ItemCard'

interface FavouritesFilterProps {
  active: boolean
  onChange: (active: boolean) => void
}

/** Shows only favourite items while switched on. */
export default function FavouritesFilter({
  active,
  onChange,
}: FavouritesFilterProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onChange(!active)}
      className={`flex items-center gap-2 rounded-full border px-3 py-1 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent ${
        active
          ? 'border-accent/50 bg-accent/10 text-accent'
          : 'border-line text-ink-muted hover:text-ink'
      }`}
    >
      <StarIcon filled={active} />
      Favourites
    </button>
  )
}
