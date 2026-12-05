import { useState, useEffect, useCallback } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'macrostack_theme'
const EVENT_NAME = 'macrostack_theme_change'

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark'
  const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null
  if (saved === 'light' || saved === 'dark' || saved === 'system') {
    return saved
  }
  return 'dark'
}

function applyThemeToDOM(currentTheme: ThemeMode) {
  if (typeof window === 'undefined') return
  const root = document.documentElement
  const isDark =
    currentTheme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : currentTheme === 'dark'

  if (isDark) {
    root.classList.add('dark')
    root.classList.remove('light')
  } else {
    root.classList.remove('dark')
    root.classList.add('light')
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme)

  // Listen for sync events across components in the same tab
  useEffect(() => {
    const handleSync = (e: Event) => {
      const customEvent = e as CustomEvent<ThemeMode>
      if (customEvent.detail && customEvent.detail !== theme) {
        setThemeState(customEvent.detail)
      }
    }

    window.addEventListener(EVENT_NAME, handleSync)
    return () => window.removeEventListener(EVENT_NAME, handleSync)
  }, [theme])

  // Apply theme to DOM and setup system preference listener
  useEffect(() => {
    applyThemeToDOM(theme)

    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // ignore storage write errors
    }

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      const handleChange = () => applyThemeToDOM('system')
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }
  }, [theme])

  const setTheme = useCallback((newTheme: ThemeMode) => {
    setThemeState(newTheme)
    applyThemeToDOM(newTheme)
    try {
      localStorage.setItem(STORAGE_KEY, newTheme)
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: newTheme }))
  }, [])

  return { theme, setTheme }
}

