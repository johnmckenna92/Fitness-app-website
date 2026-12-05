import React, { useState } from 'react'
import { Save } from 'lucide-react'

interface NotificationsTabProps {
  onToast: (msg: string) => void
}

export const NotificationsTab: React.FC<NotificationsTabProps> = ({ onToast }) => {
  const [emailNewClient, setEmailNewClient] = useState<boolean>(true)
  const [alertMacroMiss, setAlertMacroMiss] = useState<boolean>(true)
  const [weeklyDigest, setWeeklyDigest] = useState<boolean>(false)
  const [pushComplianceWarning, setPushComplianceWarning] = useState<boolean>(true)
  const [saving, setSaving] = useState<boolean>(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      onToast('Notification alert preferences saved!')
    }, 350)
  }

  const items = [
    {
      id: 'email-client',
      title: 'New Client Onboarding Alerts',
      desc: 'Email me immediately when an athlete signs up via my coach invite link.',
      checked: emailNewClient,
      toggle: () => setEmailNewClient(!emailNewClient),
    },
    {
      id: 'macro-miss',
      title: 'Macro Target Variance Alerts',
      desc: 'Alert me in the dashboard if an active client misses target macros by >20% for 3 consecutive days.',
      checked: alertMacroMiss,
      toggle: () => setAlertMacroMiss(!alertMacroMiss),
    },
    {
      id: 'push-warning',
      title: 'Meal Log Deviation Alerts',
      desc: 'Highlight flagged logs in telemetry if single-meal caloric density deviates >35% from prescribed schedule.',
      checked: pushComplianceWarning,
      toggle: () => setPushComplianceWarning(!pushComplianceWarning),
    },
    {
      id: 'weekly-digest',
      title: 'Weekly Executive Compliance Digest',
      desc: 'Receive an automated Monday morning summary detailing roster adherence rates and variance rankings.',
      checked: weeklyDigest,
      toggle: () => setWeeklyDigest(!weeklyDigest),
    },
  ]

  return (
    <div className="p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-6">
      <div>
        <h2 className="text-base font-bold text-zinc-900 dark:text-white">Coach Notifications & Telemetry Alerts</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          Configure real-time notifications for client compliance and onboarding milestones.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800"
          >
            <div className="pr-4">
              <p className="text-xs font-semibold text-zinc-900 dark:text-white">{item.title}</p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{item.desc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={item.checked}
              onClick={item.toggle}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                item.checked ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  item.checked ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        ))}

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Notification Preferences'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
