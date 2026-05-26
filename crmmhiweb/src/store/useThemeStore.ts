import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeName = 'default' | 'light' | 'dark' | 'maroon' | 'orange' | 'darkblue'

export interface ThemeOption {
  id: ThemeName
  label: string
  description: string
  /** Two swatch colors used in the theme picker (primary, background). */
  swatch: { primary: string; background: string }
}

export const THEMES: ThemeOption[] = [
  {
    id: 'default',
    label: 'Default (Green)',
    description: 'Emerald green on white — the signature MHI palette',
    swatch: { primary: '#10B981', background: '#FFFFFF' },
  },
  {
    id: 'light',
    label: 'Light',
    description: 'Neutral zinc on pure white — minimal & professional',
    swatch: { primary: '#18181B', background: '#FFFFFF' },
  },
  {
    id: 'dark',
    label: 'Dark',
    description: 'Soft off-white on near-black — easy on the eyes',
    swatch: { primary: '#FAFAFA', background: '#09090B' },
  },
  {
    id: 'maroon',
    label: 'Maroon',
    description: 'Classic burgundy on warm ivory — elegant & refined',
    swatch: { primary: '#7F1D1D', background: '#FEF7ED' },
  },
  {
    id: 'orange',
    label: 'Orange',
    description: 'Burnt orange on warm white — energetic & inviting',
    swatch: { primary: '#EA580C', background: '#FFFBEB' },
  },
  {
    id: 'darkblue',
    label: 'Dark Blue',
    description: 'Navy on sky white — timeless corporate trust',
    swatch: { primary: '#1E3A8A', background: '#F8FAFC' },
  },
]

interface ThemeState {
  theme: ThemeName
  setTheme: (theme: ThemeName) => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'default',
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'crmmhi-theme' },
  ),
)
