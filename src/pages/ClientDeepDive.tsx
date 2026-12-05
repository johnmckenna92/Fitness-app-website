import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ChevronRight, Users, Lock, ArrowRight, Smartphone } from 'lucide-react'
import { SEO } from '../components/seo/SEO'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { TileEditorCanvas } from '../components/client-deep-dive/tile-editor/TileEditorCanvas'
import { MacroGovernancePanel } from '../components/client-deep-dive/MacroGovernancePanel'
import { TrainingAndActivityPanel } from '../components/client-deep-dive/TrainingAndActivityPanel'
import { WeightTelemetryPanel } from '../components/client-deep-dive/WeightTelemetryPanel'
import { PushNotificationSender } from '../components/client-deep-dive/PushNotificationSender'
import type { Tables } from '../types/database'

type Profile = Tables<'profiles'>

export const ClientDeepDive = () => {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [client, setClient] = useState<Profile | null>(null)
  const [activeAddons, setActiveAddons] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      if (!id || !user) return
      setLoading(true)
      try {
        const { data: clientProfile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', id)
          .eq('trainer_id', user.id)
          .single()

        if (error) console.error('Error fetching client:', error.message)
        if (clientProfile) setClient(clientProfile)

        const { data: license } = await supabase
          .from('trainer_licenses')
          .select('add_ons')
          .eq('trainer_id', user.id)
          .maybeSingle()

        if (license?.add_ons && Array.isArray(license.add_ons)) {
          setActiveAddons(license.add_ons as string[])
        }
      } catch (err) {
        console.error('Deep-dive error:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [id, user])

  const hasTileEditorAddon = activeAddons.includes('bespoke_tile_editor')

  return (
    <>
      <SEO
        title={`${client?.full_name || 'Client'} Control Hub | MacroStack Trainer Workspace`}
        description="Athlete control hub with Web-to-Mobile Tile Editor, macro tolerance protocols, and push dispatcher."
      />

      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
          {/* Streamlined Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-400">
            <Link
              to="/roster"
              className="flex items-center gap-1.5 font-medium hover:text-emerald-400 transition-colors"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Active Roster</span>
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
            <span className="font-semibold text-zinc-200 truncate">
              {client?.full_name || 'Athlete Deep Dive'}
            </span>
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
            <div className="flex items-center space-x-4">
              <Link
                to="/roster"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:border-emerald-500/50 hover:bg-zinc-800 hover:text-white transition-all shadow-sm"
              >
                <ArrowLeft className="h-4 w-4 text-emerald-400" />
                <span>Back to Roster</span>
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-white">
                    {client?.full_name || 'Client Protocol & Mobile Config'}
                  </h1>
                  {client?.account_number && (
                    <span className="rounded bg-zinc-800 px-2 py-0.5 text-xs font-mono text-zinc-400">
                      {client.account_number}
                    </span>
                  )}
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
                    State: {client?.client_state || 'active'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  Manage athlete target variance, push alerts, and configure their mobile home screen widgets.
                </p>
              </div>
            </div>

            <Link
              to={`/trainer-dashboard/client/${client?.id || ''}`}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:text-white"
            >
              View Historical Meal Logs
            </Link>
          </div>

          {loading ? (
            <div className="h-96 rounded-2xl border border-zinc-800 bg-zinc-900/40 animate-pulse" />
          ) : client ? (
            <div className="space-y-8">
              
              {/* Per-Client UI Configuration Override */}
              {hasTileEditorAddon ? (
                <TileEditorCanvas
                  trainerId={user?.id || ''}
                  client={client}
                  onClientUpdated={(updated) => setClient({ ...client, ...updated })}
                  activeAddons={activeAddons}
                />
              ) : (
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-500">
                      <Lock className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Smartphone className="h-4 w-4 text-emerald-400" />
                        <span className="text-sm font-semibold text-white">Bespoke Tile Editor</span>
                        <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-400 border border-zinc-700">
                          ADD-ON LOCKED
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">
                        Unlock custom mobile home screen layouts and per-client widget overrides in the marketplace.
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/add-ons"
                    className="inline-flex items-center gap-1.5 shrink-0 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 transition"
                  >
                    <span>Enable in Marketplace</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              {/* Macro Governance */}
              <MacroGovernancePanel
                client={client}
                onClientUpdated={(updated) => setClient({ ...client, ...updated })}
              />

              {/* Training Schedule & Dynamic Activity */}
              <TrainingAndActivityPanel
                client={client}
                activeAddons={activeAddons}
                onClientUpdated={(updated) => setClient({ ...client, ...updated })}
              />

              {/* Weigh-In Schedule & Consented Weight Trend */}
              <WeightTelemetryPanel
                client={client}
                onClientUpdated={(updated) => setClient({ ...client, ...updated })}
              />

              {/* Push Notifications */}
              <PushNotificationSender
                clientId={client.id}
                clientName={client.full_name || 'Athlete'}
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
              Athlete profile not found. Return to <Link to="/roster" className="text-emerald-400 underline">Roster</Link>.
            </div>
          )}
        </div>
      </div>
    </>
  )
}