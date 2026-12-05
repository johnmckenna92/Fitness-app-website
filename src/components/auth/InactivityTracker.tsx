import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useIdleTimeout } from '../../hooks/useIdleTimeout'
import { AlertTriangle, Clock } from 'lucide-react'

export const InactivityTracker: React.FC = () => {
  const { session, signOut } = useAuth()
  const navigate = useNavigate()

  const handleTimeout = async () => {
    try {
      // Execute sign-out and flush state
      await signOut()
      // Redirect to login page with reason=timeout
      navigate('/login?reason=timeout', { replace: true })
    } catch (err) {
      console.error('[InactivityTracker] Sign out error on idle timeout:', err)
      navigate('/login?reason=timeout', { replace: true })
    }
  }

  const { isWarning, resetTimer } = useIdleTimeout({
    timeoutMs: 30 * 60 * 1000, // 30 minutes
    warningMs: 28 * 60 * 1000, // 28 minutes
    onTimeout: handleTimeout,
    isActive: !!session,
  })

  if (!isWarning) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md p-6 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl text-zinc-100 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-base text-white">Session Inactivity Warning</h3>
            <p className="text-xs text-zinc-400">Security timeout in progress</p>
          </div>
        </div>

        <p className="text-sm text-zinc-300 leading-relaxed">
          Your session will expire in <span className="font-semibold text-amber-400">2 minutes</span> due to inactivity. To safeguard confidential client data, you will be automatically signed out.
        </p>

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={resetTimer}
            className="w-full sm:w-auto px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex items-center justify-center gap-1.5 transition shadow-sm"
          >
            <Clock className="w-4 h-4" />
            Keep Me Signed In
          </button>
        </div>
      </div>
    </div>
  )
}
