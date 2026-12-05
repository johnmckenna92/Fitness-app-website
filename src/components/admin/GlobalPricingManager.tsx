import { useState } from 'react'
import { DollarSign, Check, ShieldAlert } from 'lucide-react'

export const GlobalPricingManager = () => {
  const [starterPrice, setStarterPrice] = useState('0')
  const [proAthletePrice, setProAthletePrice] = useState('9.99')
  const [independentCoachPrice, setIndependentCoachPrice] = useState('49.99')
  const [ocrAddonPrice, setOcrAddonPrice] = useState('14.99')
  const [cookingAddonPrice, setCookingAddonPrice] = useState('9.99')
  const [plannerAddonPrice, setPlannerAddonPrice] = useState('19.99')
  const [saved, setSaved] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <DollarSign className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Global Pricing & Module Catalog Controls</h3>
            <p className="text-xs text-zinc-400">Restricted platform owner control to configure UK GBP retail price points</p>
          </div>
        </div>
        {saved && (
          <div className="flex items-center gap-1.5 text-xs text-emerald-400">
            <Check className="h-3.5 w-3.5" />
            <span>Pricing updated globally</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Base Subscription Tiers (£ GBP / mo)
          </span>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Basic Protocol (Free)</label>
              <input
                type="text"
                value={starterPrice}
                onChange={(e) => setStarterPrice(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Pro Athlete (£9.99)</label>
              <input
                type="text"
                value={proAthletePrice}
                onChange={(e) => setProAthletePrice(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Independent Coach (£49.99)</label>
              <input
                type="text"
                value={independentCoachPrice}
                onChange={(e) => setIndependentCoachPrice(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-800">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Modular Enterprise Add-Ons (£ GBP / mo)
          </span>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Smart Recipe Scanner</label>
              <input
                type="text"
                value={ocrAddonPrice}
                onChange={(e) => setOcrAddonPrice(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Hands-Free Cooking Mode</label>
              <input
                type="text"
                value={cookingAddonPrice}
                onChange={(e) => setCookingAddonPrice(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Adaptive Macro Suggestions</label>
              <input
                type="text"
                value={plannerAddonPrice}
                onChange={(e) => setPlannerAddonPrice(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400 transition-colors"
          >
            <ShieldAlert className="h-4 w-4" />
            <span>Publish Global Pricing Changes</span>
          </button>
        </div>
      </form>
    </div>
  )
}
