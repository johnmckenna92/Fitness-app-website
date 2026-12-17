import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, ArrowLeft, Power, Users, FileText, Zap } from 'lucide-react'
import { SEO } from '../components/seo/SEO'
import { AdminKillSwitchModal } from '../components/admin/AdminKillSwitchModal'
import { UserDirectoryTab } from '../components/admin/UserDirectoryTab'
import { GrantTrialModal } from '../components/admin/GrantTrialModal'
import { SuspendUserModal } from '../components/admin/SuspendUserModal'
import { UsageMonitorTab } from '../components/admin/UsageMonitorTab'
import { AuditLogTab } from '../components/admin/AuditLogTab'
import { TestOpsTriggersTab } from '../components/admin/TestOpsTriggersTab'
import { adminService, type AdminOverview, type AdminUserRow, type UsageLeaderboardRow } from '../services/adminService'

type AdminTab = 'directory' | 'usage' | 'audit' | 'ops'

export const SuperAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('directory')
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [overviewError, setOverviewError] = useState<string | null>(null)
  const [killSwitchOpen, setKillSwitchOpen] = useState(false)
  const [trialUser, setTrialUser] = useState<AdminUserRow | null>(null)
  const [suspendUser, setSuspendUser] = useState<AdminUserRow | null>(null)
  const [refreshSignal, setRefreshSignal] = useState(0)

  const loadOverview = useCallback(async () => {
    try {
      const data = await adminService.getOverview()
      setOverview(data)
      setOverviewError(null)
    } catch (err) {
      setOverviewError(err instanceof Error ? err.message : 'Failed to load platform overview.')
    }
  }, [])

  useEffect(() => {
    loadOverview()
  }, [loadOverview])

  const triggerRefresh = () => {
    setRefreshSignal((n) => n + 1)
    loadOverview()
  }

  const handleSuspendFromUsage = (row: UsageLeaderboardRow) => {
    setSuspendUser({
      id: row.user_id,
      email: row.email,
      full_name: row.full_name,
      role: row.role,
      subscription_tier: row.subscription_tier,
      effective_tier: row.subscription_tier,
      trial_tier: null,
      trial_ends_at: null,
      has_active_trial: false,
      is_banned: row.is_banned,
      banned_reason: null,
      is_super_admin: false,
      last_active_at: null,
      usage_30d: row.total_calls,
    })
  }

  const aiEnabled = overview?.ai_enabled ?? true

  return (
    <>
      <SEO title="Platform Control & Super-Admin | MacroStack" description="Global platform telemetry, account governance, and operational controls." />

      <div className="min-h-screen bg-canvas text-ink">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-6">
            <div className="flex items-center space-x-4">
              <Link to="/roster" className="flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-surface text-ink-secondary hover:text-ink hover:border-strong transition-colors">
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-ink">Platform Super-Admin</h1>
                  <span className="rounded-full bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-500 border border-rose-500/20">Owner Security Clearance</span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">Manage account governance, complimentary trials, usage telemetry, and global platform controls.</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setKillSwitchOpen(true)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${
                aiEnabled
                  ? 'border-accent-border bg-accent-soft text-accent-text hover:bg-accent-soft'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-500 hover:bg-rose-500/25'
              }`}
            >
              <Power className="h-4 w-4" />
              <span>Smart Assistant: {aiEnabled ? 'Operational' : 'Paused'}</span>
            </button>
          </div>
          {overviewError && <p className="text-xs text-rose-500">{overviewError}</p>}

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-hairline bg-surface p-4">
              <span className="text-xs text-ink-secondary">Total Users</span>
              <div className="mt-1 text-2xl font-bold text-ink tabular-nums">{overview ? overview.total_users : '-'}</div>
              <p className="mt-0.5 text-[10px] text-ink-muted">Registered profiles</p>
            </div>
            <div className="rounded-2xl border border-hairline bg-surface p-4">
              <span className="text-xs text-ink-secondary">Active Trials &amp; Comps</span>
              <div className="mt-1 text-2xl font-bold text-sky-500 tabular-nums">{overview ? overview.active_trials : '-'}</div>
              <p className="mt-0.5 text-[10px] text-ink-muted">Elevated tier access</p>
            </div>
            <div className="rounded-2xl border border-hairline bg-surface p-4">
              <span className="text-xs text-ink-secondary">Suspended Accounts</span>
              <div className="mt-1 text-2xl font-bold text-rose-500 tabular-nums">{overview ? overview.suspended_accounts : '-'}</div>
              <p className="mt-0.5 text-[10px] text-ink-muted">Blocked from smart features</p>
            </div>
            <div className="rounded-2xl border border-hairline bg-surface p-4">
              <span className="text-xs text-ink-secondary">Today&apos;s Total Calls</span>
              <div className="mt-1 text-2xl font-bold text-accent-text tabular-nums">{overview ? overview.todays_total_calls : '-'}</div>
              <p className="mt-0.5 text-[10px] text-ink-muted">UTC daily volume</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-hairline pb-3">
            {[
              { id: 'directory' as const, label: 'User Directory', icon: Users },
              { id: 'usage' as const, label: 'Usage Monitor', icon: Activity },
              { id: 'audit' as const, label: 'Audit Log', icon: FileText },
              { id: 'ops' as const, label: 'Test & Ops Triggers', icon: Zap },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-accent text-on-accent'
                    : 'border border-hairline bg-surface text-ink-secondary hover:text-ink hover:border-strong'
                }`}
              >
                <tab.icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {activeTab === 'directory' && (
            <UserDirectoryTab refreshSignal={refreshSignal} onSelectTrial={setTrialUser} onSelectSuspend={setSuspendUser} />
          )}
          {activeTab === 'usage' && <UsageMonitorTab onSuspendRequest={handleSuspendFromUsage} />}
          {activeTab === 'audit' && <AuditLogTab />}
          {activeTab === 'ops' && <TestOpsTriggersTab onStateMutated={triggerRefresh} />}
        </div>
      </div>

      <AdminKillSwitchModal
        isOpen={killSwitchOpen}
        currentEnabled={aiEnabled}
        onClose={() => setKillSwitchOpen(false)}
        onConfirm={async (nextEnabled) => {
          await adminService.toggleSystemAssistant(nextEnabled)
          triggerRefresh()
        }}
      />

      <GrantTrialModal
        user={trialUser}
        onClose={() => setTrialUser(null)}
        onGrant={async (params) => {
          await adminService.grantTrial(params)
          triggerRefresh()
        }}
      />

      <SuspendUserModal
        user={suspendUser}
        onClose={() => setSuspendUser(null)}
        onConfirm={async (params) => {
          await adminService.setBanStatus(params)
          triggerRefresh()
        }}
      />
    </>
  )
}
