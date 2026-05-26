import { useEffect } from 'react'
import { useThemeStore } from '@/store/useThemeStore'

/**
 * Applies the active theme to the <html> element so that CSS variables
 * defined in index.css against [data-theme="..."] take effect globally.
 * Also toggles the `dark` class for compatibility with `@custom-variant dark`.
 */
export function useThemeSync() {
  const theme = useThemeStore((s) => s.theme)

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-theme', theme)
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [theme])
}
