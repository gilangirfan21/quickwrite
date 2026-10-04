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
      .order('created_at', { ascending: false })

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

  async deleteNote(id) {
    const { error } = await supabase.from('quickwrite_notes').delete().eq('id', id)
    if (error) throw error
    set((state) => ({ notes: state.notes.filter((n) => n.id !== id) }))
  },

  archiveNote(id) {
    return get().updateNote(id, { archived_at: new Date().toISOString() })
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
