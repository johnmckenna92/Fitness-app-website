import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ChevronRight,
  Users,
  Sliders,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Snowflake,
  UserX,
  UserCheck,
  Loader2,
  FileUp,
} from 'lucide-react'
import { SEO } from '../components/seo/SEO'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { MacroGovernancePanel } from '../components/client-deep-dive/MacroGovernancePanel'
import { MealSlotsPanel } from '../components/client-deep-dive/MealSlotsPanel'
import { TrainingAndActivityPanel } from '../components/client-deep-dive/TrainingAndActivityPanel'
import { MealPlanAssignmentPanel } from '../components/client-deep-dive/MealPlanAssignmentPanel'
import { WeightTelemetryPanel } from '../components/client-deep-dive/WeightTelemetryPanel'
import { ActivitySummaryPanel } from '../components/client-deep-dive/ActivitySummaryPanel'
import { ClientCoachHubPanel } from '../components/client-deep-dive/ClientCoachHubPanel'
import { ProgressPhotosPanel } from '../components/client-deep-dive/ProgressPhotosPanel'
import { MonthlyReviewPanel } from '../components/client-deep-dive/MonthlyReviewPanel'
import { PushNotificationSender } from '../components/client-deep-dive/PushNotificationSender'
import { PerformanceTelemetry, type DayTelemetry } from '../components/trainer/PerformanceTelemetry'
import { PrescribedPlanUpload } from '../components/trainer/PrescribedPlanUpload'
import { AdjustTargetsModal } from '../components/trainer/AdjustTargetsModal'
import type { Tables, DailyLog } from '../types/database'

type Profile = Tables<'profiles'>
type WorkspaceTab = 'overview' | 'targets' | 'coach-hub' | 'photos' | 'statements' | 'settings'
type PendingLifecycleAction = 'active' | 'frozen' | 'deactivated' | null

const VALID_TABS: WorkspaceTab[] = ['overview', 'targets', 'coach-hub', 'photos', 'statements', 'settings']

const WORKSPACE_TABS: { id: WorkspaceTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'targets', label: 'Targets & Blueprint' },
  { id: 'coach-hub', label: 'Coach Hub' },
  { id: 'photos', label: 'Progress Photos' },
  { id: 'statements', label: 'Monthly Statements' },
  { id: 'settings', label: 'Settings' },
]

