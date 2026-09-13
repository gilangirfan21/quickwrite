import { useEffect, useState } from 'react'

const EMPTY_FORM = {
  title: '',
  content: '',
  category_id: '',
}

export default function NoteModal({ open, onClose, onSubmit, initialData, categories }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!open) return
    setError(null)
    setForm(
      initialData
        ? {
            title: initialData.title ?? '',
            content: initialData.content,
            category_id: initialData.category_id ?? categories[0]?.id ?? '',
          }
        : { ...EMPTY_FORM, category_id: categories[0]?.id ?? '' },
    )
  }, [open, initialData, categories])

  if (!open) return null

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.content.trim()) {
      setError('Isi catatan gak boleh kosong.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await onSubmit({
        ...form,
        title: form.title.trim() || null,
        category_id: form.category_id || null,
      })
      onClose()
    } catch (err) {
      setError(err.message ?? 'Gagal menyimpan.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative z-10 flex max-h-[90vh] min-h-[560px] w-full max-w-[420px] flex-col overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-neutral-900">
        <h2 className="mb-4 text-lg font-semibold text-neutral-900 dark:text-white">
          {initialData ? 'Edit catatan' : 'Catatan baru'}
        </h2>

        <form className="flex flex-1 flex-col space-y-4" onSubmit={handleSubmit}>
          <label className="block shrink-0">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">
              Judul <span className="text-neutral-400">(opsional)</span>
            </span>
            <input
              type="text"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-neutral-900 outline-none transition focus:border-indigo-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </label>

          <label className="flex flex-1 flex-col">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Catatan</span>
            <textarea
              required
              value={form.content}
              onChange={(e) => update('content', e.target.value)}
              className="mt-1.5 w-full flex-1 resize-none rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-neutral-900 outline-none transition focus:border-indigo-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </label>

          <label className="block">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Kategori</span>
            <div className="relative mt-1.5">
              <select
                value={form.category_id}
                onChange={(e) => update('category_id', e.target.value)}
                className="w-full appearance-none rounded-lg border border-neutral-200 bg-white py-2.5 pl-4 pr-9 text-neutral-900 outline-none transition focus:border-indigo-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
              >
                {categories.length === 0 && <option value="">Belum ada kategori</option>}
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          </label>

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-full border border-neutral-200 px-6 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-full bg-indigo-500 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:opacity-50"
            >
              {submitting ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
