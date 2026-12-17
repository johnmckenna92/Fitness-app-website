import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { SEO } from '../components/seo/SEO'
import { createBillingPortalSession } from '../lib/stripe'
import { Smartphone, LogOut, Download, Apple, ShieldCheck, CheckCircle2, CreditCard, AlertCircle, Loader2 } from 'lucide-react'

export const ClientDashboard: React.FC = () => {
  const { user, profile, refreshProfile, signOut } = useAuth()
  const [searchParams] = useSearchParams()
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  const [portalLoading, setPortalLoading] = useState(false)
  const [portalError, setPortalError] = useState<string | null>(null)
  const [downloadNotice, setDownloadNotice] = useState<{ platform: 'ios' | 'android'; message: string } | null>(null)
  const [nowMs] = useState(() => Date.now())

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

  // Tier & trial badge resolution (retain read-only legacy 'athlete' grandfathering without exposing 'athlete' in UI)
  const tier = profile?.subscription_tier === 'standard' || !profile?.subscription_tier ? 'free' : profile.subscription_tier
  const isPaidTier = tier === 'pro' || tier === 'athlete'
  const isManagedClient = Boolean(profile?.trainer_id && profile?.client_state !== 'deactivated')
  const canManageBilling = !isManagedClient && isPaidTier

  const handleManageBilling = async () => {
    if (!canManageBilling || portalLoading) return
    setPortalLoading(true)
    setPortalError(null)
    try {
      const portalUrl = await createBillingPortalSession('/client-dashboard')
      window.location.href = portalUrl
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Unable to open billing portal.')
      setPortalLoading(false)
    }
  }
  const isTrialActive = Boolean(
    profile?.trial_ends_at && new Date(profile.trial_ends_at).getTime() > nowMs
  )
  const membershipLabel = isPaidTier
    ? 'Pro Membership'
    : isTrialActive
      ? 'Pro (Trial)'
      : null

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 bg-canvas text-ink">
      <SEO title="Download Mobile App | MacroStack Client Portal" />

      <div className="w-full max-w-lg mx-auto">
        {/* Download Hub Card */}
        <div className="bg-surface border border-hairline rounded-3xl p-6 sm:p-8 text-center">
          {paymentSuccess && (
            <div className="mb-6 p-3 rounded-xl bg-accent-soft border border-accent-border text-accent-text text-xs font-medium flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Subscription confirmed. Your tier capabilities have been refreshed.</span>
            </div>
          )}

          {/* Smartphone Icon */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-accent-soft border border-accent-border text-accent-text mx-auto flex items-center justify-center mb-6">
            <Smartphone className="w-8 h-8 sm:w-10 sm:h-10" />
          </div>

          {/* Tag & Membership Tier */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-soft border border-accent-border text-accent-text text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Mobile Companion Required</span>
            </div>
            {membershipLabel && (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-subtle border border-hairline text-ink text-xs font-bold uppercase tracking-wider">
                <span>{membershipLabel}</span>
              </div>
            )}
          </div>

          {/* Main Heading */}
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight mb-3">
            Download the MacroStack App
          </h1>

          {/* Core Body Message */}
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed mb-8">
            MacroStack tracking, macro guidance, barcode scanning, and coach communication require the iOS or Android companion app. Client data and active targets are accessible exclusively on mobile.
          </p>

          {/* Download Badges & Direct Links */}
          <div className="mb-8 space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              {/* Apple App Store Button */}
              <button
                type="button"
                onClick={() =>
                  setDownloadNotice({
                    platform: 'ios',
                    message: 'The iOS TestFlight / App Store build will be available shortly. Please check your invitation email.',
                  })
                }
                className="w-full sm:w-auto flex-1 flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-surface-subtle hover:bg-surface text-ink font-medium text-xs sm:text-sm border border-strong transition-colors group"
              >
                <Apple className="w-5 h-5 shrink-0 text-ink group-hover:scale-105 transition-transform" />
                <div className="text-left">
                  <span className="block text-[10px] text-ink-muted leading-none">Download on the</span>
                  <span className="block font-bold text-sm leading-tight text-ink">App Store</span>
                </div>
              </button>

              {/* Google Play Store Button */}
              <button
                type="button"
                onClick={() =>
                  setDownloadNotice({
                    platform: 'android',
                    message: 'The Android APK / Play Store build will be available shortly. Please check your invitation email.',
                  })
                }
                className="w-full sm:w-auto flex-1 flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-surface-subtle hover:bg-surface text-ink font-medium text-xs sm:text-sm border border-strong transition-colors group"
              >
                <Download className="w-5 h-5 shrink-0 text-accent-text group-hover:scale-105 transition-transform" />
                <div className="text-left">
                  <span className="block text-[10px] text-ink-muted leading-none">GET IT ON</span>
                  <span className="block font-bold text-sm leading-tight text-ink">Google Play</span>
                </div>
              </button>
            </div>

            {downloadNotice && (
              <p
                role="status"
                aria-live="polite"
                className="text-xs text-accent-text bg-accent-soft border border-accent-border rounded-xl px-3.5 py-2.5"
              >
                {downloadNotice.message}
              </p>
            )}
          </div>

          {/* Account Indicator & Sign Out */}
          {canManageBilling && (
            <div className="mb-6 space-y-2">
              {portalError && (
                <p className="text-xs text-rose-500 font-medium flex items-center justify-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{portalError}</span>
                </p>
              )}
              <button
                type="button"
                onClick={handleManageBilling}
                disabled={portalLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-hairline bg-surface-subtle hover:border-strong text-ink text-xs font-semibold transition-colors disabled:opacity-60"
              >
                {portalLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CreditCard className="w-3.5 h-3.5" />
                )}
                <span>{portalLoading ? 'Opening Billing Portal...' : 'Manage Billing & Subscription'}</span>
              </button>
            </div>
          )}

          <div className="pt-6 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-secondary">
            <span className="truncate max-w-[220px]">
              Signed in as <strong className="text-ink">{user?.email}</strong>
            </span>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-ink-secondary hover:text-rose-500 hover:bg-rose-500/10 transition-colors font-medium text-xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Coach Link Info Note */}
        <p className="mt-4 text-center text-xs text-ink-muted">
          Need assistance pairing your account with your trainer? Check your coach invite email or sign in directly within the mobile app.
        </p>
      </div>
    </div>
  )
}