const toLocalDateKey = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const ClientDeepDive = () => {
  const { id } = useParams<{ id: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const [client, setClient] = useState<Profile | null>(null)
  const [activeAddons, setActiveAddons] = useState<string[]>([])
  const [recentLogs, setRecentLogs] = useState<DailyLog[]>([])
  const [telemetryData, setTelemetryData] = useState<DayTelemetry[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingTelemetry, setLoadingTelemetry] = useState(true)
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false)
  const [pendingStateAction, setPendingStateAction] = useState<PendingLifecycleAction>(null)
  const [updatingState, setUpdatingState] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const rawTab = searchParams.get('tab') as WorkspaceTab | null
  const activeTab: WorkspaceTab = rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'overview'

  const setActiveTab = (tab: WorkspaceTab) => {
    const next = new URLSearchParams(searchParams)
    next.set('tab', tab)
    setSearchParams(next, { replace: true })
  }

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const loadData = useCallback(async () => {
    if (!id || !user) return
    setLoading(true)
    setLoadingTelemetry(true)
    try {
      const fourteenDaysAgo = new Date()
      fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13)
      fourteenDaysAgo.setHours(0, 0, 0, 0)

      const [{ data: clientProfile, error }, { data: license }, { data: logsData }] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('id', id)
          .eq('trainer_id', user.id)
          .single(),
        supabase
          .from('trainer_licenses')
          .select('add_ons')
          .eq('trainer_id', user.id)
          .maybeSingle(),
        supabase
          .from('daily_logs')
          .select('*')
          .eq('user_id', id)
          .gte('logged_at', fourteenDaysAgo.toISOString())
          .order('logged_at', { ascending: false }),
      ])

      if (error) console.error('Error fetching client:', error.message)

      if (clientProfile) {
        setClient(clientProfile)
        const allLogs = (logsData as DailyLog[]) || []
        setRecentLogs(allLogs.slice(0, 10))

        const targetCal = clientProfile.target_calories || 2000
        const targetProt = clientProfile.target_protein || 150
        const series: DayTelemetry[] = []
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

          series.push({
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
        setTelemetryData(series)
      }

      if (license?.add_ons && Array.isArray(license.add_ons)) {
        setActiveAddons(license.add_ons as string[])
      }
    } catch (err) {
      console.error('Deep-dive error:', err)
    } finally {
      setLoading(false)
      setLoadingTelemetry(false)
    }
  }, [id, user])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const handleConfirmLifecycleChange = async () => {
    if (!client || !pendingStateAction || updatingState) return
    setUpdatingState(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ client_state: pendingStateAction, updated_at: new Date().toISOString() })
        .eq('id', client.id)

      if (error) throw error
      setClient((prev) => (prev ? { ...prev, client_state: pendingStateAction } : prev))
      showToast(
        pendingStateAction === 'active'
          ? 'Client reactivated.'
          : pendingStateAction === 'frozen'
            ? 'Client paused. Licence seat retained.'
            : 'Client deactivated. Licence seat released.'
      )
      setPendingStateAction(null)
    } catch (err) {
      console.error('Client state update failed:', err)
      showToast('Failed to update client status.')
    } finally {
      setUpdatingState(false)
    }
  }

  const clientState = client?.client_state || 'active'
  const targetCal = client?.target_calories || 2000
  const targetProt = client?.target_protein || 150
  const targetCarbs = client?.target_carbs || 0
  const targetFats = client?.target_fats || 0
  const varianceThreshold = client?.macro_variance || 5

  return (
    <>
      <SEO
        title={`${client?.full_name || 'Client'} | MacroStack Client Workspace`}
        description="Unified client workspace for nutrition targets, consistency telemetry, Coach Hub, progress photos, and monthly statements."
      />

      <div className="min-h-screen bg-canvas text-ink">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-ink-muted">
            <Link to="/roster" className="flex items-center gap-1.5 font-medium hover:text-accent-text transition-colors">
              <Users className="h-3.5 w-3.5" />
              <span>Clients</span>
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-ink truncate">{client?.full_name || 'Client Workspace'}</span>
          </nav>

          <div className="rounded-xl border border-hairline bg-surface p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <Link
                  to="/roster"
                  aria-label="Back to Clients"
                  className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-hairline bg-surface-subtle text-ink-secondary hover:text-ink hover:border-strong transition"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft border border-accent-border text-accent-text font-bold text-sm shrink-0">
                  {(client?.full_name || 'C')[0].toUpperCase()}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold tracking-tight text-ink">{client?.full_name || 'Client Workspace'}</h1>
                    {client?.account_number && (
                      <span className="rounded bg-surface-subtle border border-hairline px-2 py-0.5 text-[11px] font-mono tabular-nums text-ink-muted">
                        {client.account_number}
                      </span>
                    )}
                    <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold border ${clientState === 'active' ? 'bg-accent-soft text-accent-text border-accent-border' : 'bg-surface-subtle text-ink-secondary border-hairline'}`}>
                      {clientState === 'frozen' ? 'Paused' : clientState === 'deactivated' ? 'Deactivated' : 'Active'}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary font-mono tabular-nums">
                    <span>{targetCal} kcal</span>
                    <span className="text-ink-muted">·</span>
                    <span>{targetProt}g P</span>
                    <span className="text-ink-muted">·</span>
                    <span>{targetCarbs}g C</span>
                    <span className="text-ink-muted">·</span>
                    <span>{targetFats}g F</span>
                    <span className="text-ink-muted">·</span>
                    <span>±{varianceThreshold}% tolerance</span>
                  </div>
                </div>
              </div>

              {client && (
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent hover:bg-accent-hover px-3.5 py-2 text-xs font-semibold text-on-accent transition"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span>Adjust Targets</span>
                </button>
              )}
            </div>

            <div role="tablist" aria-label="Client workspace sections" className="flex items-center gap-1 overflow-x-auto pt-2 border-t border-hairline">
              {WORKSPACE_TABS.map((tab) => {
                const isSelected = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                      isSelected
                        ? 'bg-accent-soft text-accent-text border border-accent-border'
                        : 'text-ink-secondary hover:text-ink hover:bg-surface-subtle border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          {loading ? (
            <div className="h-96 rounded-xl border border-hairline bg-surface animate-pulse" />
          ) : client ? (
            <div className="space-y-6">
              {activeTab === 'overview' && (
                <>
                  <PerformanceTelemetry
                    telemetryData={telemetryData}
                    loading={loadingTelemetry}
                    targetCalories={targetCal}
                    targetProtein={targetProt}
                    varianceThreshold={varianceThreshold}
                  />
                  <div className="p-6 rounded-xl bg-surface border border-hairline">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="text-sm font-semibold text-ink">Recent Meal Logs (Read-Only)</h2>
                        <p className="text-xs text-ink-secondary">Logged directly from the client mobile companion.</p>
                      </div>
                      <span className="text-xs text-ink-muted flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5" />
                        Latest 10
                      </span>
                    </div>
                    {recentLogs.length === 0 ? (
                      <p className="py-8 text-center text-xs text-ink-muted">No meal logs recorded in the past 14 days.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-hairline text-ink-muted">
                              <th className="pb-2.5 font-medium">Food Item</th>
                              <th className="pb-2.5 font-medium">Meal</th>
                              <th className="pb-2.5 font-medium">Calories</th>
                              <th className="pb-2.5 font-medium">P / C / F</th>
                              <th className="pb-2.5 font-medium text-right">Logged At</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-hairline">
                            {recentLogs.map((log) => (
                              <tr key={log.id} className="hover:bg-surface-subtle transition">
                                <td className="py-2.5 font-medium text-ink">{log.food_name}</td>
                                <td className="py-2.5 text-ink-secondary capitalize">{log.meal_type}</td>
                                <td className="py-2.5 text-ink font-mono tabular-nums">{log.calories} kcal</td>
                                <td className="py-2.5 text-ink-secondary font-mono tabular-nums text-[11px]">{log.protein}g / {log.carbs}g / {log.fats}g</td>
                                <td className="py-2.5 text-right text-ink-muted font-mono tabular-nums text-[11px]">
                                  {new Date(log.logged_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                  <WeightTelemetryPanel client={client} onClientUpdated={(updated) => setClient({ ...client, ...updated })} />
                  <ActivitySummaryPanel client={client} />
                </>
              )}
              {activeTab === 'targets' && (
                <>
                  <MacroGovernancePanel client={client} onClientUpdated={(updated) => setClient({ ...client, ...updated })} />
                  <MealSlotsPanel client={client} />
                  <TrainingAndActivityPanel client={client} activeAddons={activeAddons} onClientUpdated={(updated) => setClient({ ...client, ...updated })} />
                  <MealPlanAssignmentPanel client={client} activeAddons={activeAddons} onClientUpdated={(updated) => setClient({ ...client, ...updated })} />
                  <div className="rounded-xl border border-hairline bg-surface p-5 space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-accent-soft border border-accent-border text-accent-text shrink-0">
                        <FileUp className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-ink">Import Macros from Diet Plan PDF</h3>
                        <p className="text-xs text-ink-secondary mt-0.5">
                          Uploading general guides, training programmes, or client PDFs? Use the{' '}
                          <button type="button" onClick={() => setActiveTab('coach-hub')} className="text-accent-text font-semibold underline">Coach Hub</button>{' '}
                          tab.
                        </p>
                      </div>
                    </div>
                    <PrescribedPlanUpload clientId={client.id} onTargetsUpdated={loadData} />
                  </div>
                </>
              )}

              {activeTab === 'coach-hub' && (
                <>
                  <ClientCoachHubPanel trainerId={user?.id || ''} client={client} />
                  <PushNotificationSender clientId={client.id} clientName={client.full_name || 'Client'} />
                </>
              )}

              {activeTab === 'photos' && <ProgressPhotosPanel trainerId={user?.id || ''} client={client} />}
              {activeTab === 'statements' && <MonthlyReviewPanel client={client} />}

              {activeTab === 'settings' && (
                <div className="rounded-xl border border-hairline bg-surface p-6 space-y-5">
                  <div>
                    <h2 className="text-base font-bold text-ink">Client Lifecycle &amp; Seat Management</h2>
                    <p className="text-xs text-ink-secondary mt-1">
                      Historical linkage to your coach account is preserved permanently. Deactivating a client frees their Licence Seat immediately.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button type="button" disabled={clientState === 'active'} onClick={() => setPendingStateAction('active')} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-accent-border bg-accent-soft text-xs font-semibold text-accent-text disabled:opacity-40 transition">
                      <UserCheck className="h-4 w-4" />
                      <span>Set Active</span>
                    </button>
                    <button type="button" disabled={clientState === 'frozen'} onClick={() => setPendingStateAction('frozen')} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-hairline bg-surface-subtle text-xs font-semibold text-ink hover:border-strong disabled:opacity-40 transition">
                      <Snowflake className="h-4 w-4" />
                      <span>Pause (Retains Seat)</span>
                    </button>
                    <button type="button" disabled={clientState === 'deactivated'} onClick={() => setPendingStateAction('deactivated')} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-xs font-semibold text-rose-500 disabled:opacity-40 transition">
                      <UserX className="h-4 w-4" />
                      <span>Deactivate (Release Seat)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-hairline bg-surface p-8 text-center text-sm text-ink-secondary">
              Client profile not found. Return to <Link to="/roster" className="text-accent-text underline">Clients</Link>.
            </div>
          )}
        </div>
      </div>
      {isAdjustModalOpen && client && (
        <AdjustTargetsModal
          isOpen={isAdjustModalOpen}
          onClose={() => setIsAdjustModalOpen(false)}
          clientId={client.id}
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
            showToast('Client targets updated.')
            void loadData()
          }}
        />
      )}

      {pendingStateAction && client && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-md rounded-xl border border-hairline bg-surface p-6 space-y-4 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-surface-subtle border border-hairline text-ink">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <h3 className="text-base font-bold text-ink">
                  {pendingStateAction === 'active'
                    ? 'Reactivate Client'
                    : pendingStateAction === 'frozen'
                      ? 'Pause Client'
                      : 'Deactivate Client'}
                </h3>
                <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                  {pendingStateAction === 'active'
                    ? `Restore active coaching access for ${client.full_name || 'this client'}?`
                    : pendingStateAction === 'frozen'
                      ? `Pause ${client.full_name || 'this client'}? Their history is preserved and 1 Licence Seat remains occupied.`
                      : `Deactivate ${client.full_name || 'this client'}? Their account will become standalone/read-only and their Licence Seat will be released immediately.`}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-hairline">
              <button
                type="button"
                disabled={updatingState}
                onClick={() => setPendingStateAction(null)}
                className="px-3.5 py-2 rounded-lg border border-hairline bg-surface-subtle text-xs font-semibold text-ink-secondary hover:text-ink transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updatingState}
                onClick={handleConfirmLifecycleChange}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-xs font-semibold text-on-accent transition disabled:opacity-50"
              >
                {updatingState && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Confirm</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-surface text-ink border border-accent-border rounded-xl shadow-sm text-xs font-medium"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-accent-text" />
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  )
}