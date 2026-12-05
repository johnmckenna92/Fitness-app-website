import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { SEO } from '../components/seo/SEO'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { AddonMarketplaceCard } from '../components/marketplace/AddonMarketplaceCard'
import { ADDON_CATALOG, type MarketplaceAddon } from '../components/marketplace/addonCatalog'
import { ClientInheritanceTree } from '../components/marketplace/ClientInheritanceTree'
import { InvoiceHistoryTable } from '../components/marketplace/InvoiceHistoryTable'
import type { Tables, Json } from '../types/database'

type Profile = Tables<'profiles'>
type TrainerLicense = Tables<'trainer_licenses'>

export const AddonsMarketplace = () => {
  const { user } = useAuth()
  const [license, setLicense] = useState<TrainerLicense | null>(null)
  const [activeAddons, setActiveAddons] = useState<string[]>([])
  const [clients, setClients] = useState<Profile[]>([])
  const [stripeCustomerId, setStripeCustomerId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [checkoutLoadingKey, setCheckoutLoadingKey] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('success') === 'true' || params.get('session_id')) {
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
    loadData()
  }, [user])

  const handlePurchaseAddon = async (addon: MarketplaceAddon) => {
    if (!user) return
    setCheckoutLoadingKey(addon.key)
    setStatusMsg(null)

    try {
      const { data, error } = await supabase.functions.invoke('stripe-checkout', {
        body: {
          price_id: addon.priceId,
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
      setStatusMsg(`Checkout failed: ${(err as Error).message || 'Unable to redirect to payment portal.'}`)
      setCheckoutLoadingKey(null)
    }
  }

  const handleToggleAddon = async (key: string) => {
    if (!user) return
    const updated = activeAddons.includes(key)
      ? activeAddons.filter((k) => k !== key)
      : [...activeAddons, key]

    setActiveAddons(updated)
    setStatusMsg(null)

    try {
      const { error } = await supabase.from('trainer_licenses').upsert(
        {
          trainer_id: user.id,
          tier: license?.tier || 'pro',
          max_clients: license?.max_clients || 10,
          add_ons: updated as unknown as Json,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'trainer_id' }
      )

      if (error) throw error
      setStatusMsg(`Module ${activeAddons.includes(key) ? 'deactivated' : 'activated and cascading to clients'}.`)
      setTimeout(() => setStatusMsg(null), 3000)
    } catch (err: unknown) {
      console.error('Toggle error:', err)
      setStatusMsg(`Notice: ${(err as Error).message || 'Updated in local session'}`)
    }
  }

  return (
    <>
      <SEO
        title="Licenses & Features | MacroStack Trainer Workspace"
        description="Manage professional licenses, modular feature capabilities, and billing history."
      />

      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
            <div className="flex items-center space-x-4">
              <Link
                to="/roster"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-white">Licenses & Features</h1>
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
                    Workspace Licensing
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  Features enabled here are automatically inherited by all your active clients.
                </p>
              </div>
            </div>
            <Link
              to="/roster"
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:text-white"
            >
              Return to Clients
            </Link>
          </div>

          {statusMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-400">
              <Check className="h-4 w-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          <ClientInheritanceTree
            activeAddons={activeAddons}
            clients={clients}
            maxClients={license?.max_clients || 10}
          />

          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-white">Feature Modules & Toggles</h2>
              <p className="text-xs text-zinc-400">Manage client-facing capabilities. Billed monthly in UK £ GBP.</p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {ADDON_CATALOG.map((addon) => (
                <AddonMarketplaceCard
                  key={addon.key}
                  addon={addon}
                  isActive={activeAddons.includes(addon.key)}
                  onToggle={handleToggleAddon}
                  onPurchase={handlePurchaseAddon}
                  isLoading={checkoutLoadingKey === addon.key}
                  disabled={loading || (checkoutLoadingKey !== null && checkoutLoadingKey !== addon.key)}
                />
              ))}
            </div>
          </div>

          {/* Dedicated Billing History Section */}
          <div className="pt-8 border-t border-zinc-800 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-white">Billing & Payment History</h2>
              <p className="text-xs text-zinc-400">View recent license charges, subscription renewals, and download VAT receipts.</p>
            </div>
            <InvoiceHistoryTable />
          </div>
        </div>
      </div>
    </>
  )
}
