import { loadStripe, type Stripe } from '@stripe/stripe-js'

export const STRIPE_PRICE_MAP: Record<string, string> = {
  'pro': 'price_1UafjLKWNmTjTb7F2pdeCWv8',
  'athlete': 'price_1UafkgKWNmTjTb7FaeO07EHX',
  'seats_5': 'price_client_seats_5',
  'seats_10': 'price_client_seats_10',
  'seats_unlimited': 'price_client_seats_unlimited',
  'adaptive_training_blueprint': 'price_adaptive_training_blueprint',
  'dynamic_activity_level': 'price_dynamic_activity_level',
  'smart_scanner': 'price_smart_label_scanner',
  'smart_label_scanner': 'price_smart_label_scanner',
  'coach_chat': 'price_intelligent_coach_chat',
  'intelligent_coach_chat': 'price_intelligent_coach_chat',
  'tile_editor': 'price_bespoke_tile_editor',
  'bespoke_tile_editor': 'price_bespoke_tile_editor',
  'cooking_mode': 'price_cooking_mode',
  'web_recipe_importer': 'price_web_recipe_importer',
  'ai_meal_planner': 'price_ai_meal_planner',
  'grocery_analytics': 'price_grocery_analytics',
  'telemetry_flags': 'price_telemetry_flags',
  'push_triggers': 'price_push_triggers',
  'addon_scanner': 'price_smart_label_scanner',
}

export const REVERSE_STRIPE_PRICE_MAP: Record<string, string> = Object.entries(STRIPE_PRICE_MAP).reduce(
  (acc, [alias, priceId]) => {
    if (!acc[priceId]) {
      acc[priceId] = alias
    }
    return acc
  },
  {} as Record<string, string>
)

let stripePromise: Promise<Stripe | null> | null = null

export const getStripe = (): Promise<Stripe | null> => {
  if (!stripePromise) {
    const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
    if (!publishableKey) {
      console.warn('VITE_STRIPE_PUBLISHABLE_KEY is not defined in the environment.')
      return Promise.resolve(null)
    }
    stripePromise = loadStripe(publishableKey)
  }
  return stripePromise
}

