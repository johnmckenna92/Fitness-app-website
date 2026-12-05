import React, { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  Bell,
  Calendar,
  Check,
  Copy,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Zap,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import {
  adminOpsService,
  type GenerateWeeklyReportResult,
  type OpsPushRoute,
  type OpsTargetUser,
  type OpsTestTier,
  type SendTestPushResult,
} from '../../services/adminOpsService'

interface TestOpsTriggersTabProps {
  onStateMutated?: () => void
}

const PUSH_ROUTES: { value: OpsPushRoute; label: string }[] = [
  { value: '/weekly-report', label: '/weekly-report — Weekly Report' },
  { value: '/daily-blueprint', label: '/daily-blueprint — Daily Blueprint' },
  { value: '/subscription', label: '/subscription — Subscription & Paywall' },
  { value: '/(tabs)', label: '/(tabs) — Home Tabs' },
]

const TIER_OPTIONS: { id: OpsTestTier; label: string; description: string }[] = [
  { id: 'free', label: 'Free', description: 'Standard freemium gating' },
  { id: 'pro', label: 'Pro', description: 'Pro tier entitlements' },
  { id: 'athlete', label: 'Athlete', description: 'Full Athlete tier' },
]

function getMondayIso(offsetWeeks = 0): string {
  const now = new Date()
  const day = now.getUTCDay()
  const diffToMonday = day === 0 ? -6 : 1 - day
  const monday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + diffToMonday + offsetWeeks * 7)
  )
  return monday.toISOString().slice(0, 10)
}

