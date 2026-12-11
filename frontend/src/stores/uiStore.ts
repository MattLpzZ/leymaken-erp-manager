import { create } from 'zustand'

type Theme = 'dark' | 'light'

interface UIState {
  theme: Theme
  toggleTheme: () => void
  clienteModal: boolean
  openClienteModal: () => void
  closeClienteModal: () => void
}

function applyTheme(t: Theme) {
  document.documentElement.classList.toggle('light', t === 'light')
}

const saved = (localStorage.getItem('theme') as Theme) ?? 'dark'
applyTheme(saved)

export const useUIStore = create<UIState>((set, get) => ({
  theme: saved,

  toggleTheme: () => {
    const next: Theme = get().theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem('theme', next)
    applyTheme(next)
    set({ theme: next })
  },

  clienteModal: false,
  openClienteModal: () => set({ clienteModal: true }),
  closeClienteModal: () => set({ clienteModal: false }),
}))
