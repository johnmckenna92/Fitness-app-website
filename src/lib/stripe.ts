import { loadStripe, type Stripe } from '@stripe/stripe-js'
import { supabase } from './supabase'

export interface BillingInvoice {
  id: string
  number: string
  date: string | null
  description: string
  amount: number
  currency: string
  status: string
  pdfUrl: string | null
}

async function extractEdgeFunctionError(err: unknown, fallback: string): Promise<string> {
  if (err && typeof err === 'object' && 'context' in err) {
    const ctx = (err as { context?: unknown }).context
    if (ctx && typeof (ctx as Response).json === 'function') {
      try {
        const body = await (ctx as Response).clone().json()
        if (body && typeof body.error === 'string' && body.error.trim()) {
          return body.error
        }
      } catch {
        // ignore JSON parse failure
      }
    }
  }
  return err instanceof Error && err.message ? err.message : fallback
}

export async function createBillingPortalSession(
  returnPath: '/client-dashboard' | '/add-ons' | '/roster' = '/add-ons'
): Promise<string> {
  const { data, error } = await supabase.functions.invoke('stripe-portal', {
    body: {
      action: 'create_portal_session',
      return_path: returnPath,
    },
  })

  if (error) {
    throw new Error(await extractEdgeFunctionError(error, 'Unable to open billing portal.'))
  }

  if (!data?.portal_url || typeof data.portal_url !== 'string') {
    throw new Error('Unable to generate billing portal URL.')
  }

  return data.portal_url
}

export async function fetchBillingInvoices(): Promise<BillingInvoice[]> {
  const { data, error } = await supabase.functions.invoke('stripe-portal', {
    body: {
      action: 'list_invoices',
    },
  })

  if (error) {
    throw new Error(await extractEdgeFunctionError(error, 'Unable to load billing history.'))
  }

  return Array.isArray(data?.invoices) ? (data.invoices as BillingInvoice[]) : []
}

export const STRIPE_PRICE_MAP: Record<string, string> = {
  'pro': 'price_1UafjLKWNmTjTb7F2pdeCWv8',
  'seats_10': 'price_1Ul9DRKWNmTjTb7FE0ITPjDt',
  'client_seats_10': 'price_1Ul9DRKWNmTjTb7FE0ITPjDt',
  'seats_25': 'price_1Ul9DkKWNmTjTb7FhFaDpHnD',
  'client_seats_25': 'price_1Ul9DkKWNmTjTb7FhFaDpHnD',
  'seats_unlimited': 'price_1Ul9E3KWNmTjTb7FMA4o6F4h',
  'client_seats_unlimited': 'price_1Ul9E3KWNmTjTb7FMA4o6F4h',
  'smart_kitchen': 'price_1Ul9BSKWNmTjTb7F7QQWlcx8',
  'coach_automation': 'price_1Ul9BwKWNmTjTb7FJ12TUPat',
  'adaptive_performance': 'price_1Ul9ChKWNmTjTb7FpdXqY6H4',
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

