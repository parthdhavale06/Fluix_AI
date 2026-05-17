import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '../types'

interface AppState {
  user: User | null;
  darkMode: boolean;
  sidebarOpen: boolean;
  setUser: (user: User | null) => void;
  toggleDarkMode: () => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      darkMode: false,
      sidebarOpen: true,
      setUser: (user) => set({ user }),
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: 'fluix-app',
      partialize: (s) => ({ darkMode: s.darkMode }),
    }
  )
)
