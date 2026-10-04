import { useEffect, useState } from 'react'
import { PRESET_COLORS } from '../lib/categories'

export default function CategoryManagerModal({ open, onClose, categories, onAdd, onRename, onDelete }) {
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState(PRESET_COLORS[0])
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!open) return
    setNewName('')
    setNewColor(PRESET_COLORS[0])
    setEditingId(null)
    setError(null)
  }, [open])

  if (!open) return null

  async function handleAdd(event) {
    event.preventDefault()
    const name = newName.trim()
    if (!name) return
    setError(null)
    try {
      await onAdd({ name, color: newColor })
      setNewName('')
      setNewColor(PRESET_COLORS[0])
    } catch (err) {
      setError(err.message ?? 'Failed to add category.')
    }
  }

  function startEdit(category) {
    setEditingId(category.id)
    setEditingName(category.name)
  }

  async function saveEdit(category) {
    const name = editingName.trim()
    setEditingId(null)
    if (!name || name === category.name) return
    setError(null)
    try {
      await onRename(category.id, { name })
    } catch (err) {
      setError(err.message ?? 'Failed to rename category.')
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`Delete category "${category.name}"? Notes in this category will become uncategorized.`)) return
    setError(null)
    try {
      await onDelete(category.id)
    } catch (err) {
      setError(err.message ?? 'Failed to delete category.')
    }
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative z-10 max-h-[90vh] w-full max-w-[420px] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-neutral-900">
        <h2 className="mb-4 text-lg font-semibold text-neutral-900 dark:text-white">Manage categories</h2>

        <form className="mb-4 flex items-center gap-2" onSubmit={handleAdd}>
          <input
            type="text"
            placeholder="New category name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition focus:border-indigo-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
          />
          <div className="flex shrink-0 items-center gap-1.5">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setNewColor(c)}
                aria-label={c}
                style={{ backgroundColor: c }}
                className={`h-6 w-6 rounded-full ${newColor === c ? 'ring-2 ring-offset-2 ring-neutral-900 dark:ring-offset-neutral-900 dark:ring-neutral-100' : ''}`}
              />
            ))}
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-indigo-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-400"
          >
            Add
          </button>
        </form>

        {error && <p className="mb-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

        {categories.length === 0 ? (
          <p className="text-sm text-neutral-500">No categories yet.</p>
        ) : (
          <ul className="space-y-2">
            {categories.map((category) => (
              <li
                key={category.id}
                className="flex items-center gap-2 rounded-lg border border-neutral-200 p-2 dark:border-neutral-800"
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: category.color }}
                />

                {editingId === category.id ? (
                  <input
                    autoFocus
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveEdit(category)}
                    onBlur={() => saveEdit(category)}
                    className="min-w-0 flex-1 rounded-md border border-neutral-200 bg-white px-2 py-1 text-sm text-neutral-900 outline-none focus:border-indigo-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
                  />
                ) : (
                  <span className="min-w-0 flex-1 truncate text-sm text-neutral-900 dark:text-neutral-100">
                    {category.name}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => startEdit(category)}
                  aria-label="Rename"
                  className="shrink-0 text-neutral-400 transition hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(category)}
                  aria-label="Delete"
                  className="shrink-0 text-neutral-400 transition hover:text-red-500"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-full border border-neutral-200 px-6 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          Done
        </button>
      </div>
    </div>
  )
}
