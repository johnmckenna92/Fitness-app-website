import React, { useEffect, useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { Loader2, ShieldAlert, Lock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { AccountSuspendedView } from './AccountSuspendedView'

interface AdminRouteProps {
  children: React.ReactNode
}

const REQUIRE_ADMIN_MFA = import.meta.env.VITE_REQUIRE_ADMIN_MFA === 'true'

export const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { user, profile, loading, isBanned } = useAuth()
  const [mfaChecking, setMfaChecking] = useState<boolean>(REQUIRE_ADMIN_MFA)
  const [mfaVerified, setMfaVerified] = useState<boolean>(!REQUIRE_ADMIN_MFA)

  useEffect(() => {
    let active = true

    if (!REQUIRE_ADMIN_MFA) {
      setMfaChecking(false)
      setMfaVerified(true)
      return
    }

    if (loading || !user || profile?.is_super_admin !== true) {
      setMfaChecking(false)
      return
    }

    setMfaChecking(true)
    supabase.auth.mfa
      .getAuthenticatorAssuranceLevel()
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          console.error('[AdminRoute] MFA check error:', error.message)
          setMfaVerified(false)
        } else {
          setMfaVerified(data?.currentLevel === 'aal2')
        }
      })
      .catch((err) => {
        console.error('[AdminRoute] Unexpected MFA check error:', err)
        if (active) setMfaVerified(false)
      })
      .finally(() => {
        if (active) setMfaChecking(false)
      })

    return () => {
      active = false
    }
  }, [user, profile?.is_super_admin, loading])

  if (loading || mfaChecking) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center text-zinc-500 dark:text-zinc-400">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-4" />
        <p className="text-sm font-medium tracking-wide">Verifying administrative clearance...</p>
      </div>
    )
  }

  if (user && isBanned) {
    sessionStorage.removeItem('macrostack_checkout_intent')
    return <AccountSuspendedView />
  }

  if (!user || profile?.is_super_admin !== true) {
    return <Navigate to="/" replace />
  }

  if (REQUIRE_ADMIN_MFA && !mfaVerified) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center space-y-5 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500">
            <Lock className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-lg font-bold text-zinc-900 dark:text-white">
              Two-Factor Authentication Required
            </h1>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Platform control plane access requires an elevated assurance level (AAL2). Please complete multi-factor verification in your security settings before proceeding.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              to="/trainer-dashboard/settings"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors"
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Security Settings</span>
            </Link>
            <Link
              to="/"
              className="inline-flex items-center rounded-xl border border-zinc-200 dark:border-zinc-800 px-4 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
