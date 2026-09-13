import { useEffect, useRef, useState } from 'react'

const ALL = { id: 'all', name: 'All categories' }

export default function CategoryFilter({ categories, value, onChange }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  const options = [ALL, ...categories]
  const selected = options.find((o) => o.id === value) ?? ALL

  useEffect(() => {
    if (!open) return
    function handleClickOutside(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [open])

  function select(id) {
    onChange(id)
    setOpen(false)
  }

  return (
    <div className="px-4">
      <div ref={rootRef} className="relative inline-block text-sm">
        <span className="mb-1 block font-medium text-neutral-700 dark:text-neutral-300">Category</span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex w-48 items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-left text-neutral-900 transition hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:border-neutral-700"
        >
          <span className="truncate">{selected.name}</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`shrink-0 text-neutral-400 transition-transform ${open ? 'rotate-180' : ''}`}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {open && (
          <ul className="absolute left-0 top-full z-20 mt-1 max-h-60 w-48 overflow-auto rounded-lg border border-neutral-200 bg-white py-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
            {options.map((option) => (
              <li
                key={option.id}
                onClick={() => select(option.id)}
                className={`cursor-pointer px-3 py-2 transition ${
                  option.id === value
                    ? 'bg-indigo-500 text-white'
                    : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800'
                }`}
              >
                {option.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
