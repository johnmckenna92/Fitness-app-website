import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loader2 } from 'lucide-react'
import { AccountSuspendedView } from '../components/auth/AccountSuspendedView'

export const PortalRedirect: React.FC = () => {
  const { user, role, loading, isBanned } = useAuth()

  if (!loading && user && isBanned) {
    sessionStorage.removeItem('macrostack_checkout_intent')
    return <AccountSuspendedView />
  }

  // Strict interception guard: If checkout intent is pending, stand down and return early
  if (sessionStorage.getItem('macrostack_checkout_intent')) {
    console.warn('[PortalRedirect] Stand down: pending macrostack_checkout_intent detected in sessionStorage.')
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-zinc-400">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-3" />
        <p className="text-xs">Securing checkout handoff...</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-zinc-400">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-3" />
        <p className="text-xs">Routing to your workspace...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (role === 'trainer') {
    return <Navigate to="/trainer-dashboard" replace />
  }

  return <Navigate to="/client-dashboard" replace />
}
