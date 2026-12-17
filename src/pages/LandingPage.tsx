import React from 'react'
import { Link } from 'react-router-dom'
import { SEO } from '../components/seo/SEO'
import {
  ArrowRight,
  Zap,
  Sliders,
  Users,
  Check,
  BarChart3,
  Camera,
  CalendarCheck,
  ShieldCheck,
} from 'lucide-react'

export const LandingPage: React.FC = () => {
  return (
    <div className="bg-canvas text-ink">
      <SEO
        title="Evidence-Based Tracking & Coaching UK | MacroStack"
        description="Precision macro tracking for individuals, and the clinical workspace for independent coaches across the UK."
      />

      <section className="pt-16 pb-20 border-b border-hairline text-center px-4">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-soft border border-accent-border text-accent-text text-xs font-semibold mb-6">
            <Zap className="w-3.5 h-3.5" />
            <span>Evidence-Based Tracking &amp; Coaching</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-ink leading-tight">
            Precision tracking for every client.{' '}
            <span className="text-accent-text">The clinical workspace for independent coaches.</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-ink-secondary max-w-xl mx-auto leading-relaxed">
            Paywall-free onboarding and daily UK macro logging powered by UK CoFID 2021 and Open Food Facts UK. Clean data, standardised UK metrics, and zero motivational fluff.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-bold text-sm transition-colors"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-surface hover:bg-surface-subtle border border-hairline text-ink font-medium text-sm transition-colors"
            >
              See Features
            </a>
          </div>
        </div>
      </section>

      <section id="features" className="py-16 max-w-6xl mx-auto px-4">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold text-accent-text uppercase tracking-wider">Features</p>
          <h2 className="text-2xl font-bold text-ink mt-1 tracking-tight">The MacroStack Pillars</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-surface border border-hairline">
            <BarChart3 className="w-6 h-6 text-accent-text mb-3" />
            <h3 className="text-base font-bold text-ink mb-1">1. Paywall-Free UK Macro Logging</h3>
            <p className="text-xs text-ink-secondary mb-3 leading-relaxed">
              Log daily nutrition with UK CoFID 2021 and Open Food Facts UK, custom meal slots, and manual training days from day one.
            </p>
            <div className="text-xs text-ink-secondary flex items-start gap-1.5">
              <Check className="w-3.5 h-3.5 text-accent-text shrink-0 mt-0.5" />
              <span>Scan and import existing PT plans so you never miss a target.</span>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-surface border border-hairline">
            <Sliders className="w-6 h-6 text-accent-text mb-3" />
            <h3 className="text-base font-bold text-ink mb-1">2. Monthly &amp; Weekly Reviews</h3>
            <p className="text-xs text-ink-secondary mb-3 leading-relaxed">
              ClearScore-style 1st-of-the-month Monthly MacroStack Review alongside your Weekly Review Summary.
            </p>
            <div className="text-xs text-ink-secondary flex items-start gap-1.5">
              <Check className="w-3.5 h-3.5 text-accent-text shrink-0 mt-0.5" />
              <span>Track Consistency, On-Track Days, and UK supermarket meal planning.</span>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-surface border border-hairline">
            <Users className="w-6 h-6 text-accent-text mb-3" />
            <h3 className="text-base font-bold text-ink mb-1">3. The Coach&apos;s Command Centre</h3>
            <p className="text-xs text-ink-secondary mb-3 leading-relaxed">
              Manage your entire roster from one place. Access real-time food logs and monitor client consistency and on-track days.
            </p>
            <div className="text-xs text-ink-secondary flex items-start gap-1.5">
              <Check className="w-3.5 h-3.5 text-accent-text shrink-0 mt-0.5" />
              <span>Human Coach Hub (documents and async Q&amp;A) included free on the Base Platform.</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="p-6 rounded-xl bg-surface border border-hairline">
            <Camera className="w-5 h-5 text-accent-text mb-3" />
            <h3 className="text-sm font-bold text-ink mb-1">Progress Photo Check-Ins</h3>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Ghost Camera alignment and Timeline Player included on Free &amp; Coach Starter, with consent-gated side-by-side comparison.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-surface border border-hairline">
            <CalendarCheck className="w-5 h-5 text-accent-text mb-3" />
            <h3 className="text-sm font-bold text-ink mb-1">Curated Recipe Lists &amp; Swaps</h3>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Coaches assign Boost or Restrict recipe lists while clients browse UK-standardised meals and build shopping lists.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-surface border border-hairline">
            <ShieldCheck className="w-5 h-5 text-accent-text mb-3" />
            <h3 className="text-sm font-bold text-ink mb-1">Zero-Medical-Data Biometrics</h3>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Raw steps, heart rate, and sleep stay strictly on-device. Only opt-in pacing signals sync when you choose.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 border-t border-hairline bg-surface-subtle text-center px-4">
        <div className="max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-4 text-xs font-mono tabular-nums text-ink-muted mb-3">
            <span>£0 Starter Platform</span>
            <span>·</span>
            <span>100% UK CoFID 2021</span>
            <span>·</span>
            <span>1st-of-Month Reviews</span>
          </div>
          <h2 className="text-xl font-bold text-ink mb-2">Ready for evidence-based infrastructure?</h2>
          <p className="text-xs text-ink-secondary mb-5">
            Join independent coaches and personal clients tracking with clinical precision.
          </p>
          <Link
            to="/signup"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-bold text-xs transition-colors"
          >
            <span>Create Free Account</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </div>
  )
}

