import React, { useEffect, useState, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Profile, DailyLog } from '../types/database'
import { SEO } from '../components/seo/SEO'
import { Skeleton } from '../components/ui/Skeleton'
import { EmptyState } from '../components/ui/EmptyState'
import { ArrowLeft, Flame, Dumbbell, Wheat, Droplet, Clock, ShieldCheck, AlertCircle, UserX, Sliders, CheckCircle2 } from 'lucide-react'
import { PerformanceTelemetry, type DayTelemetry } from '../components/trainer/PerformanceTelemetry'
import { PrescribedPlanUpload } from '../components/trainer/PrescribedPlanUpload'
import { AdjustTargetsModal } from '../components/trainer/AdjustTargetsModal'

const toLocalDateKey = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const ClientOverview: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>()
  const navigate = useNavigate()
  const [client, setClient] = useState<Profile | null>(null)
  const [recentLogs, setRecentLogs] = useState<DailyLog[]>([])
  const [telemetryData, setTelemetryData] = useState<DayTelemetry[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [loadingTelemetry, setLoadingTelemetry] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [deactivating, setDeactivating] = useState<boolean>(false)
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState<boolean>(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    if (!clientId) return
    try {
      const { data: pData, error: pErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', clientId)
        .single()
      if (pErr) throw pErr

      // Fetch logs over the past 14 days
      const fourteenDaysAgo = new Date()
      fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13)
      fourteenDaysAgo.setHours(0, 0, 0, 0)

      const { data: lData, error: lErr } = await supabase
        .from('daily_logs')
        .select('*')
        .eq('user_id', clientId)
        .gte('logged_at', fourteenDaysAgo.toISOString())
        .order('logged_at', { ascending: false })
      if (lErr) throw lErr

      const allLogs = (lData as DailyLog[]) || []

      const profile = pData as Profile
      setClient(profile)
      setRecentLogs(allLogs.slice(0, 10))

      const targetCal = profile.target_calories || 2000
      const targetProt = profile.target_protein || 150
      const telemetrySeries: DayTelemetry[] = []

      const today = new Date()
      for (let i = 13; i >= 0; i--) {
        const currentDay = new Date()
        currentDay.setDate(today.getDate() - i)
        const dateKey = toLocalDateKey(currentDay)
        const displayDate = currentDay.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })

        const matchedLogs = allLogs.filter((log) => {
          if (!log.logged_at) return false
          return toLocalDateKey(new Date(log.logged_at)) === dateKey
        })

        const dayCal = matchedLogs.reduce((acc, log) => acc + (log.calories || 0), 0)
        const dayProt = matchedLogs.reduce((acc, log) => acc + (log.protein || 0), 0)
        const dayCarbs = matchedLogs.reduce((acc, log) => acc + (log.carbs || 0), 0)
        const dayFats = matchedLogs.reduce((acc, log) => acc + (log.fats || 0), 0)

        const variance = targetCal > 0 ? Math.round(((dayCal - targetCal) / targetCal) * 100) : 0

        telemetrySeries.push({
          dateStr: dateKey,
          displayDate,
          calories: dayCal,
          targetCalories: targetCal,
          protein: dayProt,
          targetProtein: targetProt,
          carbs: dayCarbs,
          fats: dayFats,
          calVariance: variance,
          hasLogs: matchedLogs.length > 0,
        })
      }

      setTelemetryData(telemetrySeries)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error fetching client')
    } finally {
      setLoading(false)
      setLoadingTelemetry(false)
    }
  }, [clientId])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleDeactivate = async () => {
    if (!clientId) return
    const isCurrentlyDeactivated = client?.client_state === 'deactivated' || client?.account_status === 'inactive'
    const confirmMessage = isCurrentlyDeactivated
      ? `Reactivate ${client?.full_name || 'this client'} and restore active coaching status?`
      : `Are you sure you want to deactivate ${client?.full_name || 'this client'}? They will be moved out of your active roster.`

    if (!window.confirm(confirmMessage)) return

    setDeactivating(true)
    try {
      const nextState: 'active' | 'deactivated' = isCurrentlyDeactivated ? 'active' : 'deactivated'
      // Strict Logic: update client_state, NEVER set trainer_id to null (immutable historical link)
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ client_state: nextState, updated_at: new Date().toISOString() })
        .eq('id', clientId)

      if (updateError) throw updateError

      if (nextState === 'deactivated') {
        navigate('/trainer-dashboard')
      } else {
        await loadData()
      }
    } catch (err: unknown) {
      console.error('[ClientOverview] Deactivation error:', err)
      setError(err instanceof Error ? err.message : 'Failed to update client status.')
    } finally {
      setDeactivating(false)
    }
  }

  const targetCal = client?.target_calories || 2000
  const targetProt = client?.target_protein || 150
  const varianceThreshold = client?.macro_variance || 5

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SEO title={`${client?.full_name || 'Client'} | Command Center`} />

      <div>
        <Link
          to="/trainer-dashboard"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Assigned Roster</span>
        </Link>
      </div>

      {error && !client ? (
        <EmptyState
          title="Failed to load client details"
          message={error || "We couldn't retrieve the details for this athlete. Please check the client identifier or try refreshing the data."}
          icon={AlertCircle}
          onRetry={loadData}
        />
      ) : (
        <>
          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Profile Overview Card */}
      {loading ? (
        <Skeleton className="h-28 w-full rounded-2xl" />
      ) : (
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm dark:shadow-none">
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg border ${
                client?.client_state === 'deactivated' || client?.account_status === 'inactive'
                  ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500 border-zinc-300 dark:border-zinc-700'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {(client?.full_name || 'C')[0].toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">{client?.full_name || 'Assigned Client'}</h1>
                {client?.client_state === 'deactivated' || client?.account_status === 'inactive' ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                    Deactivated
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700/60">
                    {client?.activity_level || 'Active'}
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                Prescribed Variance Threshold: <span className="font-semibold text-emerald-600 dark:text-emerald-400">±{varianceThreshold}%</span>
                {client?.pt_notes ? ` • Note: ${client.pt_notes}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                client?.client_state === 'deactivated' || client?.account_status === 'inactive'
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{client?.client_state === 'deactivated' || client?.account_status === 'inactive' ? 'Archived Inactive' : 'Coaching Telemetry Active'}</span>
            </span>

            <button
              type="button"
              onClick={handleDeactivate}
              disabled={deactivating}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition disabled:opacity-50 ${
                client?.client_state === 'deactivated' || client?.account_status === 'inactive'
                  ? 'border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10'
                  : 'border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10'
              }`}
            >
              <UserX className="w-3.5 h-3.5" />
              <span>{deactivating ? 'Updating...' : client?.client_state === 'deactivated' || client?.account_status === 'inactive' ? 'Reactivate Client' : 'Deactivate Client'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Prescribed Macro Protocol Cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Prescribed Macro Protocol
          </h2>
          <button
            type="button"
            onClick={() => setIsAdjustModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold transition shadow-sm"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Adjust Targets</span>
          </button>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none">
              <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-400 text-xs mb-1">
                <span>Daily Calorie Target</span>
                <Flame className="w-4 h-4 text-amber-500 dark:text-amber-400" />
              </div>
              <p className="text-2xl font-bold text-zinc-900 dark:text-white font-mono">
                {targetCal} <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">kcal</span>
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none">
              <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-400 text-xs mb-1">
                <span>Target Protein</span>
                <Dumbbell className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
              </div>
              <p className="text-2xl font-bold text-zinc-900 dark:text-white font-mono">
                {client?.target_protein || 0} <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">g</span>
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none">
              <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-400 text-xs mb-1">
                <span>Target Carbs</span>
                <Wheat className="w-4 h-4 text-blue-500 dark:text-blue-400" />
              </div>
              <p className="text-2xl font-bold text-zinc-900 dark:text-white font-mono">
                {client?.target_carbs || 0} <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">g</span>
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none">
              <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-400 text-xs mb-1">
                <span>Target Fats</span>
                <Droplet className="w-4 h-4 text-pink-500 dark:text-pink-400" />
              </div>
              <p className="text-2xl font-bold text-zinc-900 dark:text-white font-mono">
                {client?.target_fats || 0} <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">g</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Performance Telemetry (Graphs) */}
      <PerformanceTelemetry
        telemetryData={telemetryData}
        loading={loadingTelemetry}
        targetCalories={targetCal}
        targetProtein={targetProt}
        varianceThreshold={varianceThreshold}
      />

      {/* Prescribed PT Plan Upload */}
      {clientId && <PrescribedPlanUpload clientId={clientId} onTargetsUpdated={loadData} />}

      {/* Recent Meal Logs (Read-Only) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Recent Meal Logs (Read-Only)</h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Logged directly from athlete companion mobile interface.</p>
          </div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 font-mono">
            <Clock className="w-3.5 h-3.5" />
            Latest Logs
          </span>
        </div>

        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-8 rounded" />
            ))}
          </div>
        ) : recentLogs.length === 0 ? (
          <EmptyState
            title="No Meal Logs Found"
            message="No meal logs have been recorded for this athlete yet. Once they log meals in the mobile companion app, their intake will be visible here."
            icon={Clock}
            onRetry={loadData}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                  <th className="pb-3 font-medium">Food Item</th>
                  <th className="pb-3 font-medium">Meal</th>
                  <th className="pb-3 font-medium">Calories</th>
                  <th className="pb-3 font-medium">P / C / F</th>
                  <th className="pb-3 font-medium text-right">Logged At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
                {recentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-850/30 transition">
                    <td className="py-2.5 font-medium text-zinc-900 dark:text-white">{log.food_name}</td>
                    <td className="py-2.5 text-zinc-600 dark:text-zinc-300 capitalize">{log.meal_type}</td>
                    <td className="py-2.5 text-zinc-700 dark:text-zinc-200 font-mono">{log.calories} kcal</td>
                    <td className="py-2.5 text-zinc-500 dark:text-zinc-400 font-mono text-[11px]">
                      {log.protein}g / {log.carbs}g / {log.fats}g
                    </td>
                    <td className="py-2.5 text-right text-zinc-500 dark:text-zinc-400 font-mono text-[11px]">
                      {new Date(log.logged_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      </>
      )}

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 flex items-center gap-2.5 px-4 py-3 bg-white dark:bg-zinc-900 border border-emerald-500/30 rounded-xl shadow-xl z-50 animate-in fade-in slide-in-from-bottom-5"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span className="text-zinc-800 dark:text-zinc-200 text-xs font-medium">{toastMessage}</span>
        </div>
      )}

      {isAdjustModalOpen && client && clientId && (
        <AdjustTargetsModal
          isOpen={isAdjustModalOpen}
          onClose={() => setIsAdjustModalOpen(false)}
          clientId={clientId}
          currentTargets={{
            calories: client.target_calories,
            protein: client.target_protein,
            carbs: client.target_carbs,
            fats: client.target_fats,
          }}
          onSuccess={(newTargets) => {
            setClient((prev) =>
              prev
                ? {
                    ...prev,
                    target_calories: newTargets.calories,
                    target_protein: newTargets.protein,
                    target_carbs: newTargets.carbs,
                    target_fats: newTargets.fats,
                  }
                : null
            )
            setToastMessage('Client targets updated successfully')
            setTimeout(() => setToastMessage(null), 3500)
            loadData()
          }}
        />
      )}
    </div>
  )
}
