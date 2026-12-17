import React from 'react'
import { Link } from 'react-router-dom'
import { Activity, ShieldCheck, HeartPulse } from 'lucide-react'

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-hairline bg-surface text-ink-secondary text-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center text-on-accent font-bold">
                <Activity className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-sm text-ink">MACROSTACK UK</span>
            </div>
            <p className="text-ink-secondary leading-relaxed">
              MacroStack provides evidence-based tracking for personal users and dedicated coaching tools for independent personal trainers across the UK.
            </p>
            <div className="flex items-center gap-2 text-ink-secondary text-[11px]">
              <ShieldCheck className="w-4 h-4 text-accent-text" />
              <span>Evidence-Based UK Architecture</span>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-ink mb-3 text-sm">Platform</h4>
            <ul className="space-y-2">
              <li><a href="/#features" className="hover:text-ink transition">Adaptive Macro Tracking</a></li>
              <li><a href="/#features" className="hover:text-ink transition">Instant Food Database</a></li>
              <li><Link to="/pricing" className="hover:text-ink transition">UK Meal Planning</Link></li>
              <li><Link to="/pricing" className="hover:text-ink transition">Independent Coach Workspace</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-ink mb-3 text-sm">Portals</h4>
            <ul className="space-y-2">
              <li><Link to="/login" className="hover:text-ink transition">Client Companion Sign In</Link></li>
              <li><Link to="/signup?role=trainer" className="hover:text-ink transition">Independent Coach Workspace</Link></li>
              <li><Link to="/signup" className="hover:text-ink transition">Core &amp; Pro Signup</Link></li>
              <li><Link to="/pricing" className="hover:text-ink transition">Membership Plans</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-ink mb-3 text-sm">Strict UK Standards</h4>
            <p className="text-ink-secondary mb-3 leading-relaxed">
              Strict UK localisation: native packaging normalisation (g, ml, standardised tins), dynamic digital coaching, and zero motivational fluff.
            </p>
            <div className="flex items-center gap-2 text-ink-secondary">
              <ShieldCheck className="w-4 h-4 text-accent-text shrink-0" />
              <HeartPulse className="w-4 h-4 text-accent-text shrink-0" />
              <span className="text-[11px] font-mono">Bank-grade data privacy</span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-4 text-ink-muted">
          <div className="space-y-1 text-center sm:text-left">
            <p>© {new Date().getFullYear()} MacroStack Technologies Ltd. Registered in England &amp; Wales.</p>
            <p className="text-[11px] text-ink-muted">
              Contains public sector information licensed under the Open Government Licence v3.0
            </p>
          </div>
          <div className="flex gap-4">
            <span className="hover:text-ink cursor-pointer">Privacy Policy</span>
            <span className="hover:text-ink cursor-pointer">Terms of Service</span>
            <span className="hover:text-ink cursor-pointer">GDPR Compliance</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
