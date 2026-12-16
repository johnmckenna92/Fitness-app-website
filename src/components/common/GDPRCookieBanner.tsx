import { useState, useEffect } from 'react'
import { Cookie, ShieldCheck, X } from 'lucide-react'

const COOKIE_CONSENT_KEY = 'macrostack_cookie_consent'
const LEGACY_COOKIE_CONSENT_KEY = 'kl_cookie_consent'

export const GDPRCookieBanner = () => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let consent = localStorage.getItem(COOKIE_CONSENT_KEY)
    if (!consent) {
      const legacyConsent = localStorage.getItem(LEGACY_COOKIE_CONSENT_KEY)
      if (legacyConsent) {
        localStorage.setItem(COOKIE_CONSENT_KEY, legacyConsent)
        localStorage.removeItem(LEGACY_COOKIE_CONSENT_KEY)
        consent = legacyConsent
      }
    }
    if (!consent) {
      setVisible(true)
    }
  }, [])

  const handleAcceptAll = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({ essential: true, analytics: true }))
    localStorage.removeItem(LEGACY_COOKIE_CONSENT_KEY)
    setVisible(false)
  }

  const handleEssentialOnly = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({ essential: true, analytics: false }))
    localStorage.removeItem(LEGACY_COOKIE_CONSENT_KEY)
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 rounded-2xl border border-zinc-700 bg-zinc-900/95 p-5 shadow-2xl backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
          <Cookie className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-white text-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>UK & GDPR Privacy Notice</span>
          </div>
          <p className="text-[11px] text-zinc-300 leading-relaxed">
            MacroStack utilises strictly essential cookies to maintain secure authentication tokens and local trainer layouts. Optional analytical cookies assist us in optimising meal matching queries.
          </p>
        </div>
        <button
          onClick={handleEssentialOnly}
          className="text-zinc-500 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 text-xs">
        <button
          onClick={handleEssentialOnly}
          className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 font-medium text-zinc-300 hover:text-white transition-colors"
        >
          Essential Only
        </button>
        <button
          onClick={handleAcceptAll}
          className="rounded-lg bg-emerald-500 px-3.5 py-1.5 font-bold text-zinc-950 hover:bg-emerald-400 transition-colors"
        >
          Accept All Cookies
        </button>
      </div>
    </div>
  )
}
