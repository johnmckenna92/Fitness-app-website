import React from 'react'
import { useTheme, type ThemeMode } from '../../hooks/useTheme'
import { Sun, Moon, Laptop, Check, Scale, Info } from 'lucide-react'

export const PreferencesTab: React.FC = () => {
  const { theme, setTheme } = useTheme()

  const themeOptions: { mode: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { mode: 'light', label: 'Light', icon: Sun },
    { mode: 'dark', label: 'Dark', icon: Moon },
    { mode: 'system', label: 'System', icon: Laptop },
  ]

  return (
    <div className="p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-6">
      <div>
        <h2 className="text-base font-bold text-zinc-900 dark:text-white">Workspace Preferences</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          Customise interface aesthetics, dark-mode settings, and measurement standards.
        </p>
      </div>

      {/* Theme Toggle */}
      <div className="pb-6 border-b border-zinc-200 dark:border-zinc-800/80">
        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
          Interface Theme
        </label>
        <div className="grid grid-cols-3 gap-3 max-w-md">
          {themeOptions.map((opt) => {
            const Icon = opt.icon
            const isSelected = theme === opt.mode
            return (
              <button
                key={opt.mode}
                type="button"
                onClick={() => setTheme(opt.mode)}
                className={`flex flex-col items-center justify-center gap-2 p-3.5 rounded-xl border text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                    : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />}
              </button>
            )
          })}
        </div>
        <p className="text-[11px] text-zinc-500 mt-2">
          Stored in your local browser profile. System mode automatically mirrors your operating system color scheme.
        </p>
      </div>

      {/* Units & Localization */}
      <div>
        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
          Units of Measure
        </label>
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between max-w-lg">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-white">UK Metric Standards (g, kg, ml)</p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Strict UK & EU precision nutrition standards</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-md text-[10px] font-bold font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
            PLATFORM STANDARD
          </span>
        </div>
        <p className="text-[11px] text-zinc-500 mt-2 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span>All prescribed calories, macros (g), and liquid intakes (ml) are standardized platform-wide.</span>
        </p>
      </div>
    </div>
  )
}
