import { useEffect, useRef, useState } from 'react'
import { FALLBACK_COLOR } from '../lib/categories'
import { CHECKLIST_PREFIX, isChecklistLine } from '../lib/checklist'

const PREFIX_RE = /^(\s*)[-*] \[( |x|X)\] ?/

const EMPTY_FORM = {
  title: '',
  content: '',
  category_id: '',
}

export default function NoteModal({ open, onClose, onSubmit, initialData, categories }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const formRef = useRef(null)
  const textareaRef = useRef(null)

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

  // Esc closes the modal.
  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.content.trim()) {
      setError('Note content cannot be empty.')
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
      setError(err.message ?? 'Failed to save.')
    } finally {
      setSubmitting(false)
    }
  }

  // Ctrl/Cmd + Enter saves from anywhere in the form.
  function handleKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      formRef.current?.requestSubmit()
    }
  }

  // Put the caret somewhere after React re-renders the controlled textarea.
  function setCaret(start, end = start) {
    requestAnimationFrame(() => {
      const el = textareaRef.current
      if (!el) return
      el.focus()
      el.setSelectionRange(start, end)
    })
  }

  // Turns the selected lines into checklist items, or back to plain text if they all already are.
  function toggleChecklist() {
    const el = textareaRef.current
    const content = form.content
    const selStart = el ? el.selectionStart : content.length
    const selEnd = el ? el.selectionEnd : content.length

    const blockStart = content.lastIndexOf('\n', selStart - 1) + 1
    let blockEnd = content.indexOf('\n', selEnd)
    if (blockEnd === -1) blockEnd = content.length

    const lines = content.slice(blockStart, blockEnd).split('\n')
    const allChecklist = lines.every((l) => isChecklistLine(l))
    const nextLines = allChecklist
      ? lines.map((l) => l.replace(PREFIX_RE, '$1'))
      : lines.map((l) => (isChecklistLine(l) ? l : CHECKLIST_PREFIX + l))
    const block = nextLines.join('\n')

    update('content', content.slice(0, blockStart) + block + content.slice(blockEnd))
    if (error) setError(null)
    setCaret(blockStart + block.length)
  }

  // Enter on a checklist line starts a new item; Enter on an empty item ends the list.
  function handleTextareaKeyDown(e) {
    if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.metaKey || e.nativeEvent.isComposing) return
    const el = e.currentTarget
    if (el.selectionStart !== el.selectionEnd) return

    const content = form.content
    const pos = el.selectionStart
    const lineStart = content.lastIndexOf('\n', pos - 1) + 1
    let lineEnd = content.indexOf('\n', pos)
    if (lineEnd === -1) lineEnd = content.length
    const line = content.slice(lineStart, lineEnd)
    const match = line.match(PREFIX_RE)
    if (!match) return

    e.preventDefault()
    if (line.slice(match[0].length).trim() === '') {
      update('content', content.slice(0, lineStart) + match[1] + content.slice(lineEnd))
      setCaret(lineStart + match[1].length)
      return
    }
    const insert = '\n' + match[1] + CHECKLIST_PREFIX
    update('content', content.slice(0, pos) + insert + content.slice(pos))
    setCaret(pos + insert.length)
  }

  const wordCount = form.content.trim() ? form.content.trim().split(/\s+/).length : 0

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4">
      <div
        className="animate-fade-in absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        onKeyDown={handleKeyDown}
        className="animate-pop-in relative z-10 flex max-h-[90vh] w-full max-w-[520px] flex-col overflow-hidden rounded-[10px] bg-white shadow-2xl ring-1 ring-black/5 dark:bg-neutral-900 dark:ring-white/10"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4">
          <span className="text-xs font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            {initialData ? 'Edit note' : 'New note'}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-1.5 rounded-md p-1.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Editor */}
        <div className="flex min-h-0 flex-1 flex-col px-5 pb-2">
          <input
            type="text"
            autoFocus={!initialData}
            placeholder="Title"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            className="w-full bg-transparent py-2 text-xl font-semibold tracking-tight text-neutral-900 outline-none placeholder:text-neutral-300 dark:text-white dark:placeholder:text-neutral-600"
          />
          <textarea
            ref={textareaRef}
            onKeyDown={handleTextareaKeyDown}
            autoFocus={!!initialData}
            placeholder="Start writing..."
            value={form.content}
            onChange={(e) => {
              update('content', e.target.value)
              if (error) setError(null)
            }}
            className="min-h-[240px] w-full flex-1 resize-none bg-transparent py-1 text-[15px] leading-relaxed text-neutral-700 outline-none placeholder:text-neutral-400 dark:text-neutral-300 dark:placeholder:text-neutral-600"
          />
        </div>

        {/* Category chips */}
        <div className="px-5 pb-3">
          {categories.length === 0 ? (
            <p className="text-xs text-neutral-400">No categories yet.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c) => {
                const color = c.color || FALLBACK_COLOR
                const active = form.category_id === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => update('category_id', c.id)}
                    style={active ? { backgroundColor: `${color}1f`, color, boxShadow: `inset 0 0 0 1px ${color}66` } : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition ${
                      active
                        ? ''
                        : 'text-neutral-500 ring-1 ring-inset ring-neutral-200 hover:bg-neutral-50 hover:text-neutral-800 dark:text-neutral-400 dark:ring-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-200'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
                    {c.name}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 border-t border-neutral-100 bg-neutral-50/70 px-5 py-3 dark:border-neutral-800 dark:bg-neutral-950/40">
          <button
            type="button"
            onClick={toggleChecklist}
            title="Checklist"
            aria-label="Toggle checklist"
            className="-ml-1.5 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-neutral-500 transition hover:bg-neutral-200/60 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <path d="m8 12 3 3 5-6" />
            </svg>
            <span className="hidden sm:inline">Checklist</span>
          </button>
          <div className="min-w-0 flex-1 text-xs">
            {error ? (
              <span className="text-red-500 dark:text-red-400">{error}</span>
            ) : (
              <span className="text-neutral-400 dark:text-neutral-500">
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
                <span className="hidden sm:inline">
                  {' · '}
                  <kbd className="font-sans">Ctrl</kbd>+<kbd className="font-sans">Enter</kbd> to save
                </span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 rounded-md px-3 text-sm font-medium text-neutral-600 transition hover:bg-neutral-200/60 dark:text-neutral-400 dark:hover:bg-neutral-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || !form.content.trim()}
            className="h-8 rounded-md bg-indigo-500 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  )
}
