import { useEffect, useMemo, useState } from 'react'
import { useNoteStore } from '../store/useNoteStore'
import { useCategoryStore } from '../store/useCategoryStore'
import Navbar from '../components/Navbar'
import CategoryFilter from '../components/CategoryFilter'
import NoteCard from '../components/NoteCard'
import NoteModal from '../components/NoteModal'
import CategoryManagerModal from '../components/CategoryManagerModal'
import SortableList from '../components/SortableList'
import { toggleChecklistLine } from '../lib/checklist'

export default function Home() {
  const notes = useNoteStore((state) => state.notes)
  const loading = useNoteStore((state) => state.loading)
  const error = useNoteStore((state) => state.error)
  const categoryFilter = useNoteStore((state) => state.categoryFilter)
  const fetchNotes = useNoteStore((state) => state.fetchNotes)
  const addNote = useNoteStore((state) => state.addNote)
  const updateNote = useNoteStore((state) => state.updateNote)
  const deleteNote = useNoteStore((state) => state.deleteNote)
  const updateNoteContent = useNoteStore((state) => state.updateNoteContent)
  const togglePin = useNoteStore((state) => state.togglePin)
  const moveNote = useNoteStore((state) => state.moveNote)
  const setCategoryFilter = useNoteStore((state) => state.setCategoryFilter)
  const showArchived = useNoteStore((state) => state.showArchived)
  const setShowArchived = useNoteStore((state) => state.setShowArchived)
  const archiveNote = useNoteStore((state) => state.archiveNote)
  const unarchiveNote = useNoteStore((state) => state.unarchiveNote)

  const categories = useCategoryStore((state) => state.categories)
  const fetchCategories = useCategoryStore((state) => state.fetchCategories)
  const addCategory = useCategoryStore((state) => state.addCategory)
  const updateCategory = useCategoryStore((state) => state.updateCategory)
  const deleteCategory = useCategoryStore((state) => state.deleteCategory)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [manageCategoriesOpen, setManageCategoriesOpen] = useState(false)

  useEffect(() => {
    fetchNotes()
    fetchCategories()
  }, [fetchNotes, fetchCategories])

  const visibleNotes = useMemo(() => {
    const byArchive = notes.filter((n) => Boolean(n.archived_at) === showArchived)
    const filtered = categoryFilter === 'all' ? byArchive : byArchive.filter((n) => n.category_id === categoryFilter)
    return [...filtered].sort((a, b) => a.position - b.position)
  }, [notes, categoryFilter, showArchived])

  // Pinned notes get their own section on top (active view only).
  const sections = useMemo(() => {
    if (showArchived) return [{ key: 'all', label: null, notes: visibleNotes }]
    const pinned = visibleNotes.filter((n) => n.pinned_at)
    const others = visibleNotes.filter((n) => !n.pinned_at)
    if (pinned.length === 0) return [{ key: 'others', label: null, notes: others }]
    return [
      { key: 'pinned', label: 'Pinned', notes: pinned },
      { key: 'others', label: others.length ? 'Others' : null, notes: others },
    ]
  }, [visibleNotes, showArchived])

  function openAddModal() {
    setEditingNote(null)
    setModalOpen(true)
  }

  function openEditModal(note) {
    setEditingNote(note)
    setModalOpen(true)
  }

  async function handleSubmit(form) {
    if (editingNote) {
      await updateNote(editingNote.id, form)
    } else {
      await addNote(form)
    }
  }

  async function handleDelete(note) {
    if (!window.confirm('Delete this note?')) return
    await deleteNote(note.id)
  }

  async function handleToggleCheck(note, lineIndex) {
    try {
      await updateNoteContent(note.id, toggleChecklistLine(note.content, lineIndex))
    } catch (err) {
      window.alert(err.message ?? 'Failed to update checklist.')
    }
  }

  // Drop a note between its new neighbours: its position becomes the midpoint.
  async function handleMove(sectionNotes, note, toIndex) {
    const rest = sectionNotes.filter((n) => n.id !== note.id)
    const before = rest[toIndex - 1]
    const after = rest[toIndex]
    let position
    if (before && after) position = (before.position + after.position) / 2
    else if (before) position = before.position + 1
    else if (after) position = after.position - 1
    else return
    try {
      await moveNote(note.id, position)
    } catch (err) {
      window.alert(err.message ?? 'Failed to reorder.')
    }
  }

  async function handleTogglePin(note) {
    try {
      await togglePin(note.id)
    } catch (err) {
      window.alert(err.message ?? 'Failed to pin note.')
    }
  }

  async function handleToggleArchive(note) {
    if (note.archived_at) {
      await unarchiveNote(note.id)
    } else {
      await archiveNote(note.id)
    }
  }

  return (
    <div className="relative mx-auto min-h-screen w-full max-w-[420px] bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <Navbar onManageCategories={() => setManageCategoriesOpen(true)} />

      <div className="space-y-4 py-4 pb-24">
        <CategoryFilter categories={categories} value={categoryFilter} onChange={setCategoryFilter} />

        <div className="flex items-center justify-between px-4">
          <span className="text-sm text-neutral-500">
            {visibleNotes.length} {showArchived ? 'archived ' : ''}{visibleNotes.length === 1 ? 'note' : 'notes'}
          </span>
          <div className="flex rounded-lg border border-neutral-200 p-0.5 text-xs dark:border-neutral-800">
            {[
              { value: false, label: 'Active' },
              { value: true, label: 'Archived' },
            ].map((tab) => (
              <button
                key={tab.label}
                type="button"
                onClick={() => setShowArchived(tab.value)}
                className={`rounded-md px-3 py-1 transition ${
                  showArchived === tab.value
                    ? 'bg-indigo-500 text-white'
                    : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 px-4">
          {loading && <p className="py-12 text-center text-sm text-neutral-500">Loading...</p>}

          {!loading && error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-900/10 dark:text-red-400">
              Failed to load notes: {error}
            </p>
          )}

          {!loading && !error && visibleNotes.length === 0 && (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-neutral-200 px-6 py-16 text-center dark:border-neutral-800">
              <p className="text-sm text-neutral-500">
                {showArchived
                  ? categoryFilter === 'all'
                    ? 'No archived notes yet.'
                    : 'No archived notes in this category.'
                  : categoryFilter === 'all'
                    ? 'No notes yet.'
                    : 'No notes in this category yet.'}
              </p>
              {!showArchived && <p className="text-xs text-neutral-400">Tap the + button to write a new note.</p>}
            </div>
          )}

          {!loading &&
            !error &&
            sections.map(
              (section) =>
                section.notes.length > 0 && (
                  <section key={section.key}>
                    {section.label && (
                      <h2 className="mb-2 mt-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                        {section.label}
                      </h2>
                    )}
                    <SortableList
                      className="space-y-3"
                      items={section.notes}
                      onMove={(note, toIndex) => handleMove(section.notes, note, toIndex)}
                      renderItem={(note, { handleProps, dragging }) => (
                        <NoteCard
                          note={note}
                          dragging={dragging}
                          handleProps={section.notes.length > 1 ? handleProps : undefined}
                          onEdit={() => openEditModal(note)}
                          onToggleArchive={() => handleToggleArchive(note)}
                          onDelete={() => handleDelete(note)}
                          onToggleCheck={(lineIndex) => handleToggleCheck(note, lineIndex)}
                          onTogglePin={() => handleTogglePin(note)}
                        />
                      )}
                    />
                  </section>
                ),
            )}
        </div>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center">
        <div className="flex w-full max-w-[420px] justify-end px-6">
          <button
            type="button"
            onClick={openAddModal}
            aria-label="Add note"
            className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500 text-white shadow-lg transition hover:bg-indigo-400"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
          </button>
        </div>
      </div>

      <NoteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        initialData={editingNote}
        categories={categories}
      />

      <CategoryManagerModal
        open={manageCategoriesOpen}
        onClose={() => setManageCategoriesOpen(false)}
        categories={categories}
        onAdd={addCategory}
        onRename={updateCategory}
        onDelete={deleteCategory}
      />
    </div>
  )
}
