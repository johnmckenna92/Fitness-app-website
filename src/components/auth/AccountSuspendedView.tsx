import React, { useState } from 'react'
import { LogOut, ShieldAlert, Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export const AccountSuspendedView: React.FC = () => {
  const { profile, signOut } = useAuth()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await signOut()
    } catch (err) {
      console.error('[AccountSuspendedView] Sign out error:', err)
      setSigningOut(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950 flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center space-y-5 shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
          <ShieldAlert className="h-6 w-6" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-white tracking-tight">
            Account Suspended
          </h1>
          <p className="text-xs leading-relaxed text-zinc-400">
            Your MacroStack account has been suspended and access to your workspace is currently restricted. Please sign out below.
          </p>
        </div>

        {profile?.banned_reason && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400 mb-1">
              Suspension Notice
            </p>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {profile.banned_reason}
            </p>
          </div>
        )}

        <div className="pt-2">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-colors disabled:opacity-50"
          >
            {signingOut ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing Out...</span>
              </>
            ) : (
              <>
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
