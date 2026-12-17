import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, AlertCircle } from 'lucide-react'
import { SEO } from '../components/seo/SEO'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import {
  STRIPE_PRICE_MAP,
  createBillingPortalSession,
  fetchBillingInvoices,
  type BillingInvoice,
} from '../lib/stripe'
import { AddonMarketplaceCard } from '../components/marketplace/AddonMarketplaceCard'
import {
  ADDON_SUITES,
  SEAT_CAPACITY_UPGRADES,
  isAddonSuiteActive,
  type MarketplaceAddon,
} from '../components/marketplace/addonCatalog'
import { ClientInheritanceTree } from '../components/marketplace/ClientInheritanceTree'
import { InvoiceHistoryTable } from '../components/marketplace/InvoiceHistoryTable'
import type { Tables } from '../types/database'

type Profile = Tables<'profiles'>
type TrainerLicense = Tables<'trainer_licenses'>

async function extractCheckoutErrorMessage(err: unknown, fallback: string): Promise<string> {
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

function isSeatTierActive(maxClients: number | null | undefined, seatKey: string): boolean {
  const cap = maxClients ?? 1
  if (seatKey === 'client_seats_10') return cap === 10
  if (seatKey === 'client_seats_25') return cap === 25
  if (seatKey === 'client_seats_unlimited') return cap >= 9999
  return false
}

export const AddonsMarketplace = () => {
  const { user } = useAuth()
  const [license, setLicense] = useState<TrainerLicense | null>(null)
  const [activeAddons, setActiveAddons] = useState<string[]>([])
  const [clients, setClients] = useState<Profile[]>([])
  const [stripeCustomerId, setStripeCustomerId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [checkoutLoadingKey, setCheckoutLoadingKey] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [invoices, setInvoices] = useState<BillingInvoice[]>([])
  const [invoicesLoading, setInvoicesLoading] = useState(true)
  const [invoicesError, setInvoicesError] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('payment') === 'success' || params.get('success') === 'true' || params.get('session_id')) {
      setStatusMsg('Subscription active. Your workspace capabilities have been updated.')
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [])

  useEffect(() => {
    async function loadData() {
      if (!user) return
      setLoading(true)
      try {
        const { data: lic } = await supabase
          .from('trainer_licenses')
          .select('*')
          .eq('trainer_id', user.id)
          .maybeSingle()

        if (lic) {
          setLicense(lic)
          if (Array.isArray(lic.add_ons)) {
            setActiveAddons(lic.add_ons as string[])
          }
        } else {
          setActiveAddons([])
        }

        const { data: coachProfile } = await supabase
          .from('profiles')
          .select('stripe_customer_id')
          .eq('id', user.id)
          .maybeSingle()

        if (coachProfile?.stripe_customer_id) {
          setStripeCustomerId(coachProfile.stripe_customer_id)
        }

        const { data: roster } = await supabase
          .from('profiles')
          .select('*')
          .eq('trainer_id', user.id)

        setClients(roster || [])
      } catch (err) {
        console.error('Marketplace error:', err)
      } finally {
        setLoading(false)
      }
    }

    async function loadInvoices() {
      if (!user) return
      setInvoicesLoading(true)
      setInvoicesError(null)
      try {
        const list = await fetchBillingInvoices()
        setInvoices(list)
      } catch (err) {
        console.error('Invoices error:', err)
        setInvoicesError(err instanceof Error ? err.message : 'Unable to load billing history.')
      } finally {
        setInvoicesLoading(false)
      }
    }

    loadData()
    loadInvoices()
  }, [user])

  const handlePurchaseAddon = async (addon: MarketplaceAddon) => {
    if (!user) return
    setCheckoutLoadingKey(addon.key)
    setStatusMsg(null)
    setErrorMsg(null)

    try {
      const resolvedPriceId =
        STRIPE_PRICE_MAP[addon.key] ??
        (addon.priceId.startsWith('price_1') ? addon.priceId : '')

      if (!resolvedPriceId) {
        throw new Error(`Unsupported checkout SKU: ${addon.key}`)
      }

      const { data, error } = await supabase.functions.invoke('stripe-checkout', {
        body: {
          price_id: resolvedPriceId,
          customer_id: stripeCustomerId || undefined,
          addon_key: addon.key,
          purchase_type: addon.key.startsWith('client_seats_') ? 'seats' : 'addon',
          return_path: '/add-ons',
        },
      })

      if (error) {
        throw error
      }

      if (data?.checkout_url) {
        window.location.href = data.checkout_url
      } else {
        throw new Error('Unable to generate checkout URL.')
      }
    } catch (err: unknown) {
      console.error('Checkout error:', err)
      const message = await extractCheckoutErrorMessage(err, 'Unable to redirect to payment portal.')
      setErrorMsg(`Checkout failed: ${message}`)
      setCheckoutLoadingKey(null)
    }
  }

  const handleManageBilling = async (addon: MarketplaceAddon) => {
    if (!user) return
    setCheckoutLoadingKey(addon.key)
    setStatusMsg(null)
    setErrorMsg(null)

    try {
      const portalUrl = await createBillingPortalSession('/add-ons')
      window.location.href = portalUrl
    } catch (err: unknown) {
      console.error('Billing portal error:', err)
      const message = err instanceof Error ? err.message : 'Unable to open billing portal.'
      setErrorMsg(message)
      setCheckoutLoadingKey(null)
    }
  }

  return (
    <>
      <SEO
        title="Licences & Features | MacroStack Trainer Workspace"
        description="Manage professional licences, consolidated capability suites, and billing history."
      />

      <div className="min-h-screen bg-canvas text-ink">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-6">
            <div className="flex items-center space-x-4">
              <Link
                to="/roster"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-hairline bg-surface text-ink-secondary hover:text-ink hover:bg-surface-subtle transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-ink">Licences & Features</h1>
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-text border border-accent-border">
                    Workspace Licensing
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">
                  Capability suites enabled here cascade automatically to all active clients.
                </p>
              </div>
            </div>
            <Link
              to="/roster"
              className="rounded-lg border border-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-subtle transition-colors"
            >
              Return to Clients
            </Link>
          </div>

          {statusMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-accent-border bg-accent-soft p-3 text-xs text-accent-text">
              <Check className="h-4 w-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-500">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <ClientInheritanceTree
            activeAddons={activeAddons}
            clients={clients}
            maxClients={license?.max_clients ?? 1}
          />

          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Capability Suites</h2>
              <p className="text-xs text-ink-secondary">Three consolidated suites at £14.99/mo each. Billed monthly in UK £ GBP.</p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {ADDON_SUITES.map((addon) => (
                <AddonMarketplaceCard
                  key={addon.key}
                  addon={addon}
                  isActive={isAddonSuiteActive(activeAddons, addon.key)}
                  onManage={handleManageBilling}
                  onPurchase={handlePurchaseAddon}
                  isLoading={checkoutLoadingKey === addon.key}
                  disabled={loading || (checkoutLoadingKey !== null && checkoutLoadingKey !== addon.key)}
                />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Seat Capacity Upgrades</h2>
              <p className="text-xs text-ink-secondary">Unbundled monthly roster capacity. Starter includes 1 active client seat for £0/mo.</p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {SEAT_CAPACITY_UPGRADES.map((addon) => (
                <AddonMarketplaceCard
                  key={addon.key}
                  addon={addon}
                  isActive={isSeatTierActive(license?.max_clients, addon.key)}
                  onManage={handleManageBilling}
                  onPurchase={handlePurchaseAddon}
                  isLoading={checkoutLoadingKey === addon.key}
                  disabled={loading || (checkoutLoadingKey !== null && checkoutLoadingKey !== addon.key)}
                />
              ))}
            </div>
          </div>

          {/* Dedicated Billing History Section */}
          <div className="pt-8 border-t border-hairline space-y-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Billing & Payment History</h2>
              <p className="text-xs text-ink-secondary">View recent licence charges, subscription renewals, and download VAT receipts.</p>
            </div>
            <InvoiceHistoryTable
              invoices={invoices}
              loading={invoicesLoading}
              error={invoicesError}
            />
          </div>
        </div>
      </div>
    </>
  )
}
