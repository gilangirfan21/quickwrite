import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import { DEFAULT_CATEGORIES } from '../lib/categories'

export const useCategoryStore = create((set) => ({
  categories: [],
  loading: false,
  error: null,

  async fetchCategories() {
    set({ loading: true, error: null })
    const { data, error } = await supabase.from('quickwrite_categories').select('*').order('created_at')

    if (error) {
      set({ error: error.message, loading: false })
      return
    }

    if (data.length === 0) {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      const { data: seeded, error: seedError } = await supabase
        .from('quickwrite_categories')
        .insert(DEFAULT_CATEGORIES.map((c) => ({ ...c, user_id: user.id })))
        .select()

      if (seedError) {
        set({ error: seedError.message, loading: false })
        return
      }
      set({ categories: seeded, loading: false })
      return
    }

    set({ categories: data, loading: false })
  },

  async addCategory(payload) {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const { data, error } = await supabase
      .from('quickwrite_categories')
      .insert({ ...payload, user_id: user.id })
      .select()
      .single()

    if (error) throw error
    set((state) => ({ categories: [...state.categories, data] }))
    return data
  },

  async updateCategory(id, payload) {
    const { data, error } = await supabase.from('quickwrite_categories').update(payload).eq('id', id).select().single()

    if (error) throw error
    set((state) => ({ categories: state.categories.map((c) => (c.id === id ? data : c)) }))
    return data
  },

  async deleteCategory(id) {
    const { error } = await supabase.from('quickwrite_categories').delete().eq('id', id)
    if (error) throw error
    set((state) => ({ categories: state.categories.filter((c) => c.id !== id) }))
  },
}))
