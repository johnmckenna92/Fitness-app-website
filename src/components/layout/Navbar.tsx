import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Activity, Menu, X, ArrowRight, User, LogOut } from 'lucide-react'

export const Navbar: React.FC = () => {
  const { user, profile, role, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const handlePortalRedirect = () => {
    navigate(role === 'trainer' ? '/trainer-dashboard' : '/client-dashboard')
  }

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-zinc-950/90 border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-zinc-950 font-bold">
              <Activity className="w-5 h-5 text-zinc-950 stroke-[2.5]" />
            </div>
            <div>
              <span className="font-bold text-sm tracking-tight text-white">
                MACRO<span className="text-emerald-400">STACK</span>
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-300">
            <Link to="/" className="hover:text-white transition">Platform</Link>
            <a href="/#features" className="hover:text-white transition">Features</a>
            <Link to="/pricing" className="hover:text-white transition">Pricing</Link>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={handlePortalRedirect}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-md transition"
                >
                  <span>Go to Portal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-2 pl-2 border-l border-zinc-800 text-xs text-zinc-400">
                  <span className="flex items-center gap-1 text-zinc-200">
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                    {profile?.full_name || user.email?.split('@')[0]}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-zinc-850 text-[10px] uppercase font-bold text-emerald-400">
                    {role || 'client'}
                  </span>
                  <button
                    onClick={() => signOut().then(() => navigate('/'))}
                    title="Sign Out"
                    className="p-1 hover:text-zinc-200 hover:bg-zinc-800 rounded transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Link to="/login" className="px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white">
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-md"
                >
                  <span>Start Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>

          <div className="flex md:hidden">
            <button onClick={() => setOpen(!open)} className="p-1.5 text-zinc-400">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-b border-zinc-800 bg-zinc-950 px-4 py-4 space-y-3">
          <Link to="/" onClick={() => setOpen(false)} className="block text-sm text-zinc-300">Platform</Link>
          <a href="/#features" onClick={() => setOpen(false)} className="block text-sm text-zinc-300">Features</a>
          <Link to="/pricing" onClick={() => setOpen(false)} className="block text-sm text-zinc-300">Pricing</Link>
          <div className="pt-2 border-t border-zinc-800">
            {user ? (
              <button
                onClick={() => { setOpen(false); handlePortalRedirect(); }}
                className="w-full py-2 bg-emerald-400 text-zinc-950 text-xs font-semibold rounded"
              >
                Go to Portal ({role || 'client'})
              </button>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 text-center py-2 border border-zinc-800 text-xs text-zinc-200 rounded">
                  Login
                </Link>
                <Link to="/signup" onClick={() => setOpen(false)} className="flex-1 text-center py-2 bg-emerald-400 text-zinc-950 text-xs font-semibold rounded">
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
