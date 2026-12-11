import { create } from 'zustand'
import type { AuthUser } from '@/types'
import api from '@/api/client'

interface AuthState {
  user: AuthUser | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  loadUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('erp_manager_token'),
  loading: false,

  login: async (email, password) => {
    set({ loading: true })
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('erp_manager_token', data.token)
      set({ token: data.token, user: data.user, loading: false })
    } catch (e) {
      set({ loading: false })
      throw e
    }
  },

  logout: async () => {
    try { await api.post('/auth/logout') } catch {}
    localStorage.removeItem('erp_manager_token')
    set({ user: null, token: null })
  },

  loadUser: async () => {
    const token = localStorage.getItem('erp_manager_token')
    if (!token) return
    try {
      const { data } = await api.get('/auth/me')
      set({ user: data })
    } catch {
      localStorage.removeItem('erp_manager_token')
      set({ user: null, token: null })
    }
  },
}))
