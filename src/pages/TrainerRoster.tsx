import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Users, ShoppingBag } from 'lucide-react'
import { SEO } from '../components/seo/SEO'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { AiRosterSummaryWidget } from '../components/roster/AiRosterSummaryWidget'
import { CustomFlagBuilder } from '../components/roster/CustomFlagBuilder'
import { TelemetryLineGraph } from '../components/roster/TelemetryLineGraph'
import { SingleUseInviteGenerator } from '../components/roster/SingleUseInviteGenerator'
import { ActiveRosterList } from '../components/roster/ActiveRosterList'
import type { Tables } from '../types/database'

type Profile = Tables<'profiles'>

export const TrainerRoster = () => {
  const { user } = useAuth()
  const [clients, setClients] = useState<Profile[]>([])
  const [maxClients, setMaxClients] = useState<number>(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchRoster() {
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
    }
    fetchRoster()
  }, [user])

  const occupiedSeats = clients.filter(
    (c) => (c.client_state || 'active') === 'active' || c.client_state === 'frozen'
  ).length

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
        title="Clients & Telemetry | MacroStack Trainer Workspace"
        description="Comprehensive enterprise personal training CRM with weekly client summaries, custom alerting logic, and live telemetry multi-streams."
      />

      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Clients
                </h1>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
                  Client Workspace
                </span>
              </div>
              <p className="mt-1 text-sm text-zinc-400">
                Weekly client summaries, customizable alerting logic flags, and active client management.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/add-ons"
                className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 hover:border-emerald-500/50 hover:text-white transition-colors"
              >
                <ShoppingBag className="h-4 w-4 text-emerald-400" />
                <span>Licenses & Features</span>
              </Link>
              <Link
                to="/trainer-dashboard"
                className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-colors"
              >
                <Users className="h-4 w-4" />
                <span>Client Overview</span>
              </Link>
            </div>
          </div>

          {/* Weekly Client Summary Widget */}
          <AiRosterSummaryWidget trainerId={user?.id} />

          {/* Telemetry Line Graph */}
          <TelemetryLineGraph clientIds={clients.map((c) => c.id)} />

          {/* Custom Query-Based Flags Builder */}
          <CustomFlagBuilder />

          {/* Single-Use Invite Link Generator */}
          <SingleUseInviteGenerator
            trainerId={user?.id}
            occupiedSeats={occupiedSeats}
            maxClients={maxClients}
          />

          {/* Active Clients List & Inactive/Paused Quarantined Drawer */}
          <ActiveRosterList
            clients={clients}
            loading={loading}
            onUpdateClientState={handleUpdateClientState}
          />
        </div>
      </div>
    </>
  )
}
