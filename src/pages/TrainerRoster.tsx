import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { UserPlus, ShoppingBag, ChevronDown, ChevronUp, BarChart3, Bell } from 'lucide-react'
import { SEO } from '../components/seo/SEO'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { AiRosterSummaryWidget } from '../components/roster/AiRosterSummaryWidget'
import { CustomFlagBuilder } from '../components/roster/CustomFlagBuilder'
import { TelemetryLineGraph } from '../components/roster/TelemetryLineGraph'
import { ActiveRosterList } from '../components/roster/ActiveRosterList'
import { InviteClientModal } from '../components/trainer/InviteClientModal'
import type { Tables } from '../types/database'

type Profile = Tables<'profiles'>

export const TrainerRoster = () => {
  const { user } = useAuth()
  const [clients, setClients] = useState<Profile[]>([])
  const [maxClients, setMaxClients] = useState<number>(1)
  const [loading, setLoading] = useState(true)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [showInsights, setShowInsights] = useState(false)

  const fetchRoster = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [rosterRes, licenseRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('trainer_id', user.id)
          .order('full_name'),
        supabase
          .from('trainer_licenses')
          .select('max_clients')
          .eq('trainer_id', user.id)
          .maybeSingle(),
      ])

      if (rosterRes.error) {
        console.error('Error fetching roster:', rosterRes.error.message)
      }
      setClients(rosterRes.data || [])
      setMaxClients(licenseRes.data?.max_clients ?? 1)
    } catch (err) {
      console.error('Roster error:', err)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchRoster()
  }, [fetchRoster])

  const activeCount = clients.filter((c) => (c.client_state || 'active') === 'active').length
  const pausedCount = clients.filter((c) => c.client_state === 'frozen').length
  const occupiedSeats = activeCount + pausedCount

  const handleUpdateClientState = async (
    clientId: string,
    newState: 'active' | 'frozen' | 'deactivated'
  ) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ client_state: newState })
        .eq('id', clientId)

      if (error) {
        console.error('Update state failed:', error.message)
        return
      }

      setClients((prev) =>
        prev.map((c) => (c.id === clientId ? { ...c, client_state: newState } : c))
      )
    } catch (err) {
      console.error('State change err:', err)
    }
  }

  return (
    <>
      <SEO
        title="Clients & Telemetry | MacroStack Client Workspace"
        description="Independent coach workspace for client roster management, weekly briefings, and consistency telemetry."
      />

      <div className="min-h-screen bg-canvas text-ink">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-ink">Clients</h1>
                <span className="rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-text border border-accent-border">
                  Client Workspace
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-secondary">
                Select any client row to open their unified targets, Coach Hub, photos, and monthly statements.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/add-ons"
                className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-3.5 py-2 text-xs font-semibold text-ink-secondary hover:border-strong hover:text-ink transition-colors"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-accent-text" />
                <span>Licences &amp; Features</span>
              </Link>
              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-accent hover:bg-accent-hover px-4 py-2 text-xs font-semibold text-on-accent transition-colors"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Invite Client</span>
              </button>
            </div>
          </div>

          {/* Compact KPI Strip */}
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-xl border border-hairline bg-surface p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Active Clients
              </span>
              <p className="mt-1 text-2xl font-bold text-ink tabular-nums">{activeCount}</p>
            </div>
            <div className="rounded-xl border border-hairline bg-surface p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Paused Clients
              </span>
              <p className="mt-1 text-2xl font-bold text-ink tabular-nums">{pausedCount}</p>
            </div>
            <div className="rounded-xl border border-hairline bg-surface p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Licence Seats
              </span>
              <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
                {occupiedSeats} <span className="text-sm font-normal text-ink-muted">/ {maxClients >= 9999 ? '∞' : maxClients}</span>
              </p>
            </div>
          </div>

          {/* Primary Clients-First Table */}
          <ActiveRosterList
            clients={clients}
            loading={loading}
            onUpdateClientState={handleUpdateClientState}
          />

          {/* Secondary Collapsible Section: Weekly Briefing, Telemetry & Alert Rules */}
          <div className="rounded-xl border border-hairline bg-surface overflow-hidden">
            <button
              type="button"
              onClick={() => setShowInsights((v) => !v)}
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-surface-subtle transition-colors"
            >
              <div className="flex items-center gap-3">
                <BarChart3 className="h-4 w-4 text-accent-text" />
                <div>
                  <span className="text-sm font-semibold text-ink">
                    Weekly Briefing, Consistency Telemetry &amp; Alert Rules
                  </span>
                  <p className="text-[11px] text-ink-muted">
                    7-day roster trends, automated coaching digest, and customisable alert thresholds
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
                <Bell className="h-3.5 w-3.5 text-ink-muted" />
                <span>{showInsights ? 'Hide' : 'Expand'}</span>
                {showInsights ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </button>

            {showInsights && (
              <div className="p-5 border-t border-hairline space-y-6 bg-canvas">
                <AiRosterSummaryWidget trainerId={user?.id} />
                <TelemetryLineGraph clientIds={clients.map((c) => c.id)} />
                <CustomFlagBuilder />
              </div>
            )}
          </div>
        </div>
      </div>

      <InviteClientModal
        isOpen={inviteOpen}
        onClose={() => {
          setInviteOpen(false)
          void fetchRoster()
        }}
        occupiedSeats={occupiedSeats}
        maxClients={maxClients}
      />
    </>
  )
}
