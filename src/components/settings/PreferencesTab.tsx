import React from 'react'
import { useTheme, type ThemeMode } from '../../hooks/useTheme'
import { Sun, Moon, Contrast, Laptop, Check, Scale, Info } from 'lucide-react'

export const PreferencesTab: React.FC = () => {
  const { theme, setTheme } = useTheme()

  const themeOptions: {
    mode: ThemeMode
    label: string
    description: string
    icon: React.ComponentType<{ className?: string }>
  }[] = [
    { mode: 'light', label: 'Light', description: 'Clinical daylight palette', icon: Sun },
    { mode: 'obsidian-dark', label: 'Obsidian Dark', description: 'Low-glare dark workspace', icon: Moon },
    { mode: 'high-contrast', label: 'High Contrast', description: 'WCAG AAA pure black', icon: Contrast },
    { mode: 'system', label: 'System', description: 'Follow OS appearance', icon: Laptop },
  ]

  return (
    <div className="p-6 rounded-xl bg-surface border border-hairline space-y-6">
      <div>
        <h2 className="text-base font-bold text-ink">Workspace Preferences</h2>
        <p className="text-xs text-ink-secondary mt-0.5">
          Tailor interface aesthetics, contrast settings, and measurement standards.
        </p>
      </div>

      {/* Theme Toggle */}
      <div className="pb-6 border-b border-hairline">
        <label className="block text-xs font-semibold text-ink-secondary mb-2">
          Interface Theme
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
          {themeOptions.map((opt) => {
            const Icon = opt.icon
            const isSelected = theme === opt.mode
            return (
              <button
                key={opt.mode}
                type="button"
                onClick={() => setTheme(opt.mode)}
                className={`flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl border text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-accent-soft border-accent text-accent-text'
                    : 'bg-surface-subtle border-hairline text-ink-secondary hover:border-strong hover:text-ink'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{opt.label}</span>
                <span className="text-[10px] font-normal text-ink-muted text-center leading-tight">{opt.description}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-accent-text" />}
              </button>
            )
          })}
        </div>
        <p className="text-[11px] text-ink-muted mt-2">
          Stored in your local browser profile. System mode automatically mirrors your operating system colour scheme.
        </p>
      </div>

      {/* Units & Localization */}
      <div>
        <label className="block text-xs font-semibold text-ink-secondary mb-2">
          Units of Measure
        </label>
        <div className="p-4 rounded-xl bg-surface-subtle border border-hairline flex items-center justify-between max-w-lg">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent-soft border border-accent-border flex items-center justify-center text-accent-text shrink-0">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-ink">UK Metric Standards (g, kg, ml)</p>
              <p className="text-[11px] text-ink-secondary">Strict UK &amp; EU precision nutrition standards</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-md text-[10px] font-bold font-mono bg-accent-soft text-accent-text border border-accent-border">
            PLATFORM STANDARD
          </span>
        </div>
        <p className="text-[11px] text-ink-muted mt-2 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-ink-muted shrink-0" />
          <span>All prescribed calories, macros (g), and liquid intakes (ml) are standardised platform-wide.</span>
        </p>
      </div>
    </div>
  )
}
