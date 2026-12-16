import {
  Check,
  Zap,
  ChefHat,
  Activity,
  Users,
  Loader2,
  TrendingUp,
} from 'lucide-react'
import type { MarketplaceAddon } from './addonCatalog'

interface AddonMarketplaceCardProps {
  addon: MarketplaceAddon
  isActive: boolean
  onToggle?: (key: string) => void
  onManage?: (addon: MarketplaceAddon) => void
  onPurchase?: (addon: MarketplaceAddon) => void
  disabled?: boolean
  isLoading?: boolean
}

export const AddonMarketplaceCard = ({
  addon,
  isActive,
  onToggle,
  onManage,
  onPurchase,
  disabled,
  isLoading,
}: AddonMarketplaceCardProps) => {
  const getIcon = () => {
    switch (addon.icon) {
      case 'kitchen':
        return <ChefHat className="h-5 w-5 text-emerald-400" />
      case 'automation':
        return <Activity className="h-5 w-5 text-emerald-400" />
      case 'adaptive':
        return <TrendingUp className="h-5 w-5 text-emerald-400" />
      case 'seats':
        return <Users className="h-5 w-5 text-emerald-400" />
      default:
        return <Zap className="h-5 w-5 text-emerald-400" />
    }
  }

  const handleAction = () => {
    if (isActive) {
      if (onManage) {
        onManage(addon)
      } else {
        onToggle?.(addon.key)
      }
    } else if (onPurchase) {
      onPurchase(addon)
    } else {
      onToggle?.(addon.key)
    }
  }

  return (
    <div
      className={`relative flex flex-col justify-between rounded-2xl border p-5 backdrop-blur transition-all ${
        isActive
          ? 'border-emerald-500/50 bg-emerald-500/5 shadow-lg'
          : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
      }`}
    >
      <div>
        <div className="flex items-center justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800 border border-zinc-700">
            {getIcon()}
          </div>
          <span className="font-mono text-sm font-bold text-white">{addon.priceMonthly}</span>
        </div>

        <div className="mt-4">
          <div className="flex items-center gap-2">
            <h4 className="text-base font-semibold text-white">{addon.title}</h4>
            {isActive && (
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                ACTIVE
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">{addon.description}</p>
        </div>

        {addon.includedFeatures && addon.includedFeatures.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {addon.includedFeatures.map((feat) => (
              <li key={feat} className="flex items-center gap-2 text-[11px] text-zinc-300">
                <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Client Inheritance explanation */}
        <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/80 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
            <Zap className="h-3 w-3" />
            <span>Client Inheritance Lineage</span>
          </div>
          <p className="mt-1 text-[11px] text-zinc-300 leading-snug">{addon.inheritedFeature}</p>
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-zinc-800/80 flex justify-end">
        <button
          onClick={handleAction}
          disabled={disabled || isLoading}
          className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
            isActive
              ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
              : 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400 disabled:opacity-50'
          }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Redirecting to secure checkout...</span>
            </>
          ) : isActive ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Active Plan</span>
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Purchase Add-On</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}


