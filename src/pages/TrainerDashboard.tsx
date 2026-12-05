import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import type { Profile } from '../types/database'
import { SEO } from '../components/seo/SEO'
import { Skeleton } from '../components/ui/Skeleton'
import { EmptyState } from '../components/ui/EmptyState'
import { InviteClientModal } from '../components/trainer/InviteClientModal'
import {
  AlertTriangle,
  CheckCircle,
  Shield,
  ArrowRight,
  Settings,
  UserPlus,
  Clock,
  UserCheck,
  UserX,
  ChevronUp,
  ChevronDown,
  Archive,
  Users,
} from 'lucide-react'

export const TrainerDashboard: React.FC = () => {
  const { user, profile } = useAuth()
  const [clients, setClients] = useState<Profile[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [isError, setIsError] = useState<boolean>(false)
  const [isInviteModalOpen, setIsInviteModalOpen] = useState<boolean>(false)
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active')
  const [rosterOrder, setRosterOrder] = useState<string[]>([])

  useEffect(() => {
    if (!user?.id) return
    try {
      const saved = localStorage.getItem(`trainer_roster_order_${user.id}`)
      if (saved) {
        setRosterOrder(JSON.parse(saved))
      }
    } catch (e) {
      console.warn('[TrainerDashboard] Failed to load saved roster order:', e)
    }
  }, [user?.id])

  const fetchRoster = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    setIsError(false)

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select(
          'id, full_name, avatar_url, goals, target_calories, target_protein, target_carbs, target_fats, macro_variance, activity_level, account_status, client_state, updated_at'
        )
        .eq('trainer_id', user.id)
        .order('updated_at', { ascending: false })

      if (error) throw error
      setClients((data as Profile[]) || [])
    } catch (err) {
      console.error('[TrainerDashboard] Roster fetch failed:', err)
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchRoster()
  }, [fetchRoster])

  const deactivatedClients = clients.filter((c) => c.client_state === 'deactivated' || c.account_status === 'inactive')
  const pendingClients = clients.filter((c) => c.account_status === 'pending' && c.client_state !== 'deactivated')
  const activeAndPendingClients = clients.filter((c) => c.client_state !== 'deactivated' && c.account_status !== 'inactive')
  const activeClients = activeAndPendingClients.filter((c) => c.account_status !== 'pending')

  const sortedActiveClients = [...activeAndPendingClients].sort((a, b) => {
    const indexA = rosterOrder.indexOf(a.id)
    const indexB = rosterOrder.indexOf(b.id)
    if (indexA !== -1 && indexB !== -1) return indexA - indexB
    if (indexA !== -1) return -1
    if (indexB !== -1) return 1
    return 0
  })

  const moveClient = (clientId: string, direction: 'up' | 'down') => {
    const currentIndex = sortedActiveClients.findIndex((c) => c.id === clientId)
    if (currentIndex === -1) return
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1
    if (targetIndex < 0 || targetIndex >= sortedActiveClients.length) return

    const newOrder = sortedActiveClients.map((c) => c.id)
    const temp = newOrder[currentIndex]
    newOrder[currentIndex] = newOrder[targetIndex]
    newOrder[targetIndex] = temp

    setRosterOrder(newOrder)
    if (user?.id) {
      try {
        localStorage.setItem(`trainer_roster_order_${user.id}`, JSON.stringify(newOrder))
      } catch (e) {
        console.warn('[TrainerDashboard] Failed to save roster order:', e)
      }
    }
  }


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      <SEO title="Trainer Workstation | MacroStack Dashboard" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <Shield className="w-3 h-3" />
              UK Trainer Workstation & CRM
            </span>
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
            Welcome, Coach {profile?.full_name || user?.email?.split('@')[0]}
          </h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
            Real-time client CRM, onboarding pipeline, and nutrition telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          <button
            type="button"
            onClick={() => setIsInviteModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-zinc-950 transition shadow-sm shrink-0"
          >
            <UserPlus className="w-4 h-4 stroke-[2.5]" />
            <span>Invite Client</span>
          </button>

          <Link
            to="/trainer-dashboard/settings"
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition shadow-sm shrink-0"
          >
            <Settings className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
            <span>Settings</span>
          </Link>
        </div>
      </div>

      {/* CRM Telemetry & Pipeline Metrics */}
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-1">
            <span className="text-xs font-medium">Active Athletes</span>
            <UserCheck className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
          </div>
          {loading ? <Skeleton className="h-8 w-16" /> : <p className="text-2xl font-bold text-zinc-900 dark:text-white">{activeClients.length}</p>}
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-1">
            <span className="text-xs font-medium">Pending Invites</span>
            <Clock className="w-4 h-4 text-amber-500 dark:text-amber-400" />
          </div>
          {loading ? <Skeleton className="h-8 w-16" /> : <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{pendingClients.length}</p>}
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-1">
            <span className="text-xs font-medium">Deactivated</span>
            <UserX className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
          </div>
          {loading ? <Skeleton className="h-8 w-16" /> : <p className="text-2xl font-bold text-zinc-500 dark:text-zinc-400">{deactivatedClients.length}</p>}
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-1">
            <span className="text-xs font-medium">Active Protocol Rate</span>
            <CheckCircle className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
          </div>
          {loading ? (
            <Skeleton className="h-8 w-16" />
          ) : (
            <p className="text-2xl font-bold text-zinc-900 dark:text-white">
              {activeClients.length > 0
                ? `${Math.round((activeClients.filter((c) => c.target_calories).length / activeClients.length) * 100)}%`
                : '100%'}
            </p>
          )}
        </div>
      </div>

      {/* Public Profile Summary & Quick Access */}
      <div className="mt-8 p-5 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-center text-sm shrink-0">
            {(profile?.full_name || user?.email || 'C')[0].toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
                {profile?.full_name || 'Coach Workspace Profile'}
              </h2>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1 mt-0.5">
              {profile?.trainer_bio || 'No public bio configured yet. Customise in Settings & Account Hub.'}
            </p>
          </div>
        </div>

        <Link
          to="/trainer-dashboard/settings"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-white transition shrink-0"
        >
          <Settings className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
          <span>Manage Profile in Settings</span>
        </Link>
      </div>


      {/* Client Roster Table */}
      <div className="mt-8 p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Clients</h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">All registered, invited, and archived clients under your coaching credential.</p>
          </div>
        </div>

        {/* Workspace Isolation Tabs */}
        <div className="flex items-center gap-2 mb-5 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'active'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Active Roster</span>
            <span className="px-1.5 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800 text-[10px] font-mono text-zinc-700 dark:text-zinc-300">
              {sortedActiveClients.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('archived')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'archived'
                ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-700 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Archived / Inactive</span>
            <span className="px-1.5 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800 text-[10px] font-mono text-zinc-700 dark:text-zinc-300">
              {deactivatedClients.length}
            </span>
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full rounded" />
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            title="Failed to load client roster"
            message="An unexpected error occurred while retrieving your roster. Check your network connection or try refreshing the data."
            icon={AlertTriangle}
            onRetry={fetchRoster}
          />
        ) : activeTab === 'active' ? (
          sortedActiveClients.length === 0 ? (
            <EmptyState
              title="Invite your first client"
              message="Generate unique MS-XXXXXX single-use invite codes to securely onboard athletes into your roster."
              icon={UserPlus}
              onRetry={fetchRoster}
            >
              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 transition text-zinc-950 font-bold text-xs shadow-md"
                >
                  <UserPlus className="w-4 h-4 stroke-[2.5]" />
                  <span>Generate Invite Code</span>
                </button>
              </div>
            </EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                    <th className="pb-3 font-medium text-center w-16">Order</th>
                    <th className="pb-3 font-medium">Client Name</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Protocol / Goal</th>
                    <th className="pb-3 font-medium">Daily Target</th>
                    <th className="pb-3 font-medium">Variance</th>
                    <th className="pb-3 font-medium">Last Sync Date</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
                  {sortedActiveClients.map((c, idx) => {
                    const status = c.account_status || 'active'
                    const isPending = status === 'pending'
                    const initials = (c.full_name || 'C')[0].toUpperCase()

                    return (
                      <tr
                        key={c.id}
                        className="hover:bg-zinc-50 dark:hover:bg-zinc-850/50 transition"
                      >
                        <td className="py-3.5 text-center">
                          <div className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveClient(c.id, 'up')}
                              aria-label={`Move ${c.full_name || 'client'} up`}
                              className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-20 disabled:hover:bg-transparent"
                            >
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === sortedActiveClients.length - 1}
                              onClick={() => moveClient(c.id, 'down')}
                              aria-label={`Move ${c.full_name || 'client'} down`}
                              className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-20 disabled:hover:bg-transparent"
                            >
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-7 h-7 rounded-full font-bold flex items-center justify-center text-xs ${
                                isPending
                                  ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                                  : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                              }`}
                            >
                              {initials}
                            </div>
                            <span className="font-semibold text-zinc-900 dark:text-white">
                              {c.full_name || 'Unnamed Client'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5">
                          {isPending ? (
                            <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                              Pending Invite
                            </span>
                          ) : (
                            <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                              Active
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 text-zinc-600 dark:text-zinc-300">
                          {c.goals && c.goals.length > 0 ? c.goals[0] : c.activity_level || 'General Health'}
                        </td>
                        <td className="py-3.5 text-zinc-600 dark:text-zinc-300 font-mono">
                          {c.target_calories ? `${c.target_calories} kcal` : 'Unassigned'}
                        </td>
                        <td className="py-3.5">
                          <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                            ±{c.macro_variance || 5}%
                          </span>
                        </td>
                        <td className="py-3.5 text-zinc-500 dark:text-zinc-400 font-mono text-[11px]">
                          {c.updated_at ? new Date(c.updated_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Pending Sync'}
                        </td>
                        <td className="py-3.5 text-right">
                          {isPending ? (
                            <span className="text-[11px] text-amber-500/80 font-medium">Awaiting Setup</span>
                          ) : (
                            <Link
                              to={`/trainer-dashboard/client/${c.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300"
                            >
                              <span>Command Center</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          )}
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        )) : (
          /* Archived Clients View */
          deactivatedClients.length === 0 ? (
            <EmptyState
              title="No archived clients"
              message="Athletes deactivated via their Command Center will appear here safely isolated from your active workspace."
              icon={Archive}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                    <th className="pb-3 font-medium">Client Name</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Protocol / Goal</th>
                    <th className="pb-3 font-medium">Daily Target</th>
                    <th className="pb-3 font-medium">Variance</th>
                    <th className="pb-3 font-medium">Last Sync Date</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
                  {deactivatedClients.map((c) => {
                    const initials = (c.full_name || 'C')[0].toUpperCase()

                    return (
                      <tr
                        key={c.id}
                        className="opacity-60 hover:opacity-100 bg-zinc-50/50 dark:bg-zinc-900/30 transition"
                      >
                        <td className="py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full font-bold flex items-center justify-center text-xs bg-zinc-200 dark:bg-zinc-800 text-zinc-500">
                              {initials}
                            </div>
                            <span className="font-semibold text-zinc-500 line-through">
                              {c.full_name || 'Unnamed Client'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5">
                          <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border border-zinc-200 dark:border-zinc-700">
                            Inactive / Deactivated
                          </span>
                        </td>
                        <td className="py-3.5 text-zinc-500">
                          {c.goals && c.goals.length > 0 ? c.goals[0] : c.activity_level || 'General Health'}
                        </td>
                        <td className="py-3.5 text-zinc-500 font-mono">
                          {c.target_calories ? `${c.target_calories} kcal` : 'Unassigned'}
                        </td>
                        <td className="py-3.5">
                          <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                            ±{c.macro_variance || 5}%
                          </span>
                        </td>
                        <td className="py-3.5 text-zinc-500 font-mono text-[11px]">
                          {c.updated_at ? new Date(c.updated_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Pending Sync'}
                        </td>
                        <td className="py-3.5 text-right">
                          <Link
                            to={`/trainer-dashboard/client/${c.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-400 hover:text-zinc-200"
                          >
                            <span>Manage / Reactivate</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>

      <InviteClientModal
        isOpen={isInviteModalOpen}
        onClose={() => {
          setIsInviteModalOpen(false)
          fetchRoster()
        }}
      />
    </div>
  )
}
