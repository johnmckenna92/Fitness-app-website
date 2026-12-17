import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Loader2 } from 'lucide-react'
import { AccountSuspendedView } from './AccountSuspendedView'

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: string[]
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, role, loading, isBanned } = useAuth()
  const location = useLocation()

  if (!loading && user && isBanned) {
    sessionStorage.removeItem('macrostack_checkout_intent')
    return <AccountSuspendedView />
  }

  // Strict interception guard: If checkout intent is pending, stand down and return early
  if (sessionStorage.getItem('macrostack_checkout_intent')) {
    console.warn('[ProtectedRoute] Stand down: pending macrostack_checkout_intent detected in sessionStorage.')
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center text-ink-secondary">
        <Loader2 className="w-8 h-8 animate-spin text-accent-text mb-4" />
        <p className="text-sm font-medium tracking-wide">Securing checkout handoff...</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center text-ink-secondary">
        <Loader2 className="w-8 h-8 animate-spin text-accent-text mb-4" />
        <p className="text-sm font-medium tracking-wide">Authenticating session...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    // If user's role does not match this route, route them to their designated dashboard
    if (role === 'trainer') {
      return <Navigate to="/trainer-dashboard" replace />
    }
    return <Navigate to="/client-dashboard" replace />
  }

  return <>{children}</>
}
