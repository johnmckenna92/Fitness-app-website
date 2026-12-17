import React, { useState } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme, type ResolvedTheme } from '../../hooks/useTheme'
import {
  Activity,
  Users,
  Target,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Shield,
  Settings,
  ShoppingBag,
  LifeBuoy,
  Utensils,
  Sun,
  Moon,
  Contrast,
} from 'lucide-react'

const COMPACT_THEMES: { id: ResolvedTheme; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'obsidian-dark', label: 'Obsidian', icon: Moon },
  { id: 'high-contrast', label: 'Contrast', icon: Contrast },
]

export const DashboardLayout: React.FC = () => {
  const { user, profile, role, signOut } = useAuth()
  const { resolvedTheme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()

  const trainerLinks = [
    { l: 'Clients', p: '/roster', i: Users, match: (path: string) => path === '/roster' || path.startsWith('/client/') },
    { l: 'Meal Templates', p: '/meal-templates', i: Utensils, match: (path: string) => path.startsWith('/meal-templates') },
    { l: 'Licences & Features', p: '/add-ons', i: ShoppingBag, match: (path: string) => path.startsWith('/add-ons') },
    { l: 'Support', p: '/support', i: LifeBuoy, match: (path: string) => path.startsWith('/support') },
    ...(profile?.is_super_admin === true
      ? [{ l: 'Platform Admin', p: '/admin', i: Shield, match: (path: string) => path.startsWith('/admin') }]
      : []),
    { l: 'Settings', p: '/trainer-dashboard/settings', i: Settings, match: (path: string) => path === '/trainer-dashboard/settings' },
  ]

  const links =
    role === 'trainer'
      ? trainerLinks
      : [
          { l: 'Active Targets', p: '/client-dashboard', i: Target, match: (path: string) => path.startsWith('/client-dashboard') },
          { l: 'Support', p: '/support', i: LifeBuoy, match: (path: string) => path.startsWith('/support') },
        ]

  const logout = async () => {
    await signOut()
    nav('/login')
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col md:flex-row transition-colors">
      {/* Mobile Topbar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-surface border-b border-hairline">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center text-on-accent font-bold">
            <Activity className="w-4 h-4 stroke-[2.5]" />
          </div>
          <span className="font-bold text-sm tracking-tight text-ink">
            MACRO<span className="text-accent-text">STACK</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation menu"
          className="p-1.5 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface-subtle transition"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-surface border-r border-hairline h-full flex flex-col justify-between p-4 z-10">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-hairline">
                <span className="font-bold text-sm text-ink">
                  MACRO<span className="text-accent-text">STACK</span>
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1 rounded-lg text-ink-secondary hover:text-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="space-y-1">
                {links.map((item) => {
                  const Icon = item.i
                  const active = item.match ? item.match(loc.pathname) : loc.pathname === item.p
                  return (
                    <Link
                      key={item.p}
                      to={item.p}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                        active
                          ? 'bg-accent-soft text-accent-text border border-accent-border'
                          : 'text-ink-secondary hover:text-ink hover:bg-surface-subtle'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.l}</span>
                    </Link>
                  )
                })}
                <Link
                  to="/"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-ink-secondary hover:text-ink hover:bg-surface-subtle"
                >
                  <span>Marketing Site</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </nav>
            </div>

            <div className="space-y-3 pt-4 border-t border-hairline">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-surface-subtle border border-hairline">
                {COMPACT_THEMES.map((t) => {
                  const Icon = t.icon
                  const isActive = resolvedTheme === t.id
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(t.id)}
                      className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-[10px] font-semibold transition ${
                        isActive
                          ? 'bg-surface text-accent-text border border-hairline'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{t.label}</span>
                    </button>
                  )
                })}
              </div>
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-hairline text-xs font-semibold text-rose-500 hover:bg-surface-subtle transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar (240px Matte Rail) */}
      <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-hairline bg-surface sticky top-0 h-screen select-none transition-colors">
        <div className="px-5 py-5 border-b border-hairline">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-on-accent font-bold">
              <Activity className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <span className="font-bold text-sm tracking-tight text-ink block">
                MACRO<span className="text-accent-text">STACK</span>
              </span>
              <span className="text-[10px] uppercase font-mono text-ink-muted block">Portal Workstation</span>
            </div>
          </Link>
        </div>

        <div className="px-5 py-2.5 bg-surface-subtle border-b border-hairline flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-ink-secondary">
            <Shield className="w-3.5 h-3.5 text-accent-text" />
            <span className="capitalize font-medium">{role || 'User'}</span>
          </div>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-accent-soft text-accent-text border border-accent-border">
            LIVE
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted px-3 pb-1.5">
            Workspace
          </div>
          {links.map((item) => {
            const Icon = item.i
            const active = item.match ? item.match(loc.pathname) : loc.pathname === item.p
            return (
              <Link
                key={item.p}
                to={item.p}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                  active
                    ? 'bg-accent-soft text-accent-text border border-accent-border'
                    : 'text-ink-secondary hover:text-ink hover:bg-surface-subtle border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.l}</span>
              </Link>
            )
          })}
          <div className="pt-5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted px-3 pb-1.5">
            Links
          </div>
          <Link
            to="/"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-ink-secondary hover:text-ink hover:bg-surface-subtle transition"
          >
            <span>Marketing Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </nav>

        <div className="p-3 border-t border-hairline space-y-2.5">
          <div
            role="group"
            aria-label="Interface theme"
            className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-surface-subtle border border-hairline"
          >
            {COMPACT_THEMES.map((t) => {
              const Icon = t.icon
              const isActive = resolvedTheme === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  title={`${t.label} theme`}
                  className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-[10px] font-semibold transition ${
                    isActive
                      ? 'bg-surface text-accent-text border border-hairline'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{t.label}</span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center justify-between gap-2.5 p-2 rounded-lg bg-surface-subtle border border-hairline">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-accent-soft border border-accent-border text-accent-text font-bold flex items-center justify-center text-xs shrink-0">
                {(profile?.full_name || user?.email || 'U')[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink truncate">
                  {profile?.full_name || user?.email?.split('@')[0]}
                </p>
                <p className="text-[10px] text-ink-muted truncate font-mono">{user?.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              className="p-1.5 rounded-lg text-ink-muted hover:text-rose-500 hover:bg-surface transition"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-h-screen overflow-y-auto bg-canvas transition-colors">
        <Outlet />
      </main>
    </div>
  )
}
