import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SEO } from '../components/seo/SEO'
import { Check, ArrowRight, ShieldCheck, Zap, Users, User, FileText, Layers, Loader2, Calendar, TrendingUp } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { STRIPE_PRICE_MAP, REVERSE_STRIPE_PRICE_MAP } from '../lib/stripe'

const PRICE_ID_TO_INTENT_MAP: Record<string, string> = {
  'price_pro_monthly': 'pro',
  'price_athlete_monthly': 'athlete',
  'price_client_seats_5': 'seats_5',
  'price_client_seats_10': 'seats_10',
  'price_client_seats_unlimited': 'seats_unlimited',
  'price_adaptive_training_blueprint': 'adaptive_training_blueprint',
  'price_dynamic_activity_level': 'dynamic_activity_level',
  'price_smart_label_scanner': 'smart_scanner',
  'price_intelligent_coach_chat': 'coach_chat',
  'price_bespoke_tile_editor': 'tile_editor',
  'price_1UafjLKWNmTjTb7F2pdeCWv8': 'pro',
  'price_1UafkgKWNmTjTb7FaeO07EHX': 'athlete',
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
        },
      })

      if (error) throw error

      if (data?.checkout_url) {
        window.location.href = data.checkout_url
      } else {
        throw new Error('Unable to generate checkout URL.')
      }
    } catch (err: unknown) {
      console.error('Checkout error:', err)
      setCheckoutError((err as Error).message || 'Unable to connect to payment portal.')
      setCheckoutLoadingId(null)
    }
  }

  const personalTiers = [
    {
      name: 'Free / Core',
      price: '£0',
      period: 'forever',
      description: 'Core macro tracking, barcode scanning, and manual weekly training day scheduling.',
      highlight: false,
      features: [
        'Macro tracking & barcode scanning',
        'Manual Weekly Training Days (Mon–Sun)',
        'Grid discovery & 2 weekly shopping list additions',
      ],
      ctaText: 'Start Free',
      ctaLink: '/signup',
      ctaStyle: 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700',
    },
    {
      name: 'Pro',
      price: '£9.99',
      period: 'month',
      badge: 'Most Popular',
      priceId: 'price_pro_monthly',
      description: 'Adaptive Training Blueprint, Hands-Free Cooking Mode, Intelligent Coach Chat, and smart scanning.',
      highlight: true,
      features: [
        'Everything in Free / Core',
        'Adaptive Training Blueprint (wearable workout detection)',
        'Hands-Free Cooking Mode & Intelligent Coach Chat',
        'Smart Label & Recipe Scanner + Web Recipe URL Importer',
        '5 daily discovery swipes & 15 weekly shopping additions',
      ],
      ctaText: 'Upgrade to Pro',
      ctaLink: '/signup',
      ctaStyle: 'bg-emerald-400 text-zinc-950 font-bold hover:bg-emerald-300',
    },
    {
      name: 'Athlete',
      price: '£19.99',
      period: 'month',
      priceId: 'price_athlete_monthly',
      description: 'Dynamic Activity Level scaling, unlimited shopping additions, and deep grocery analytics.',
      highlight: false,
      features: [
        'Everything in Pro',
        'Dynamic Activity Level (7-day rolling calorie & carb scaling)',
        'Deep Analytics & Grocery Insights',
        '20 daily discovery swipes & unlimited shopping additions',
        'Dynamic Meal Planner & Document Import for coach protocols',
      ],
      ctaText: 'Get Athlete',
      ctaLink: '/signup',
      ctaStyle: 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700',
    },
  ]

  const coachBaseTier = {
    name: 'Base Platform',
    price: '£0',
    period: 'forever',
    badge: 'Free Entry',
    description: 'Start coaching on MacroStack with zero upfront risk. Everything you need to manage your first athlete with enterprise-grade telemetry.',
    features: [
      '1 Trainer Account + 1 Active Client Seat included',
      'Core telemetry & real-time client adherence metrics',
      'Basic Web-to-Mobile Tile Editor layout configuration',
      'Collaborative shopping list and daily meal visibility',
      'Direct in-app coach chat channel',
      'Instant access to modular features via Add-ons Marketplace',
      'Clients automatically inherit your enabled modules (zero athlete paywalls)',
    ],
    ctaText: 'Start for Free (1 Client)',
    ctaLink: '/signup?role=coach',
    ctaStyle: 'bg-emerald-400 text-zinc-950 font-bold hover:bg-emerald-300 shadow-lg shadow-emerald-500/20',
  }

  const capacityUpgrades = [
    {
      name: '+5 Client Seats',
      price: '£29.99',
      period: 'mo',
      priceId: 'price_client_seats_5',
      description: 'Expand your roster capacity for growing independent client books.',
      highlight: false,
    },
    {
      name: '+10 Client Seats',
      price: '£49.99',
      period: 'mo',
      priceId: 'price_client_seats_10',
      description: 'Scale your team with volume-discounted seat blocks.',
      highlight: false,
    },
    {
      name: 'Unlimited Roster',
      price: '£99.99',
      period: 'mo',
      priceId: 'price_client_seats_unlimited',
      description: 'Uncapped athlete seats with priority database synchronization.',
      highlight: true,
    },
  ]

  const modularFeatures = [
    {
      name: 'Adaptive Training Blueprint',
      price: '£9.99',
      period: 'mo',
      priceId: 'price_adaptive_training_blueprint',
      description: 'Auto-detects client training days from on-device wearable activity without manual scheduling.',
      icon: Calendar,
    },
    {
      name: 'Dynamic Activity Level',
      price: '£14.99',
      period: 'mo',
      priceId: 'price_dynamic_activity_level',
      description: 'Dynamically scales daily calorie & carb targets from 7-day rolling activity without overwriting coach baselines.',
      icon: TrendingUp,
    },
    {
      name: 'Smart Recipe Scanner',
      price: '£12.99',
      period: 'mo',
      priceId: 'price_smart_label_scanner',
      description: 'Instantly decode nutritional information from food labels with intelligent document scanning.',
      icon: FileText,
    },
    {
      name: 'Intelligent Coach Chat',
      price: '£19.99',
      period: 'mo',
      priceId: 'price_intelligent_coach_chat',
      description: '24/7 automated protocol assistance and meal adjustments tailored to client targets.',
      icon: Zap,
    },
    {
      name: 'Bespoke Tile Editor',
      price: '£24.99',
      period: 'mo',
      priceId: 'price_bespoke_tile_editor',
      description: 'Design custom mobile home screen layouts for your clients with personalized tiles and branding.',
      icon: Layers,
    },
  ]

  return (
    <div className="py-16 md:py-24 px-4 max-w-6xl mx-auto">
      <SEO
        title="Pricing | MacroStack Evidence-Based Tracking & Coaching"
        description="Transparent UK pricing for athletes and independent coaches. Start free, scale à la carte. Cancel anytime."
      />

      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-4">
          <Zap className="w-3.5 h-3.5" />
          <span>For Athletes & Independent Coaches</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          Invest in verifiable nutrition intelligence.
        </h1>
        <p className="mt-3 text-sm sm:text-base text-zinc-400">
          Modular, à la carte growth for coaches. Start free with 1 client and scale capacity as your roster expands. All prices in GBP including VAT.
        </p>
      </div>

      {/* Audience Toggle */}
      <div className="flex justify-center mb-12">
        <div className="inline-flex items-center p-1 rounded-xl bg-zinc-900 border border-zinc-800 shadow-inner">
          <button
            type="button"
            onClick={() => setAudience('personal')}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-semibold transition-all ${
              audience === 'personal'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Personal</span>
          </button>
          <button
            type="button"
            onClick={() => setAudience('coaches')}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-semibold transition-all ${
              audience === 'coaches'
                ? 'bg-emerald-500 text-zinc-950 shadow-sm font-bold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>For Coaches</span>
          </button>
        </div>
      </div>

      {checkoutError && (
        <div className="mb-8 p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-300 max-w-lg mx-auto text-center">
          {checkoutError}
        </div>
      )}

      {/* Pricing Grid */}
      {audience === 'personal' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
          {personalTiers.map((t) => (
            <div
              key={t.name}
              className={`relative rounded-2xl flex flex-col p-6 sm:p-8 border ${
                t.highlight
                  ? 'bg-zinc-900/90 border-emerald-500 shadow-xl shadow-emerald-500/10'
                  : 'bg-zinc-900/40 border-zinc-800'
              }`}
            >
              {t.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-emerald-400 text-zinc-950 font-bold text-[10px] uppercase tracking-wider">
                  {t.badge}
                </span>
              )}
              <div className="mb-4">
                <h3 className="text-xl font-bold text-white">{t.name}</h3>
                <p className="text-xs text-zinc-400 mt-1 min-h-[32px]">{t.description}</p>
              </div>

              <div className="mb-6">
                <span className="text-4xl font-extrabold text-white">{t.price}</span>
                <span className="text-xs text-zinc-400 ml-1.5">/ {t.period}</span>
              </div>

              <div className="space-y-3 flex-1 mb-8">
                {t.features.map((feat) => (
                  <div key={feat} className="flex items-start gap-2.5 text-xs text-zinc-300">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              {t.priceId ? (
                <button
                  type="button"
                  onClick={() => handleCheckout(t.priceId, t.ctaLink)}
                  disabled={checkoutLoadingId !== null}
                  className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-center transition flex items-center justify-center gap-1.5 ${t.ctaStyle} disabled:opacity-50`}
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
              ) : (
                <Link
                  to={t.ctaLink}
                  onClick={() => sessionStorage.removeItem('macrostack_checkout_intent')}
                  className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-center transition flex items-center justify-center gap-1.5 ${t.ctaStyle}`}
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
          {/* Base Platform Tier Card */}
          <div className="relative rounded-2xl flex flex-col md:flex-row gap-8 p-8 border bg-zinc-900/90 border-emerald-500 shadow-2xl shadow-emerald-500/10">
            <span className="absolute -top-3 left-8 px-3 py-0.5 rounded-full bg-emerald-400 text-zinc-950 font-bold text-[10px] uppercase tracking-wider">
              {coachBaseTier.badge}
            </span>

            <div className="md:w-1/2 flex flex-col justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">{coachBaseTier.name}</h3>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{coachBaseTier.description}</p>

                <div className="my-6">
                  <span className="text-4xl font-extrabold text-white">{coachBaseTier.price}</span>
                  <span className="text-xs text-zinc-400 ml-1.5">/ {coachBaseTier.period}</span>
                </div>
              </div>

              <div>
                <Link
                  to={coachBaseTier.ctaLink}
                  onClick={() => sessionStorage.removeItem('macrostack_checkout_intent')}
                  className={`w-full py-3 px-5 rounded-lg text-xs font-bold text-center transition flex items-center justify-center gap-2 ${coachBaseTier.ctaStyle}`}
                >
                  <span>{coachBaseTier.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <p className="text-[11px] text-zinc-400 text-center mt-2.5">
                  No credit card required. Upgrade capacity or add modules anytime.
                </p>
              </div>
            </div>

            <div className="md:w-1/2 md:border-l md:border-zinc-800 md:pl-8 flex flex-col justify-center">
              <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-4">
                What's included in Base:
              </p>
              <div className="space-y-3">
                {coachBaseTier.features.map((feat) => (
                  <div key={feat} className="flex items-start gap-2.5 text-xs text-zinc-300">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Modular Add-ons & Capacity Upgrades Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Expand Your Capacity (Seats) */}
            <div className="p-6 sm:p-8 rounded-2xl border border-zinc-800 bg-zinc-900/40 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Expand Your Capacity</h3>
                    <p className="text-xs text-zinc-400">Scale client seats on demand when you onboard real clients.</p>
                  </div>
                </div>

                <div className="space-y-3 mt-6">
                  {capacityUpgrades.map((item) => (
                    <div
                      key={item.name}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border gap-3 transition ${
                        item.highlight
                          ? 'border-emerald-500/40 bg-emerald-500/5'
                          : 'border-zinc-800 bg-zinc-900/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-white">{item.name}</span>
                          {item.highlight && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-bold">
                              Best Value
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5">{item.description}</p>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="font-bold text-white text-base">
                          {item.price}
                          <span className="text-[10px] text-zinc-400 font-normal">/{item.period}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCheckout(item.priceId)}
                          disabled={checkoutLoadingId !== null}
                          className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold border border-zinc-700 flex items-center gap-1.5 transition disabled:opacity-50"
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

              <div className="mt-6 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
                <span>Flexible monthly seat billing</span>
                <span className="text-emerald-400 font-medium">Add or remove seats anytime</span>
              </div>
            </div>

            {/* Supercharge Your Coaching (Modular Features) */}
            <div className="p-6 sm:p-8 rounded-2xl border border-zinc-800 bg-zinc-900/40 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Supercharge Your Coaching</h3>
                    <p className="text-xs text-zinc-400">À la carte premium features. All active clients inherit them automatically.</p>
                  </div>
                </div>

                <div className="space-y-3 mt-6">
                  {modularFeatures.map((item) => {
                    const IconComp = item.icon
                    return (
                      <div
                        key={item.name}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-zinc-800 bg-zinc-900/60 transition hover:border-zinc-700 gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 p-1.5 rounded-lg bg-zinc-800 text-emerald-400 shrink-0">
                            <IconComp className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-semibold text-sm text-white">{item.name}</span>
                            <p className="text-[11px] text-zinc-400 mt-0.5">{item.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-3">
                          <div className="font-bold text-white text-base">
                            {item.price}
                            <span className="text-[10px] text-zinc-400 font-normal">/{item.period}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCheckout(item.priceId)}
                            disabled={checkoutLoadingId !== null}
                            className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold border border-zinc-700 flex items-center gap-1.5 transition disabled:opacity-50"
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

              <div className="mt-6 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                <span className="text-zinc-400">Available on Free or Paid tiers</span>
                <Link
                  to="/signup?role=coach"
                  className="text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1 transition"
                >
                  <span>Explore Marketplace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-14 p-6 rounded-xl border border-zinc-800 bg-zinc-900/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
          <span>Seamless client assignment: When an independent coach links a client via their unique coach invite code, the client securely inherits all active workspace features and Pro access automatically.</span>
        </div>
        <span className="font-semibold text-zinc-300 whitespace-nowrap">Zero Agency Middlemen</span>
      </div>
    </div>
  )
}
