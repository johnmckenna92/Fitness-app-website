import type { TrainerAddonSuiteKey } from '../../types/database'

export type AddonIcon =
  | 'kitchen'
  | 'automation'
  | 'adaptive'
  | 'seats'

export interface MarketplaceAddon {
  key: string
  title: string
  description: string
  priceMonthly: string
  priceId: string
  inheritedFeature: string
  includedFeatures?: string[]
  icon: AddonIcon
}

export const LEGACY_ADDON_SUITE_MAP: Record<string, TrainerAddonSuiteKey> = {
  smart_label_scanner: 'smart_kitchen',
  web_recipe_importer: 'smart_kitchen',
  cooking_mode: 'smart_kitchen',
  ai_meal_planner: 'smart_kitchen',
  grocery_analytics: 'smart_kitchen',
  telemetry_flags: 'coach_automation',
  push_triggers: 'coach_automation',
  intelligent_coach_chat: 'coach_automation',
  adaptive_training_blueprint: 'adaptive_performance',
  dynamic_activity_level: 'adaptive_performance',
}

export function isAddonSuiteActive(activeAddons: string[], suiteOrLegacyKey: string): boolean {
  if (!Array.isArray(activeAddons) || activeAddons.length === 0) return false
  if (activeAddons.includes(suiteOrLegacyKey)) return true

  const targetSuite = LEGACY_ADDON_SUITE_MAP[suiteOrLegacyKey] ?? suiteOrLegacyKey
  if (activeAddons.includes(targetSuite)) return true

  return activeAddons.some((key) => LEGACY_ADDON_SUITE_MAP[key] === targetSuite)
}

export const ADDON_SUITES: MarketplaceAddon[] = [
  {
    key: 'smart_kitchen',
    title: 'Smart Kitchen Suite',
    description: 'Complete meal preparation and nutrition capture toolkit for your rostered athletes.',
    priceMonthly: '£14.99/mo',
    priceId: 'price_smart_kitchen',
    inheritedFeature: 'Athletes gain Smart Label Scanner, Web Recipe Importer, Hands-Free Cooking Mode, and Dynamic Meal Planner with zero paywalls.',
    includedFeatures: [
      'Smart Label Scanner',
      'Web Recipe Importer',
      'Hands-Free Cooking Mode',
      'Dynamic Meal Planner',
    ],
    icon: 'kitchen',
  },
  {
    key: 'coach_automation',
    title: 'Coach Automation Suite',
    description: 'Proactive adherence monitoring, automated check-in sequences, and smart client guidance.',
    priceMonthly: '£14.99/mo',
    priceId: 'price_coach_automation',
    inheritedFeature: 'Athletes receive timely weigh-in reminders, contextual push triggers, and 24/7 Intelligent Coach Chat support.',
    includedFeatures: [
      'Adherence Telemetry Flags',
      'Pre-Defined Push Triggers',
      'Automated Weigh-In Reminders',
    ],
    icon: 'automation',
  },
  {
    key: 'adaptive_performance',
    title: 'Adaptive Performance Suite',
    description: 'Wearable-driven training day detection and rolling 7-day expenditure calibration.',
    priceMonthly: '£14.99/mo',
    priceId: 'price_adaptive_performance',
    inheritedFeature: 'Athletes benefit from Adaptive Training Blueprint and Dynamic Activity Level TDEE scaling without overwriting coach baselines.',
    includedFeatures: [
      'Adaptive Training Blueprint',
      'Dynamic Activity Level (wearable TDEE scaling)',
    ],
    icon: 'adaptive',
  },
]

export const SEAT_CAPACITY_UPGRADES: MarketplaceAddon[] = [
  {
    key: 'client_seats_10',
    title: '10 Client Seats',
    description: 'Expand your coaching roster capacity to 10 active athlete seats.',
    priceMonthly: '£29.99/mo',
    priceId: 'price_client_seats_10',
    inheritedFeature: 'Grants access for up to 10 clients with full inheritance of your active capability suites.',
    icon: 'seats',
  },
  {
    key: 'client_seats_25',
    title: '25 Client Seats',
    description: 'Scale your independent coaching practice with up to 25 active athlete seats.',
    priceMonthly: '£49.99/mo',
    priceId: 'price_client_seats_25',
    inheritedFeature: 'Grants access for up to 25 clients with full inheritance of your active capability suites.',
    icon: 'seats',
  },
  {
    key: 'client_seats_unlimited',
    title: 'Unlimited Roster',
    description: 'Uncapped active athlete seats for high-volume coaching teams and studios.',
    priceMonthly: '£99.99/mo',
    priceId: 'price_client_seats_unlimited',
    inheritedFeature: 'Grants unlimited client seats with full inheritance of your active capability suites.',
    icon: 'seats',
  },
]

export const ADDON_CATALOG: MarketplaceAddon[] = [
  ...ADDON_SUITES,
  ...SEAT_CAPACITY_UPGRADES,
]


