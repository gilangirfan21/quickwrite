import { create } from 'zustand'
import { supabase } from '../lib/supabase'

const NOTE_SELECT = '*, category:quickwrite_categories(id, name, color)'

export const useNoteStore = create((set, get) => ({
  notes: [],
  loading: false,
  error: null,
  categoryFilter: 'all',
  showArchived: false,

  async fetchNotes() {
    set({ loading: true, error: null })
    const { data, error } = await supabase
      .from('quickwrite_notes')
      .select(NOTE_SELECT)
      .order('position', { ascending: true })

    if (error) {
      set({ error: error.message, loading: false })
      return
    }
    set({ notes: data ?? [], loading: false })
  },

  async addNote(payload) {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const { data, error } = await supabase
      .from('quickwrite_notes')
      .insert({ ...payload, user_id: user.id })
      .select(NOTE_SELECT)
      .single()

    if (error) throw error
    set((state) => ({ notes: [data, ...state.notes] }))
    return data
  },

  async updateNote(id, payload) {
    const { data, error } = await supabase
      .from('quickwrite_notes')
      .update(payload)
      .eq('id', id)
      .select(NOTE_SELECT)
      .single()

    if (error) throw error
    set((state) => ({ notes: state.notes.map((n) => (n.id === id ? data : n)) }))
    return data
  },

  // Used by checklist toggles.
  updateNoteContent(id, content) {
    return get().patchOptimistic(id, { content })
  },

  async deleteNote(id) {
    const { error } = await supabase.from('quickwrite_notes').delete().eq('id', id)
    if (error) throw error
    set((state) => ({ notes: state.notes.filter((n) => n.id !== id) }))
  },

  archiveNote(id) {
    // Archived notes leave the pinned section.
    return get().updateNote(id, { archived_at: new Date().toISOString(), pinned_at: null })
  },

  togglePin(id) {
    const note = get().notes.find((n) => n.id === id)
    if (!note) return
    return get().patchOptimistic(id, { pinned_at: note.pinned_at ? null : new Date().toISOString() })
  },

  moveNote(id, position) {
    return get().patchOptimistic(id, { position })
  },

  // Apply a change to the UI right away, save it, and roll back if the save fails.
  async patchOptimistic(id, patch) {
    const previous = get().notes.find((n) => n.id === id)
    if (!previous) return
    set((state) => ({ notes: state.notes.map((n) => (n.id === id ? { ...n, ...patch } : n)) }))
    try {
      return await get().updateNote(id, patch)
    } catch (err) {
      set((state) => ({ notes: state.notes.map((n) => (n.id === id ? previous : n)) }))
      throw err
    }
  },

  unarchiveNote(id) {
    return get().updateNote(id, { archived_at: null })
  },

  setCategoryFilter(categoryId) {
    set({ categoryFilter: categoryId })
  },

  setShowArchived(showArchived) {
    set({ showArchived })
  },
}))