export const TestOpsTriggersTab: React.FC<TestOpsTriggersTabProps> = ({ onStateMutated }) => {
  const { user: currentUser } = useAuth()

  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [searchResults, setSearchResults] = useState<OpsTargetUser[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<OpsTargetUser | null>(null)
  const [refreshingUser, setRefreshingUser] = useState(false)

  const [tierLoading, setTierLoading] = useState<OpsTestTier | null>(null)
  const [tierFeedback, setTierFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const [weekStartDate, setWeekStartDate] = useState<string>(() => getMondayIso(0))
  const [sendPushOnReport, setSendPushOnReport] = useState(false)
  const [reportLoading, setReportLoading] = useState(false)
  const [reportError, setReportError] = useState<string | null>(null)
  const [reportResult, setReportResult] = useState<GenerateWeeklyReportResult | null>(null)
  const [copiedReport, setCopiedReport] = useState(false)

  const [pushTitle, setPushTitle] = useState('Weekly Performance Summary Ready')
  const [pushBody, setPushBody] = useState('Tap to review your latest nutrition and adherence insights.')
  const [pushRoute, setPushRoute] = useState<OpsPushRoute>('/weekly-report')
  const [pushLoading, setPushLoading] = useState(false)
  const [pushError, setPushError] = useState<string | null>(null)
  const [pushResult, setPushResult] = useState<SendTestPushResult | null>(null)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 300)
    return () => clearTimeout(t)
  }, [searchQuery])

  const runLookup = useCallback(async (q: string) => {
    setSearching(true)
    setSearchError(null)
    try {
      const res = await adminOpsService.lookupUsers(q, 10)
      setSearchResults(res.users)
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Failed to search accounts.')
    } finally {
      setSearching(false)
    }
  }, [])

  useEffect(() => {
    runLookup(debouncedQuery)
  }, [debouncedQuery, runLookup])

  const selectUserById = useCallback(async (userId: string) => {
    setRefreshingUser(true)
    setSearchError(null)
    setTierFeedback(null)
    try {
      const res = await adminOpsService.getUserOpsInfo(userId)
      setSelectedUser(res.user)
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Failed to load target account.')
    } finally {
      setRefreshingUser(false)
    }
  }, [])

  const handleSelectCurrentUser = () => {
    if (!currentUser?.id) return
    selectUserById(currentUser.id)
  }

  const handleSetTier = async (tier: OpsTestTier) => {
    if (!selectedUser) return
    setTierLoading(tier)
    setTierFeedback(null)
    try {
      const res = await adminOpsService.setUserTier({
        target_user_id: selectedUser.id,
        tier,
      })
      setSelectedUser((prev) =>
        prev
          ? {
              ...prev,
              subscription_tier: res.subscription_tier,
              effective_tier: res.effective_tier,
              trial_tier: null,
              trial_ends_at: null,
            }
          : prev
      )
      setTierFeedback({
        type: 'ok',
        text: `Subscription tier switched to ${res.effective_tier.toUpperCase()}.`,
      })
      onStateMutated?.()
    } catch (err) {
      setTierFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to update subscription tier.',
      })
    } finally {
      setTierLoading(null)
    }
  }

  const handleGenerateWeeklyReport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedUser) return
    setReportLoading(true)
    setReportError(null)
    setReportResult(null)
    try {
      const res = await adminOpsService.generateWeeklyReport({
        target_user_id: selectedUser.id,
        week_start_date: weekStartDate,
        send_push: sendPushOnReport,
      })
      setReportResult(res)
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Weekly report trigger failed.')
    } finally {
      setReportLoading(false)
    }
  }

  const handleSendTestPush = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedUser) return
    setPushLoading(true)
    setPushError(null)
    setPushResult(null)
    try {
      const res = await adminOpsService.sendTestPush({
        target_user_id: selectedUser.id,
        title: pushTitle.trim(),
        body: pushBody.trim(),
        route: pushRoute,
      })
      setPushResult(res)
    } catch (err) {
      setPushError(err instanceof Error ? err.message : 'Test push dispatch failed.')
    } finally {
      setPushLoading(false)
    }
  }

  const handleCopyReport = async () => {
    if (!reportResult) return
    try {
      await navigator.clipboard.writeText(JSON.stringify(reportResult, null, 2))
      setCopiedReport(true)
      setTimeout(() => setCopiedReport(false), 1800)
    } catch {
      // Clipboard unavailable
    }
  }


  return (
    <div className="space-y-6">
      {/* 1. Target User Picker */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <UserCheck className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
                Target Account Picker
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Select a test account by email or user ID before triggering operational workflows.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSelectCurrentUser}
            disabled={!currentUser?.id || refreshingUser}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 transition disabled:opacity-50"
          >
            {refreshingUser ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" />
            )}
            <span>Select Current User</span>
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by email address, full name, or user UUID..."
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 pl-9 pr-3 py-2.5 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        </div>

        {searchError && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-500">
            {searchError}
          </div>
        )}

        {selectedUser && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-zinc-900 dark:text-white">
                  {selectedUser.full_name || 'Unnamed Account'}
                </span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-emerald-600 dark:text-emerald-400">
                  Tier: {selectedUser.effective_tier}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
                  <Smartphone className="h-3 w-3 text-sky-500" />
                  <span>
                    {selectedUser.push_token_count}{' '}
                    {selectedUser.push_token_count === 1 ? 'Push Device' : 'Push Devices'}
                  </span>
                </span>
              </div>
              <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                {selectedUser.email || 'No email'} &middot; {selectedUser.id}
              </div>
            </div>

            <button
              type="button"
              onClick={() => selectUserById(selectedUser.id)}
              disabled={refreshingUser}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshingUser ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        )}



        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <span>Matching Accounts</span>
            {searching && (
              <span className="inline-flex items-center gap-1 text-emerald-500">
                <Loader2 className="h-3 w-3 animate-spin" />
                Searching...
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {searchResults.map((u) => {
              const isSelected = selectedUser?.id === u.id
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => selectUserById(u.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-zinc-900 dark:text-white">
                      {u.full_name || 'Unnamed Account'}
                    </span>
                    <span className="shrink-0 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold uppercase text-zinc-600 dark:text-zinc-300">
                      {u.effective_tier}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                    {u.email || u.id}
                  </div>
                  <div className="mt-1.5 text-[10px] text-zinc-500 dark:text-zinc-400">
                    {u.push_token_count} registered {u.push_token_count === 1 ? 'device' : 'devices'}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 2. Quick Tier Switcher */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 space-y-4">
        <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <Zap className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
              Quick Tier Switcher (Paywall Testing)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Switch the selected account between Free, Pro, and Athlete to verify freemium gating on-device.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {TIER_OPTIONS.map((t) => {
            const isCurrent = selectedUser?.effective_tier === t.id
            const isLoading = tierLoading === t.id
            return (
              <button
                key={t.id}
                type="button"
                disabled={!selectedUser || tierLoading !== null}
                onClick={() => handleSetTier(t.id)}
                className={`rounded-xl border p-4 text-left transition disabled:opacity-50 ${
                  isCurrent
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 hover:border-emerald-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-zinc-900 dark:text-white">
                    {t.label}
                  </span>
                  {isLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-500" />
                  ) : isCurrent ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : null}
                </div>
                <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">{t.description}</p>
              </button>
            )
          })}
        </div>

        {tierFeedback && (
          <div
            className={`rounded-xl border px-4 py-2.5 text-xs ${
              tierFeedback.type === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-500'
            }`}
          >
            {tierFeedback.text}
          </div>
        )}
      </div>


      {/* 3. Generate Weekly Report + 4. Send Test Push */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Generate Weekly Report */}
        <form
          onSubmit={handleGenerateWeeklyReport}
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 space-y-5"
        >
          <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
                Generate Weekly Report
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Invoke on-demand report generation without waiting for the scheduled job.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="ops-week-start"
                className="text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                Week Start Date (Monday)
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setWeekStartDate(getMondayIso(-1))}
                  className="rounded-md border border-zinc-200 dark:border-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                >
                  Last Monday
                </button>
                <button
                  type="button"
                  onClick={() => setWeekStartDate(getMondayIso(0))}
                  className="rounded-md border border-zinc-200 dark:border-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                >
                  This Monday
                </button>
              </div>
            </div>
            <input
              id="ops-week-start"
              type="date"
              required
              value={weekStartDate}
              onChange={(e) => setWeekStartDate(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={sendPushOnReport}
              onChange={(e) => setSendPushOnReport(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-700 text-emerald-500 focus:ring-emerald-500"
            />
            <span>Send push notification on completion</span>
          </label>

          <button
            type="submit"
            disabled={!selectedUser || reportLoading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 transition disabled:opacity-50"
          >
            {reportLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Zap className="h-4 w-4" />
            )}
            <span>
              {selectedUser ? 'Generate Weekly Report' : 'Select a Target Account First'}
            </span>
          </button>

          {reportError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-500">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{reportError}</span>
            </div>
          )}

          {reportResult && (
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Returned Summary Payload
                </span>
                <button
                  type="button"
                  onClick={handleCopyReport}
                  className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                >
                  {copiedReport ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedReport ? 'Copied' : 'Copy JSON'}</span>
                </button>
              </div>
              <pre className="max-h-64 overflow-auto rounded-lg bg-zinc-900 text-zinc-100 p-3 text-[11px] font-mono leading-relaxed">
                {JSON.stringify(reportResult, null, 2)}
              </pre>
            </div>
          )}
        </form>

        {/* Send Test Push Notification */}
        <form
          onSubmit={handleSendTestPush}
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 space-y-5"
        >
          <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-500 border border-sky-500/20">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
                Send Test Push Notification
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Dispatch a live Expo push notification and inspect raw ticket responses inline.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="ops-push-title"
                className="text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                Notification Title
              </label>
              <input
                id="ops-push-title"
                type="text"
                required
                value={pushTitle}
                onChange={(e) => setPushTitle(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ops-push-body"
                className="text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                Notification Body
              </label>
              <textarea
                id="ops-push-body"
                rows={2}
                required
                value={pushBody}
                onChange={(e) => setPushBody(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ops-push-route"
                className="text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                Target Deep-Link Route
              </label>
              <select
                id="ops-push-route"
                value={pushRoute}
                onChange={(e) => setPushRoute(e.target.value as OpsPushRoute)}
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              >
                {PUSH_ROUTES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={!selectedUser || pushLoading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400 transition disabled:opacity-50"
          >
            {pushLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Bell className="h-4 w-4" />
            )}
            <span>
              {selectedUser ? 'Dispatch Test Push' : 'Select a Target Account First'}
            </span>
          </button>

          {pushError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-500">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{pushError}</span>
            </div>
          )}

          {pushResult && (
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  Expo Push API Ticket Response ({pushResult.token_count}{' '}
                  {pushResult.token_count === 1 ? 'token' : 'tokens'})
                </span>
              </div>
              <pre className="max-h-64 overflow-auto rounded-lg bg-zinc-900 text-zinc-100 p-3 text-[11px] font-mono leading-relaxed">
                {JSON.stringify(pushResult, null, 2)}
              </pre>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
