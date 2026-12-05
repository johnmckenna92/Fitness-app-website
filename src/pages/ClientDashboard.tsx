import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { SEO } from '../components/seo/SEO'
import { Smartphone, LogOut, Download, Apple, ShieldCheck, CheckCircle2 } from 'lucide-react'

export const ClientDashboard: React.FC = () => {
  const { user, profile, refreshProfile, signOut } = useAuth()
  const [searchParams] = useSearchParams()
  const [paymentSuccess, setPaymentSuccess] = useState(false)

  useEffect(() => {
    if (searchParams.get('payment') === 'success') {
      setPaymentSuccess(true)
      refreshProfile()
      // Clean query parameter from browser address bar smoothly
      const url = new URL(window.location.href)
      url.searchParams.delete('payment')
      window.history.replaceState({}, document.title, url.pathname + url.search)
    }
  }, [searchParams, refreshProfile])

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (err) {
      console.error('Failed to sign out:', err)
    }
  }

  // Tier badge resolution
  const tier = profile?.subscription_tier || 'standard'
  const isPaidTier = tier === 'pro' || tier === 'athlete'

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <SEO title="Download Mobile App | MacroStack Client Portal" />

      <div className="w-full max-w-lg mx-auto">
        {/* Download Hub Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl text-center relative overflow-hidden">
          {/* Subtle glow / gradient accent behind icon */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-24 bg-emerald-500/10 blur-2xl rounded-full pointer-events-none" />

          {paymentSuccess && (
            <div className="mb-6 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-medium flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Subscription confirmed. Your tier capabilities have been refreshed.</span>
            </div>
          )}

          {/* Smartphone Icon */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 dark:text-emerald-400 mx-auto flex items-center justify-center mb-6 shadow-sm">
            <Smartphone className="w-8 h-8 sm:w-10 sm:h-10" />
          </div>

          {/* Tag & Membership Tier */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Mobile Companion Required</span>
            </div>
            {isPaidTier && (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white text-xs font-bold uppercase tracking-wider">
                <span>{tier} Membership</span>
              </div>
            )}
          </div>

          {/* Main Heading */}
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight mb-3">
            Download the MacroStack App
          </h1>

          {/* Core Body Message */}
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed mb-8">
            MacroStack tracking, macro guidance, barcode scanning, and coach communication require the iOS or Android companion app. Client data and active targets are accessible exclusively on mobile.
          </p>

          {/* Download Badges & Direct Links */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            {/* Apple App Store Button */}
            <a
              href="#download-ios"
              onClick={(e) => {
                e.preventDefault()
                alert('The iOS TestFlight / App Store build will be available shortly. Please check your invitation email.')
              }}
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-zinc-950 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-white font-medium text-xs sm:text-sm border border-zinc-800 dark:border-zinc-700 transition shadow-sm group"
            >
              <Apple className="w-5 h-5 shrink-0 group-hover:scale-105 transition-transform" />
              <div className="text-left">
                <span className="block text-[10px] text-zinc-400 leading-none">Download on the</span>
                <span className="block font-bold text-sm leading-tight text-white">App Store</span>
              </div>
            </a>

            {/* Google Play Store Button */}
            <a
              href="#download-android"
              onClick={(e) => {
                e.preventDefault()
                alert('The Android APK / Play Store build will be available shortly. Please check your invitation email.')
              }}
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-zinc-950 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-white font-medium text-xs sm:text-sm border border-zinc-800 dark:border-zinc-700 transition shadow-sm group"
            >
              <Download className="w-5 h-5 shrink-0 text-emerald-400 group-hover:scale-105 transition-transform" />
              <div className="text-left">
                <span className="block text-[10px] text-zinc-400 leading-none">GET IT ON</span>
                <span className="block font-bold text-sm leading-tight text-white">Google Play</span>
              </div>
            </a>
          </div>

          {/* Account Indicator & Sign Out */}
          <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="truncate max-w-[220px]">
              Signed in as <strong className="text-zinc-700 dark:text-zinc-300">{user?.email}</strong>
            </span>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition font-medium text-xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Coach Link Info Note */}
        <p className="mt-4 text-center text-xs text-zinc-400 dark:text-zinc-500">
          Need assistance pairing your account with your trainer? Check your coach invite email or sign in directly within the mobile app.
        </p>
      </div>
    </div>
  )
}
