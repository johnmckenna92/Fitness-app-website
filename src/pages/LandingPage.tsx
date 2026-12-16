import React from 'react'
import { Link } from 'react-router-dom'
import { SEO } from '../components/seo/SEO'
import { ArrowRight, Zap, Sliders, BrainCircuit, Check, BarChart3 } from 'lucide-react'

export const LandingPage: React.FC = () => {
  return (
    <div>
      <SEO
        title="Evidence-Based Tracking & Coaching UK | MacroStack"
        description="Precision tracking for serious athletes, and the ultimate workspace for independent coaches across the UK."
      />

      <section className="pt-16 pb-20 border-b border-zinc-800 text-center px-4">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-zinc-900 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-6">
            <Zap className="w-3.5 h-3.5" />
            <span>Evidence-Based Tracking & Coaching</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Precision tracking for serious athletes. <span className="text-emerald-400">The ultimate workspace for independent coaches.</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
            Take the guesswork out of your nutrition with adaptive tools, or upgrade your coaching business with real-time client insights. Clean data, strict UK metrics, and zero motivational fluff.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-zinc-950 font-bold text-sm"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-medium text-sm"
            >
              See Features
            </a>
          </div>
        </div>
      </section>

      <section id="features" className="py-16 max-w-6xl mx-auto px-4">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Features</p>
          <h2 className="text-2xl font-bold text-white mt-1">The MacroStack Pillars</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
            <BarChart3 className="w-6 h-6 text-emerald-400 mb-3" />
            <h3 className="text-base font-bold text-white mb-1">1. Adaptive Macro Tracking</h3>
            <p className="text-xs text-zinc-400 mb-3">Digital coaching that adjusts to your metabolism in real time.</p>
            <div className="text-xs text-zinc-300 flex items-start gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" /> Easily scan and import your existing PT plans so you never miss a target.</div>
          </div>

          <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
            <Sliders className="w-6 h-6 text-emerald-400 mb-3" />
            <h3 className="text-base font-bold text-white mb-1">2. Effortless UK Meal Planning</h3>
            <p className="text-xs text-zinc-400 mb-3">Discover recipes tailored to your targets and instantly generate shopping lists.</p>
            <div className="text-xs text-zinc-300 flex items-start gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" /> Mapped to standard UK supermarket sizes—no more awkward measurements.</div>
          </div>

          <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
            <BrainCircuit className="w-6 h-6 text-emerald-400 mb-3" />
            <h3 className="text-base font-bold text-white mb-1">3. The Coach's Command Centre</h3>
            <p className="text-xs text-zinc-400 mb-3">Manage your entire roster from one place. Access real-time food logs and monitor adherence.</p>
            <div className="text-xs text-zinc-300 flex items-start gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" /> Automatically unlock premium app features for your clients.</div>
          </div>
        </div>
      </section>

      <section className="py-14 border-t border-zinc-800 bg-zinc-900/30 text-center px-4">
        <h2 className="text-xl font-bold text-white mb-2">Ready for evidence-based infrastructure?</h2>
        <p className="text-xs text-zinc-400 mb-5">Join independent coaches and standalone athletes tracking with scientific precision.</p>
        <Link
          to="/signup"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-emerald-400 text-zinc-950 font-bold text-xs"
        >
          <span>Create Free Account</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    </div>
  )
}

