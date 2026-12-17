import { useState, useEffect, useCallback } from 'react'

export type ThemeMode = 'light' | 'obsidian-dark' | 'high-contrast' | 'system'
export type ResolvedTheme = 'light' | 'obsidian-dark' | 'high-contrast'

const STORAGE_KEY = 'macrostack_theme'
const EVENT_NAME = 'macrostack_theme_change'

function normaliseTheme(value: string | null): ThemeMode {
  if (value === 'dark') return 'obsidian-dark'
  if (value === 'light' || value === 'obsidian-dark' || value === 'high-contrast' || value === 'system') {
    return value
  }
  return 'obsidian-dark'
}

export function resolveThemeMode(currentTheme: ThemeMode): ResolvedTheme {
  if (currentTheme === 'system') {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'obsidian-dark'
    }
    return 'light'
  }
  return currentTheme
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'obsidian-dark'
  const raw = localStorage.getItem(STORAGE_KEY)
  const normalised = normaliseTheme(raw)
  if (raw === 'dark') {
    try {
      localStorage.setItem(STORAGE_KEY, normalised)
    } catch {
      // ignore storage write errors
    }
  }
  return normalised
}

function applyThemeToDOM(currentTheme: ThemeMode): ResolvedTheme {
  const resolved = resolveThemeMode(currentTheme)
  if (typeof window === 'undefined') return resolved

  const root = document.documentElement
  root.setAttribute('data-theme', resolved)

  if (resolved === 'light') {
    root.classList.remove('dark')
    root.classList.add('light')
  } else {
    root.classList.add('dark')
    root.classList.remove('light')
  }

  return resolved
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme)
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => resolveThemeMode(getInitialTheme()))

  useEffect(() => {
    const handleSync = (e: Event) => {
      const customEvent = e as CustomEvent<ThemeMode>
      if (customEvent.detail && customEvent.detail !== theme) {
        setThemeState(customEvent.detail)
        setResolvedTheme(applyThemeToDOM(customEvent.detail))
      }
    }

    window.addEventListener(EVENT_NAME, handleSync)
    return () => window.removeEventListener(EVENT_NAME, handleSync)
  }, [theme])

  useEffect(() => {
    setResolvedTheme(applyThemeToDOM(theme))

    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // ignore storage write errors
    }

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      const handleChange = () => setResolvedTheme(applyThemeToDOM('system'))
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }
  }, [theme])

  const setTheme = useCallback((newTheme: ThemeMode) => {
    setThemeState(newTheme)
    setResolvedTheme(applyThemeToDOM(newTheme))
    try {
      localStorage.setItem(STORAGE_KEY, newTheme)
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: newTheme }))
  }, [])

  return { theme, resolvedTheme, setTheme }
}

