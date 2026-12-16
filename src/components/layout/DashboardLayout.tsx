import React, { useState } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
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
} from 'lucide-react'

export const DashboardLayout: React.FC = () => {
  const { user, profile, role, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()

  const trainerLinks = [
    { l: 'Clients', p: '/roster', i: Users, match: (path: string) => path === '/roster' || path.startsWith('/client/') },
    { l: 'Meal Templates', p: '/meal-templates', i: Utensils, match: (path: string) => path.startsWith('/meal-templates') },
    { l: 'Licenses & Features', p: '/add-ons', i: ShoppingBag, match: (path: string) => path.startsWith('/add-ons') },
    { l: 'Support', p: '/support', i: LifeBuoy, match: (path: string) => path.startsWith('/support') },
    ...(profile?.is_super_admin === true
      ? [{ l: 'Platform Admin', p: '/admin', i: Shield, match: (path: string) => path.startsWith('/admin') }]
      : []),
    { l: 'Settings & Hub', p: '/trainer-dashboard/settings', i: Settings, match: (path: string) => path === '/trainer-dashboard/settings' },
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
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col md:flex-row transition-colors">
      {/* Mobile Topbar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-emerald-500 flex items-center justify-center text-zinc-950 font-bold">
            <Activity className="w-4 h-4 stroke-[2.5]" />
          </div>
          <span className="font-bold text-sm text-zinc-900 dark:text-white">MACRO<span className="text-emerald-500 dark:text-emerald-400">STACK</span></span>
        </div>
        <button onClick={() => setOpen(!open)} className="p-1 text-zinc-500 dark:text-zinc-400">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
          {links.map((item) => (
            <Link key={item.p} to={item.p} onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-700 dark:text-zinc-300">
              <item.i className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
              <span>{item.l}</span>
            </Link>
          ))}
          <Link to="/" onClick={() => setOpen(false)} className="flex items-center justify-between px-3 py-2 text-sm text-zinc-500 dark:text-zinc-400">
            <span>Marketing Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button onClick={logout} className="w-full text-left px-3 py-2 text-sm text-rose-500">Sign Out</button>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 sticky top-0 h-screen select-none transition-colors">
        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-zinc-950 font-bold">
              <Activity className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <span className="font-bold text-sm text-zinc-900 dark:text-white block">MACRO<span className="text-emerald-500 dark:text-emerald-400">STACK</span></span>
              <span className="text-[10px] uppercase font-mono text-zinc-500 dark:text-zinc-400 block">Portal Workstation</span>
            </div>
          </Link>
        </div>

        <div className="px-6 py-2.5 bg-zinc-50 dark:bg-zinc-900/40 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
            <Shield className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
            <span className="capitalize">{role || 'User'}</span>
          </div>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">LIVE</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 px-3 pb-2">Workspace</div>
          {links.map((item) => {
            const Icon = item.i
            const active = item.match ? item.match(loc.pathname) : loc.pathname === item.p
            return (
              <Link
                key={item.p}
                to={item.p}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition ${
                  active
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900/80'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.l}</span>
              </Link>
            )
          })}
          <div className="pt-6 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 px-3 pb-2">Links</div>
          <Link to="/" className="flex items-center justify-between px-3.5 py-2 rounded-lg text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900/80">
            <span>Marketing Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </nav>

        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-center text-xs shrink-0">
                {(profile?.full_name || user?.email || 'U')[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{profile?.full_name || user?.email?.split('@')[0]}</p>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate font-mono">{user?.email}</p>
              </div>
            </div>
            <button onClick={logout} title="Sign Out" className="p-1.5 rounded text-zinc-400 hover:text-rose-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-h-screen overflow-y-auto bg-zinc-50 dark:bg-zinc-950 transition-colors">
        <Outlet />
      </main>
    </div>
  )
}
