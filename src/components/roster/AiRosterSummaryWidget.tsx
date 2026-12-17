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
    <div className="rounded-xl border border-hairline bg-surface p-6">
      <div className="flex items-center justify-between pb-4 border-b border-hairline">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent-text border border-accent-border">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-ink">Weekly Roster Briefing</h2>
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent-text border border-accent-border uppercase tracking-wider">
                System Notes
              </span>
            </div>
            <p className="text-xs tabular-nums text-ink-secondary">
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
          className="flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-subtle px-2.5 py-1 text-xs text-ink-secondary transition-colors hover:border-strong hover:text-ink"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="mt-4 h-32 rounded-xl bg-surface-subtle border border-hairline animate-pulse" />
      ) : !data ? (
        <div className="mt-4 rounded-xl bg-surface-subtle p-8 border border-hairline text-center">
          <Zap className="mx-auto h-8 w-8 text-ink-muted mb-2" />
          <p className="text-sm font-medium text-ink">No Roster Summary available yet</p>
          <p className="text-xs text-ink-secondary mt-1 max-w-md mx-auto">
            Briefings update automatically as clients record nutrition and daily activity.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 rounded-xl bg-surface-subtle p-4 border border-hairline">
            <p className="text-sm leading-relaxed text-ink">{data.text || 'No summary text generated.'}</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
              <span className="text-[11px] font-medium text-ink-secondary">Avg Consistency</span>
              <div className="mt-1 flex items-baseline gap-1 text-lg font-bold tabular-nums text-accent-text">
                {data.overview.avgAdherence !== undefined ? `${data.overview.avgAdherence}%` : 'N/A'}
                {data.overview.avgAdherence !== undefined && (
                  <TrendingUp className="h-3.5 w-3.5 inline text-accent-text" />
                )}
              </div>
            </div>
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
              <span className="text-[11px] font-medium text-ink-secondary">Logged Meals</span>
              <div className="mt-1 text-lg font-bold tabular-nums text-ink">
                {data.overview.loggedMeals !== undefined ? data.overview.loggedMeals : 0}
              </div>
            </div>
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
              <span className="text-[11px] font-medium text-ink-secondary">Active Clients</span>
              <div className="mt-1 text-lg font-bold tabular-nums text-ink">
                {data.overview.activeClients !== undefined ? data.overview.activeClients : 0}
              </div>
            </div>
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
              <span className="text-[11px] font-medium text-ink-secondary">Amber Telemetry</span>
              <div className="mt-1 text-lg font-bold tabular-nums text-amber-500">
                {data.overview.amberAlerts !== undefined ? data.overview.amberAlerts : 0}
              </div>
            </div>
          </div>

          {data.items && data.items.length > 0 && (
            <div className="mt-4 space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">Priority Interventions</span>
              <div className="grid gap-2 sm:grid-cols-2">
                {data.items.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 rounded-xl border border-hairline bg-surface-subtle p-3 text-xs">
                    {item.severity === 'high' ? (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                    ) : item.severity === 'medium' ? (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
                    )}
                    <div>
                      <div className="font-semibold text-ink">{item.name}</div>
                      <p className="mt-0.5 text-ink-secondary leading-snug">{item.note}</p>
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

