import { useEffect, useMemo, useState } from 'react'
import { useNoteStore } from '../store/useNoteStore'
import { useCategoryStore } from '../store/useCategoryStore'
import Navbar from '../components/Navbar'
import CategoryFilter from '../components/CategoryFilter'
import NoteCard from '../components/NoteCard'
import NoteModal from '../components/NoteModal'
import CategoryManagerModal from '../components/CategoryManagerModal'

export default function Home() {
  const notes = useNoteStore((state) => state.notes)
  const loading = useNoteStore((state) => state.loading)
  const error = useNoteStore((state) => state.error)
  const categoryFilter = useNoteStore((state) => state.categoryFilter)
  const fetchNotes = useNoteStore((state) => state.fetchNotes)
  const addNote = useNoteStore((state) => state.addNote)
  const updateNote = useNoteStore((state) => state.updateNote)
  const deleteNote = useNoteStore((state) => state.deleteNote)
  const setCategoryFilter = useNoteStore((state) => state.setCategoryFilter)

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
    if (categoryFilter === 'all') return notes
    return notes.filter((n) => n.category_id === categoryFilter)
  }, [notes, categoryFilter])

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
    if (!window.confirm('Hapus catatan ini?')) return
    await deleteNote(note.id)
  }

  return (
    <div className="relative mx-auto min-h-screen w-full max-w-[420px] bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <Navbar onManageCategories={() => setManageCategoriesOpen(true)} />

      <div className="space-y-4 py-4 pb-24">
        <CategoryFilter categories={categories} value={categoryFilter} onChange={setCategoryFilter} />

        <div className="flex items-center px-4">
          <span className="text-sm text-neutral-500">{visibleNotes.length} catatan</span>
        </div>

        <div className="space-y-3 px-4">
          {loading && <p className="py-12 text-center text-sm text-neutral-500">Memuat...</p>}

          {!loading && error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-900/10 dark:text-red-400">
              Gagal memuat catatan: {error}
            </p>
          )}

          {!loading && !error && visibleNotes.length === 0 && (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-neutral-200 px-6 py-16 text-center dark:border-neutral-800">
              <p className="text-sm text-neutral-500">
                {categoryFilter === 'all' ? 'Belum ada catatan.' : 'Belum ada catatan di kategori ini.'}
              </p>
              <p className="text-xs text-neutral-400">Tap tombol + buat nulis catatan baru.</p>
            </div>
          )}

          {!loading &&
            !error &&
            visibleNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onEdit={() => openEditModal(note)}
                onDelete={() => handleDelete(note)}
              />
            ))}
        </div>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center">
        <div className="flex w-full max-w-[420px] justify-end px-6">
          <button
            type="button"
            onClick={openAddModal}
            aria-label="Tambah catatan"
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
