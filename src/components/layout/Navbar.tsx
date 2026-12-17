import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme, type ResolvedTheme } from '../../hooks/useTheme'
import { Activity, Menu, X, ArrowRight, User, LogOut, Sun, Moon, Contrast } from 'lucide-react'

const THEME_CYCLE: { id: ResolvedTheme; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'obsidian-dark', label: 'Obsidian Dark', icon: Moon },
  { id: 'high-contrast', label: 'High Contrast', icon: Contrast },
]

export const Navbar: React.FC = () => {
  const { user, profile, role, signOut } = useAuth()
  const { resolvedTheme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const handlePortalRedirect = () => {
    navigate(role === 'trainer' ? '/roster' : '/client-dashboard')
  }

  const cycleTheme = () => {
    const currentIndex = THEME_CYCLE.findIndex((item) => item.id === resolvedTheme)
    const next = THEME_CYCLE[(currentIndex + 1) % THEME_CYCLE.length]
    setTheme(next.id)
  }

  const currentThemeMeta = THEME_CYCLE.find((item) => item.id === resolvedTheme) || THEME_CYCLE[1]
  const ThemeIcon = currentThemeMeta.icon

  return (
    <header className="sticky top-0 z-50 w-full bg-surface border-b border-hairline transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-on-accent font-bold">
              <Activity className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <span className="font-bold text-sm tracking-tight text-ink">
                MACRO<span className="text-accent-text">STACK</span>
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-ink-secondary">
            <Link to="/" className="hover:text-ink transition">Platform</Link>
            <a href="/#features" className="hover:text-ink transition">Features</a>
            <Link to="/pricing" className="hover:text-ink transition">Pricing</Link>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <button
              type="button"
              onClick={cycleTheme}
              title={`Theme: ${currentThemeMeta.label} (click to switch)`}
              aria-label={`Current theme ${currentThemeMeta.label}, click to switch`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-hairline bg-surface-subtle text-xs font-medium text-ink-secondary hover:text-ink hover:border-strong transition"
            >
              <ThemeIcon className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{currentThemeMeta.label}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePortalRedirect}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-on-accent bg-accent hover:bg-accent-hover rounded-lg transition"
                >
                  <span>Go to Portal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-2 pl-2.5 border-l border-hairline text-xs text-ink-secondary">
                  <span className="flex items-center gap-1 text-ink">
                    <User className="w-3.5 h-3.5 text-accent-text" />
                    {profile?.full_name || user.email?.split('@')[0]}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-surface-subtle border border-hairline text-[10px] uppercase font-bold text-accent-text">
                    {role || 'client'}
                  </span>
                  <button
                    type="button"
                    onClick={() => signOut().then(() => navigate('/'))}
                    title="Sign Out"
                    className="p-1.5 hover:text-ink hover:bg-surface-subtle rounded-lg transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Link to="/login" className="px-3 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink transition">
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-on-accent bg-accent hover:bg-accent-hover rounded-lg transition"
                >
                  <span>Start Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`Switch theme (current ${currentThemeMeta.label})`}
              className="p-1.5 rounded-lg border border-hairline bg-surface-subtle text-ink-secondary hover:text-ink"
            >
              <ThemeIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
              className="p-1.5 text-ink-secondary hover:text-ink"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-b border-hairline bg-surface px-4 py-4 space-y-3">
          <Link to="/" onClick={() => setOpen(false)} className="block text-sm text-ink-secondary hover:text-ink">Platform</Link>
          <a href="/#features" onClick={() => setOpen(false)} className="block text-sm text-ink-secondary hover:text-ink">Features</a>
          <Link to="/pricing" onClick={() => setOpen(false)} className="block text-sm text-ink-secondary hover:text-ink">Pricing</Link>
          <div className="pt-2 border-t border-hairline">
            {user ? (
              <button
                type="button"
                onClick={() => { setOpen(false); handlePortalRedirect(); }}
                className="w-full py-2 bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold rounded-lg"
              >
                Go to Portal ({role || 'client'})
              </button>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 text-center py-2 border border-hairline bg-surface-subtle text-xs text-ink rounded-lg">
                  Login
                </Link>
                <Link to="/signup" onClick={() => setOpen(false)} className="flex-1 text-center py-2 bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold rounded-lg">
                  Start Free
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
