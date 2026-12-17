import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SEO } from '../components/seo/SEO'
import { Check, ArrowRight, ShieldCheck, Zap, Users, User, Loader2, ChefHat, Activity, TrendingUp } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { STRIPE_PRICE_MAP, REVERSE_STRIPE_PRICE_MAP } from '../lib/stripe'

const PRICE_ID_TO_INTENT_MAP: Record<string, string> = {
  'price_1UafjLKWNmTjTb7F2pdeCWv8': 'pro',
  'price_client_seats_10': 'seats_10',
  'price_client_seats_25': 'seats_25',
  'price_client_seats_unlimited': 'seats_unlimited',
  'price_smart_kitchen': 'smart_kitchen',
  'price_coach_automation': 'coach_automation',
  'price_adaptive_performance': 'adaptive_performance',
}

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

export const PricingPage: React.FC = () => {
  const [audience, setAudience] = useState<'personal' | 'coaches'>('personal')
  const [checkoutLoadingId, setCheckoutLoadingId] = useState<string | null>(null)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  const handleCheckout = async (priceId?: string, fallbackUrl?: string) => {
    if (!priceId) {
      sessionStorage.removeItem('macrostack_checkout_intent')
      if (fallbackUrl) navigate(fallbackUrl)
      return
    }

    if (!user) {
      const intent = PRICE_ID_TO_INTENT_MAP[priceId] || REVERSE_STRIPE_PRICE_MAP[priceId]
      if (intent) {
        sessionStorage.setItem('macrostack_checkout_intent', intent)
      } else {
        sessionStorage.removeItem('macrostack_checkout_intent')
      }
      const target = fallbackUrl || `/signup${audience === 'coaches' ? '?role=coach' : ''}`
      navigate(target)
      return
    }

    setCheckoutLoadingId(priceId)
    setCheckoutError(null)

    try {
      const resolvedPriceId = (PRICE_ID_TO_INTENT_MAP[priceId] && STRIPE_PRICE_MAP[PRICE_ID_TO_INTENT_MAP[priceId]]) || priceId
      const tier = PRICE_ID_TO_INTENT_MAP[priceId] || REVERSE_STRIPE_PRICE_MAP[priceId] || undefined
      const { data, error } = await supabase.functions.invoke('stripe-checkout', {
        body: {
          price_id: resolvedPriceId,
          customer_id: profile?.stripe_customer_id || undefined,
          tier,
          return_path: audience === 'coaches' ? '/add-ons' : '/client-dashboard',
        },
      })

      if (error) throw error

      if (data?.checkout_url) {
        window.location.assign(data.checkout_url)
      } else {
        throw new Error('Unable to generate checkout URL.')
      }
    } catch (err: unknown) {
      console.error('Checkout error:', err)
      const message = await extractCheckoutErrorMessage(err, 'Unable to connect to payment portal.')
      setCheckoutError(message)
      setCheckoutLoadingId(null)
    }
  }

  const personalTiers = [
    {
      name: 'Free / Core',
      price: '£0',
      period: 'forever',
      description: 'Core macro tracking, custom meal slots, progress photo check-ins, and monthly reviews.',
      highlight: false,
      features: [
        'Macro tracking & barcode scanning',
        'Custom Meal Slots & Manual Weekly Training Days (Mon–Sun)',
        'Progress Photo Check-Ins & Timeline Player',
        'Weekly Review Summary & Monthly MacroStack Review',
        'Grid discovery & 2 weekly shopping list recipe additions',
      ],
      ctaText: 'Start Free',
      ctaLink: '/signup',
      ctaStyle: 'bg-surface-subtle text-ink border border-hairline hover:border-strong',
    },
    {
      name: 'Pro',
      price: '£9.99',
      period: 'month',
      badge: 'Most Popular',
      priceId: 'price_1UafjLKWNmTjTb7F2pdeCWv8',
      description: 'Adaptive Training Blueprint, Dynamic Activity Level, weight trends, Hands-Free Cooking Mode, MacroStack Coach, and unlimited shopping list recipes.',
      highlight: true,
      features: [
        'Everything in Free / Core',
        'Adaptive Training Blueprint (wearable workout detection)',
        'Weight trends & 7-day rolling averages',
        'Dynamic Activity Level (7-day rolling calorie & carb scaling)',
        'Hands-Free Cooking Mode & MacroStack Coach',
        'Smart Label & Plan Scanner + Web Recipe URL Importer',
        'Dynamic Meal Planner & Document Import for coach protocols',
        '20 daily discovery swipes & unlimited weekly shopping list recipes',
      ],
      ctaText: 'Upgrade to Pro',
      ctaLink: '/signup',
      ctaStyle: 'bg-accent text-on-accent font-bold hover:bg-accent-hover',
    },
  ]

  const coachBaseTier = {
    name: 'Starter (Base Platform)',
    price: '£0',
    period: 'forever',
    badge: 'Free Entry',
    description: 'Start coaching on MacroStack with zero upfront risk. Everything you need to manage your first client with clinical telemetry.',
    features: [
      '1 Trainer Account + 1 Active Client Seat included',
      'Human Coach Hub (Coach Info, Coach Documents & Async Q&A)',
      'Progress Photo Check-Ins & Side-by-Side Comparison (consent-gated)',
      'Core telemetry & real-time client Consistency and On-Track Days',
      'Collaborative shopping list and daily meal visibility',
      'Instant access to capability suites via Add-ons Marketplace',
      'Clients automatically inherit your enabled suites (zero client paywalls)',
    ],
    ctaText: 'Start for Free (1 Client)',
    ctaLink: '/signup?role=coach',
    ctaStyle: 'bg-accent text-on-accent font-bold hover:bg-accent-hover',
  }

  const capacityUpgrades = [
    {
      name: '10 Client Seats',
      price: '£29.99',
      period: 'mo',
      priceId: 'price_client_seats_10',
      description: 'Expand your roster capacity up to 10 active client seats.',
      highlight: false,
    },
    {
      name: '25 Client Seats',
      price: '£49.99',
      period: 'mo',
      priceId: 'price_client_seats_25',
      description: 'Scale your practice with volume-discounted seat capacity.',
      highlight: false,
    },
    {
      name: 'Unlimited Roster',
      price: '£99.99',
      period: 'mo',
      priceId: 'price_client_seats_unlimited',
      description: 'Uncapped client seats with priority database synchronisation.',
      highlight: true,
    },
  ]

  const modularFeatures = [
    {
      name: 'Smart Kitchen Suite',
      price: '£14.99',
      period: 'mo',
      priceId: 'price_smart_kitchen',
      description: 'Includes Smart Label Scanner, Web Recipe Importer, Hands-Free Cooking Mode, Dynamic Meal Planner, and PT Curated Recipe Lists (Boost / Restrict).',
      icon: ChefHat,
    },
    {
      name: 'Coach Automation Suite',
      price: '£14.99',
      period: 'mo',
      priceId: 'price_coach_automation',
      description: 'Includes Consistency Telemetry Flags, Pre-Defined Push Triggers, Automated Weigh-In Reminders, and 24/7 MacroStack Coach nutrition guidance.',
      icon: Activity,
    },
    {
      name: 'Adaptive Performance Suite',
      price: '£14.99',
      period: 'mo',
      priceId: 'price_adaptive_performance',
      description: 'Includes Adaptive Training Blueprint and Dynamic Activity Level (wearable TDEE scaling).',
      icon: TrendingUp,
    },
  ]

  return (
    <div className="py-16 md:py-24 px-4 max-w-6xl mx-auto bg-canvas text-ink">
      <SEO
        title="Pricing | MacroStack Evidence-Based Tracking & Coaching"
        description="Transparent UK pricing for personal clients and independent coaches. Start free, scale à la carte. Cancel anytime."
      />

      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-soft border border-accent-border text-accent-text text-xs font-semibold mb-4">
          <Zap className="w-3.5 h-3.5" />
          <span>For Personal Clients &amp; Independent Coaches</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight">
          Invest in verifiable nutrition intelligence.
        </h1>
        <p className="mt-3 text-sm sm:text-base text-ink-secondary">
          Modular, à la carte growth for coaches. Start free with 1 client and scale capacity as your roster expands. All prices in GBP including VAT.
        </p>
      </div>

      {/* Audience Toggle */}
      <div className="flex justify-center mb-12">
        <div className="inline-flex items-center p-1 rounded-xl bg-surface border border-hairline">
          <button
            type="button"
            onClick={() => setAudience('personal')}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              audience === 'personal'
                ? 'bg-surface-subtle text-ink border border-hairline'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Personal</span>
          </button>
          <button
            type="button"
            onClick={() => setAudience('coaches')}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              audience === 'coaches'
                ? 'bg-accent text-on-accent font-bold'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>For Coaches</span>
          </button>
        </div>
      </div>

      {/* Pricing Grid */}
      {audience === 'personal' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto items-stretch">
          {personalTiers.map((t) => (
            <div
              key={t.name}
              className={`relative rounded-2xl flex flex-col p-6 sm:p-8 border ${
                t.highlight
                  ? 'bg-surface border-accent'
                  : 'bg-surface border-hairline'
              }`}
            >
              {t.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-accent text-on-accent font-bold text-[10px] uppercase tracking-wider">
                  {t.badge}
                </span>
              )}
              <div className="mb-4">
                <h3 className="text-xl font-bold text-ink">{t.name}</h3>
                <p className="text-xs text-ink-secondary mt-1 min-h-[32px]">{t.description}</p>
              </div>

              <div className="mb-6">
                <span className="text-4xl font-extrabold text-ink tabular-nums">{t.price}</span>
                <span className="text-xs text-ink-muted ml-1.5">/ {t.period}</span>
              </div>

              <div className="space-y-3 flex-1 mb-8">
                {t.features.map((feat) => (
                  <div key={feat} className="flex items-start gap-2.5 text-xs text-ink-secondary">
                    <Check className="w-4 h-4 text-accent-text shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              {t.priceId ? (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleCheckout(t.priceId, t.ctaLink)}
                    disabled={checkoutLoadingId !== null}
                    className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-center transition-colors flex items-center justify-center gap-1.5 ${t.ctaStyle} disabled:opacity-50`}
                  >
                    {checkoutLoadingId === t.priceId ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Redirecting to secure checkout...</span>
                      </>
                    ) : (
                      <>
                        <span>{t.ctaText}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                  {checkoutError && (
                    <p className="text-xs text-rose-500 text-center">{checkoutError}</p>
                  )}
                </div>
              ) : (
                <Link
                  to={t.ctaLink}
                  onClick={() => sessionStorage.removeItem('macrostack_checkout_intent')}
                  className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-center transition-colors flex items-center justify-center gap-1.5 ${t.ctaStyle}`}
                >
                  <span>{t.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="max-w-5xl mx-auto space-y-10">
          {checkoutError && (
            <p className="text-xs text-rose-500 text-center">{checkoutError}</p>
          )}

          {/* Base Platform Tier Card */}
          <div className="relative rounded-2xl flex flex-col md:flex-row gap-8 p-8 border bg-surface border-accent">
            <span className="absolute -top-3 left-8 px-3 py-0.5 rounded-full bg-accent text-on-accent font-bold text-[10px] uppercase tracking-wider">
              {coachBaseTier.badge}
            </span>

            <div className="md:w-1/2 flex flex-col justify-between">
              <div>
                <h3 className="text-2xl font-bold text-ink">{coachBaseTier.name}</h3>
                <p className="text-xs text-ink-secondary mt-2 leading-relaxed">{coachBaseTier.description}</p>

                <div className="my-6">
                  <span className="text-4xl font-extrabold text-ink tabular-nums">{coachBaseTier.price}</span>
                  <span className="text-xs text-ink-muted ml-1.5">/ {coachBaseTier.period}</span>
                </div>
              </div>

              <div>
                <Link
                  to={coachBaseTier.ctaLink}
                  onClick={() => sessionStorage.removeItem('macrostack_checkout_intent')}
                  className={`w-full py-3 px-5 rounded-lg text-xs font-bold text-center transition-colors flex items-center justify-center gap-2 ${coachBaseTier.ctaStyle}`}
                >
                  <span>{coachBaseTier.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <p className="text-[11px] text-ink-muted text-center mt-2.5">
                  No credit card required. Upgrade capacity or add modules anytime.
                </p>
              </div>
            </div>

            <div className="md:w-1/2 md:border-l md:border-hairline md:pl-8 flex flex-col justify-center">
              <p className="text-xs font-semibold text-accent-text uppercase tracking-wider mb-4">
                What&apos;s included in Base:
              </p>
              <div className="space-y-3">
                {coachBaseTier.features.map((feat) => (
                  <div key={feat} className="flex items-start gap-2.5 text-xs text-ink-secondary">
                    <Check className="w-4 h-4 text-accent-text shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Modular Add-ons & Capacity Upgrades Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Expand Your Capacity (Seats) */}
            <div className="p-6 sm:p-8 rounded-2xl border border-hairline bg-surface flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="p-2 rounded-lg bg-accent-soft border border-accent-border text-accent-text">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-ink">Expand Your Capacity</h3>
                    <p className="text-xs text-ink-secondary">Scale client seats on demand when you onboard real clients.</p>
                  </div>
                </div>

                <div className="space-y-3 mt-6">
                  {capacityUpgrades.map((item) => (
                    <div
                      key={item.name}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border gap-3 transition-colors ${
                        item.highlight
                          ? 'border-accent-border bg-accent-soft'
                          : 'border-hairline bg-surface-subtle'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-ink">{item.name}</span>
                          {item.highlight && (
                            <span className="px-2 py-0.5 rounded-full bg-accent-soft border border-accent-border text-accent-text text-[10px] font-bold">
                              Best Value
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-ink-secondary mt-0.5">{item.description}</p>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="font-bold text-ink text-base tabular-nums">
                          {item.price}
                          <span className="text-[10px] text-ink-muted font-normal">/{item.period}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCheckout(item.priceId)}
                          disabled={checkoutLoadingId !== null}
                          className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-subtle text-ink text-xs font-semibold border border-strong flex items-center gap-1.5 transition-colors disabled:opacity-50"
                        >
                          {checkoutLoadingId === item.priceId ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Redirecting...</span>
                            </>
                          ) : (
                            <>
                              <span>Upgrade</span>
                              <ArrowRight className="w-3 h-3" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-hairline flex items-center justify-between text-xs text-ink-secondary">
                <span>Flexible monthly seat billing</span>
                <span className="text-accent-text font-medium">Add or remove seats anytime</span>
              </div>
            </div>

            {/* Supercharge Your Coaching (Modular Features) */}
            <div className="p-6 sm:p-8 rounded-2xl border border-hairline bg-surface flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="p-2 rounded-lg bg-accent-soft border border-accent-border text-accent-text">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-ink">Supercharge Your Coaching</h3>
                    <p className="text-xs text-ink-secondary">À la carte capability suites. All active clients inherit them automatically.</p>
                  </div>
                </div>

                <div className="space-y-3 mt-6">
                  {modularFeatures.map((item) => {
                    const IconComp = item.icon
                    return (
                      <div
                        key={item.name}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-hairline bg-surface-subtle transition-colors hover:border-strong gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 p-1.5 rounded-lg bg-surface border border-hairline text-accent-text shrink-0">
                            <IconComp className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-semibold text-sm text-ink">{item.name}</span>
                            <p className="text-[11px] text-ink-secondary mt-0.5">{item.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-3">
                          <div className="font-bold text-ink text-base tabular-nums">
                            {item.price}
                            <span className="text-[10px] text-ink-muted font-normal">/{item.period}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCheckout(item.priceId)}
                            disabled={checkoutLoadingId !== null}
                            className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-subtle text-ink text-xs font-semibold border border-strong flex items-center gap-1.5 transition-colors disabled:opacity-50"
                          >
                            {checkoutLoadingId === item.priceId ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Redirecting...</span>
                              </>
                            ) : (
                              <>
                                <span>Add</span>
                                <ArrowRight className="w-3 h-3" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-hairline flex items-center justify-between text-xs">
                <span className="text-ink-secondary">Available on Free or Paid tiers</span>
                <Link
                  to="/signup?role=coach"
                  className="text-accent-text hover:underline font-semibold inline-flex items-center gap-1 transition-colors"
                >
                  <span>Explore Marketplace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-14 p-6 rounded-xl border border-hairline bg-surface-subtle flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-secondary">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-accent-text shrink-0" />
          <span>Seamless client assignment: When an independent coach links a client via their unique coach invite code, the client securely inherits all active workspace features automatically.</span>
        </div>
        <span className="font-semibold text-ink whitespace-nowrap">Zero Agency Middlemen</span>
      </div>
    </div>
  )
}
