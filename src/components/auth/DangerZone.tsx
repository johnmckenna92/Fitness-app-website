import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { AlertTriangle, Trash2, ShieldAlert, CheckCircle2, Clock, Users } from 'lucide-react'

export const DangerZone: React.FC = () => {
  const { user, role, signOut } = useAuth()
  const navigate = useNavigate()
  const [showConfirm, setShowConfirm] = useState(false)
  const [confirmationInput, setConfirmationInput] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [activeClientsCount, setActiveClientsCount] = useState<number | null>(null)
  const [isLoadingCount, setIsLoadingCount] = useState<boolean>(role === 'trainer')

  useEffect(() => {
    let active = true
    const checkRoster = async () => {
      if (!user?.id || role !== 'trainer') {
        if (active) {
          setActiveClientsCount(0)
          setIsLoadingCount(false)
        }
        return
      }
      try {
        const { count } = await supabase
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('trainer_id', user.id)
        if (active) setActiveClientsCount(count ?? 0)
      } catch (err) {
        console.error('[DangerZone] Client count query failed:', err)
        if (active) setActiveClientsCount(0)
      } finally {
        if (active) setIsLoadingCount(false)
      }
    }
    checkRoster()
    return () => { active = false }
  }, [user?.id, role])

  const userEmail = user?.email || ''
  const isConfirmed = confirmationInput.trim() === 'DELETE' || (userEmail && confirmationInput.trim().toLowerCase() === userEmail.toLowerCase())
  const hasActiveClients = role === 'trainer' && (activeClientsCount !== null && activeClientsCount > 0)

  const handleDeleteAccount = async () => {
    if (hasActiveClients || !isConfirmed || !user?.id) return
    setIsDeleting(true)
    setError(null)
    setSuccessMessage(null)

    try {
      // 3-day grace period: timestamp exactly 3 days from now
      const scheduledDeletionDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
      const deletedAtIso = scheduledDeletionDate.toISOString()

      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          account_status: 'pending_deletion',
          deleted_at: deletedAtIso,
        })
        .eq('id', user.id)

      if (updateError) throw updateError

      setSuccessMessage(
        `Account scheduled for deletion in 3 days (${scheduledDeletionDate.toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        })}). Logging you out...`
      )
      setIsDeleting(false)

      setTimeout(async () => {
        await signOut()
        navigate('/login')
      }, 3000)
    } catch (err: unknown) {
      console.error('[DangerZone] Failed to schedule account deletion:', err)
      setError(err instanceof Error ? err.message : 'Failed to schedule account deletion. Please try again.')
      setIsDeleting(false)
    }
  }

  return (
    <div className="rounded-xl border border-rose-300 dark:border-rose-900/40 bg-rose-50/40 dark:bg-zinc-950 p-6 transition-colors">
      <div className="flex items-center gap-2 mb-2">
        <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-500" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-rose-600 dark:text-rose-500">
          Danger Zone
        </h3>
      </div>
      <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-5">
        Once requested, your account will enter a mandatory 3-day scheduled deletion grace period before permanent removal.
      </p>

      {hasActiveClients && (
        <div className="mb-5 p-4 rounded-xl bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/30 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <span>Account Deletion Blocked</span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-500/20 text-amber-900 dark:text-amber-200">
                <Users className="w-3 h-3" />
                {activeClientsCount} Active {activeClientsCount === 1 ? 'Client' : 'Clients'}
              </span>
            </h4>
            <p className="text-xs text-amber-800 dark:text-amber-200/90 mt-1">
              You have <strong className="font-semibold">{activeClientsCount}</strong> active {activeClientsCount === 1 ? 'client' : 'clients'}. You must remove or reassign all clients before deleting your workspace.
            </p>
          </div>
        </div>
      )}

      {hasActiveClients ? (
        <button
          type="button"
          disabled
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-200 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600 text-xs font-semibold cursor-not-allowed select-none"
        >
          <Trash2 className="w-4 h-4 text-zinc-400 dark:text-zinc-600" />
          <span>Delete Account</span>
        </button>
      ) : !showConfirm ? (
        <button
          type="button"
          disabled={isLoadingCount}
          onClick={() => setShowConfirm(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 text-xs font-semibold transition"
        >
          <Trash2 className="w-4 h-4" />
          <span>{isLoadingCount ? 'Verifying workspace...' : 'Delete Account'}</span>
        </button>
      ) : (
        <div className="p-4 rounded-lg bg-rose-100/60 dark:bg-rose-950/20 border border-rose-300 dark:border-rose-900/50 space-y-3">
          <p className="text-xs text-zinc-700 dark:text-zinc-300">
            Please type <span className="font-mono font-bold text-rose-600 dark:text-rose-400">DELETE</span> or your email (<span className="font-mono text-zinc-800 dark:text-zinc-200">{userEmail}</span>) to confirm account deletion:
          </p>
          <input
            type="text"
            value={confirmationInput}
            onChange={(e) => setConfirmationInput(e.target.value)}
            disabled={isDeleting || !!successMessage}
            placeholder="Type DELETE or email"
            className="w-full max-w-md px-3.5 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white text-xs focus:outline-none focus:border-rose-500 disabled:opacity-50"
          />

          {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

          {successMessage && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs animate-in fade-in duration-200">
              <Clock className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div>
                <span className="font-semibold block text-amber-900 dark:text-amber-300">Deletion Scheduled</span>
                <p className="mt-0.5 text-zinc-700 dark:text-zinc-300">{successMessage}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              disabled={!isConfirmed || isDeleting || !!successMessage}
              onClick={handleDeleteAccount}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                isConfirmed && !isDeleting && !successMessage
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 cursor-not-allowed'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isDeleting ? 'Scheduling...' : 'Schedule Account Deletion (3 Days)'}</span>
            </button>
            <button
              type="button"
              disabled={isDeleting || !!successMessage}
              onClick={() => {
                setShowConfirm(false)
                setConfirmationInput('')
                setError(null)
              }}
              className="px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs font-semibold border border-zinc-300 dark:border-zinc-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Themed Toast Confirmation */}
      {successMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-zinc-900 text-white border border-zinc-700 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span className="text-xs font-medium text-zinc-100">{successMessage}</span>
        </div>
      )}
    </div>
  )
}
