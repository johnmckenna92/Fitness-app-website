import { useState } from 'react'
import { Send, Bell, Check } from 'lucide-react'

interface PushNotificationSenderProps {
  clientId: string
  clientName: string
}

interface PredefinedNotification {
  id: string
  title: string
  body: string
  category: 'reminder' | 'kudos' | 'protocol'
}

const PREDEFINED: PredefinedNotification[] = [
  {
    id: 'macro_checkin',
    title: 'Macro Protocol Check-In',
    body: 'Friendly nudge from your coach: Take 30 seconds to log today’s lunch and hydration.',
    category: 'reminder',
  },
  {
    id: 'streak_praise',
    title: 'Great Adherence Streak!',
    body: 'Solid consistency this week! Your coach noticed your verified protein streak.',
    category: 'kudos',
  },
  {
    id: 'steps_prompt',
    title: 'Mobility & Step Target',
    body: 'Step telemetry is sitting just below the green band today. Let’s get a 15-min walk in!',
    category: 'protocol',
  },
  {
    id: 'hydration_alert',
    title: 'Hydration Target',
    body: 'Remember to hit your 2.5L water target before your scheduled training session.',
    category: 'reminder',
  },
]

export const PushNotificationSender = ({ clientName }: PushNotificationSenderProps) => {
  const [selected, setSelected] = useState<string>(PREDEFINED[0].id)
  const [dispatching, setDispatching] = useState(false)
  const [sentLog, setSentLog] = useState<string | null>(null)

  const handleSend = () => {
    const item = PREDEFINED.find((p) => p.id === selected)
    if (!item) return
    setDispatching(true)
    setSentLog(null)

    // Simulate Edge Function dispatch
    setTimeout(() => {
      setDispatching(false)
      setSentLog(`Dispatched "${item.title}" to ${clientName}'s mobile app.`)
      setTimeout(() => setSentLog(null), 4000)
    }, 700)
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur">
      <div className="flex items-center space-x-3 pb-4 border-b border-zinc-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
          <Bell className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-white">Pre-Defined Push Dispatcher</h3>
          <p className="text-xs text-zinc-400">Trigger immediate nudge notifications directly to athlete device</p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <div className="grid gap-2 sm:grid-cols-2">
          {PREDEFINED.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item.id)}
              className={`rounded-xl border p-3 text-left transition-all ${
                selected === item.id
                  ? 'border-emerald-500 bg-emerald-500/10 shadow-sm'
                  : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">{item.title}</span>
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-zinc-400">
                  {item.category}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-zinc-300 leading-snug">{item.body}</p>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          {sentLog ? (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400">
              <Check className="h-3.5 w-3.5" />
              <span>{sentLog}</span>
            </div>
          ) : (
            <span className="text-[11px] text-zinc-500">Delivered via APNs / FCM edge pipeline</span>
          )}

          <button
            onClick={handleSend}
            disabled={dispatching}
            className="flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-sky-400 transition-colors disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{dispatching ? 'Dispatching...' : 'Send Push Alert'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
