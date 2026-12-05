import { useState, useEffect } from 'react'
import { Zap, AlertCircle, CheckCircle2, TrendingUp, RefreshCw } from 'lucide-react'
import { supabase } from '../../lib/supabase'

interface AiSummaryData {
  start: string
  end: string
  text: string
  overview: {
    avgAdherence?: number
    loggedMeals?: number
    activeClients?: number
    amberAlerts?: number
  }
  items: Array<{ name: string; note: string; severity: 'high' | 'medium' | 'low' }>
}

export const AiRosterSummaryWidget = ({ trainerId }: { trainerId?: string }) => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<AiSummaryData | null>(null)

  useEffect(() => {
    async function load() {
      if (!trainerId) return
      setLoading(true)
      try {
        const { data: row } = await supabase
          .from('ai_roster_summaries')
          .select('*')
          .eq('trainer_id', trainerId)
          .order('generated_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (row) {
          setData({
            start: row.summary_period_start,
            end: row.summary_period_end,
            text: row.ai_summary_text,
            overview: (row.metrics_overview as unknown as AiSummaryData['overview']) || {},
            items: (row.action_items as unknown as AiSummaryData['items']) || [],
          })
        } else {
          setData(null)
        }
      } catch (err) {
        console.error('Summary generation error:', err)
        setData(null)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [trainerId])

  return (
    <div className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-zinc-900/80 p-6 backdrop-blur shadow-xl">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-white">Weekly Client Summary</h2>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
                System Notes
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              {data ? `Period: ${data.start} to ${data.end}` : 'Weekly client telemetry report'}
            </p>
          </div>
        </div>
        <button
          onClick={async () => {
            if (!trainerId) return
            setLoading(true)
            try {
              const { data: row } = await supabase
                .from('ai_roster_summaries')
                .select('*')
                .eq('trainer_id', trainerId)
                .order('generated_at', { ascending: false })
                .limit(1)
                .maybeSingle()

              if (row) {
                setData({
                  start: row.summary_period_start,
                  end: row.summary_period_end,
                  text: row.ai_summary_text,
                  overview: (row.metrics_overview as unknown as AiSummaryData['overview']) || {},
                  items: (row.action_items as unknown as AiSummaryData['items']) || [],
                })
              } else {
                setData(null)
              }
            } catch (err) {
              console.error('Refresh error:', err)
              setData(null)
            } finally {
              setLoading(false)
            }
          }}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-800/60 px-2.5 py-1 text-xs text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="mt-4 h-32 rounded-xl bg-zinc-950/40 border border-zinc-800/80 animate-pulse" />
      ) : !data ? (
        <div className="mt-4 rounded-xl bg-zinc-950/40 p-8 border border-zinc-800/80 text-center">
          <Zap className="mx-auto h-8 w-8 text-zinc-600 mb-2" />
          <p className="text-sm font-medium text-zinc-300">No Client Summary available yet</p>
          <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto">
            Summaries update automatically as clients record nutrition and daily activity.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 rounded-xl bg-zinc-950/60 p-4 border border-zinc-800/80">
            <p className="text-sm leading-relaxed text-zinc-200">{data.text || 'No summary text generated.'}</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-3">
              <span className="text-[11px] font-medium text-zinc-400">Avg Adherence</span>
              <div className="mt-1 flex items-baseline gap-1 text-lg font-bold text-emerald-400">
                {data.overview.avgAdherence !== undefined ? `${data.overview.avgAdherence}%` : 'N/A'}
                {data.overview.avgAdherence !== undefined && (
                  <TrendingUp className="h-3.5 w-3.5 inline text-emerald-400" />
                )}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-3">
              <span className="text-[11px] font-medium text-zinc-400">Logged Meals</span>
              <div className="mt-1 text-lg font-bold text-white">
                {data.overview.loggedMeals !== undefined ? data.overview.loggedMeals : 0}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-3">
              <span className="text-[11px] font-medium text-zinc-400">Active Clients</span>
              <div className="mt-1 text-lg font-bold text-white">
                {data.overview.activeClients !== undefined ? data.overview.activeClients : 0}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-3">
              <span className="text-[11px] font-medium text-zinc-400">Amber Telemetry</span>
              <div className="mt-1 text-lg font-bold text-amber-400">
                {data.overview.amberAlerts !== undefined ? data.overview.amberAlerts : 0}
              </div>
            </div>
          </div>

          {data.items && data.items.length > 0 && (
            <div className="mt-4 space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Priority Interventions</span>
              <div className="grid gap-2 sm:grid-cols-2">
                {data.items.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/30 p-3 text-xs">
                    {item.severity === 'high' ? (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    ) : item.severity === 'medium' ? (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                    <div>
                      <div className="font-semibold text-white">{item.name}</div>
                      <p className="mt-0.5 text-zinc-300 leading-snug">{item.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

