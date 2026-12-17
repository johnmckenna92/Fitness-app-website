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
        return <ChefHat className="h-5 w-5 text-accent-text" />
      case 'automation':
        return <Activity className="h-5 w-5 text-accent-text" />
      case 'adaptive':
        return <TrendingUp className="h-5 w-5 text-accent-text" />
      case 'seats':
        return <Users className="h-5 w-5 text-accent-text" />
      default:
        return <Zap className="h-5 w-5 text-accent-text" />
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
      className={`relative flex flex-col justify-between rounded-xl border p-5 transition-colors ${
        isActive
          ? 'border-accent-border bg-accent-soft'
          : 'border-hairline bg-surface hover:border-strong'
      }`}
    >
      <div>
        <div className="flex items-center justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-subtle border border-hairline">
            {getIcon()}
          </div>
          <span className="font-mono tabular-nums text-sm font-bold text-ink">{addon.priceMonthly}</span>
        </div>

        <div className="mt-4">
          <div className="flex items-center gap-2">
            <h4 className="text-base font-semibold text-ink">{addon.title}</h4>
            {isActive && (
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent-text border border-accent-border">
                ACTIVE
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs text-ink-secondary leading-relaxed">{addon.description}</p>
        </div>

        {addon.includedFeatures && addon.includedFeatures.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {addon.includedFeatures.map((feat) => (
              <li key={feat} className="flex items-center gap-2 text-[11px] text-ink-secondary">
                <Check className="h-3.5 w-3.5 text-accent-text shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Client Inheritance explanation */}
        <div className="mt-4 rounded-xl border border-hairline bg-surface-subtle p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-accent-text">
            <Zap className="h-3 w-3" />
            <span>Client Inheritance Lineage</span>
          </div>
          <p className="mt-1 text-[11px] text-ink-secondary leading-snug">{addon.inheritedFeature}</p>
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-hairline flex justify-end">
        <button
          onClick={handleAction}
          disabled={disabled || isLoading}
          className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            isActive
              ? 'border border-accent-border bg-accent-soft text-accent-text hover:bg-surface-subtle'
              : 'bg-accent text-on-accent hover:bg-accent-hover disabled:opacity-50'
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


