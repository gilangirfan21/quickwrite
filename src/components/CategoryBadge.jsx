import { FALLBACK_COLOR } from '../lib/categories'

export default function CategoryBadge({ category }) {
  if (!category) {
    return (
      <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
        Tanpa kategori
      </span>
    )
  }

  const color = category.color || FALLBACK_COLOR

  return (
    <span
      className="rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor: `${color}22`, color }}
    >
      {category.name}
    </span>
  )
}
