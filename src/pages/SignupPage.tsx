import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { SEO } from '../components/seo/SEO'
import { ReCaptchaNotice } from '../components/auth/ReCaptchaNotice'
import { Activity, Lock, Mail, User, Loader2, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { STRIPE_PRICE_MAP } from '../lib/stripe'

export const SignupPage: React.FC = () => {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const coachParam = searchParams.get('coach')
  const [coachId] = useState<string | null>(coachParam)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [role, setRole] = useState<'client' | 'trainer'>(() => {
    if (coachParam) return 'client'
    const roleParam = searchParams.get('role')
    return roleParam === 'coach' || roleParam === 'trainer' ? 'trainer' : 'client'
  })
  const [loading, setLoading] = useState(false)
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false)
  const [checkoutStatus, setCheckoutStatus] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string
    email?: string
    password?: string
    terms?: string
  }>({})
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isProcessingCheckout) {
      console.warn('[SignupPage] Submission/redirect blocked: isProcessingCheckout is currently active.')
      return
    }
    setError(null)
    setFieldErrors({})

    const nextErrors: { name?: string; email?: string; password?: string; terms?: string } = {}
    if (!name.trim()) nextErrors.name = 'Please enter your full name.'
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      nextErrors.password = 'Password must be at least 8 characters and include uppercase, lowercase, and a number.'
    }
    if (!termsAccepted) {
      nextErrors.terms = 'You must agree to the Terms of Service and Privacy Policy.'
    }
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      return
    }
    setLoading(true)

    try {
      const assignedCoach = coachId || (inviteCode.trim() ? `MS-${inviteCode.trim()}` : undefined)
      const res = await signUp(email, password, name, role, assignedCoach)
      if (res.error) {
        setError(res.error.message)
        setLoading(false)
        return
      }

      // Security check: purchase intent extraction and validation
      const intent = sessionStorage.getItem('macrostack_checkout_intent') || searchParams.get('intent')

      if (intent && STRIPE_PRICE_MAP[intent]) {
        try {
          setIsProcessingCheckout(true)
          setCheckoutStatus('Securing checkout...')
          const priceId = STRIPE_PRICE_MAP[intent]

          const { data, error: checkoutError } = await supabase.functions.invoke('stripe-checkout', {
            body: {
              price_id: priceId,
              tier: intent,
            },
          })

          if (checkoutError) {
            setError(checkoutError.message || 'Failed to initialize payment gateway.')
            setIsProcessingCheckout(false)
            setLoading(false)
            sessionStorage.removeItem('macrostack_checkout_intent')
            return
          } else if (data?.checkout_url) {
            sessionStorage.removeItem('macrostack_checkout_intent')
            window.location.href = data.checkout_url
            return
          } else {
            setError('Unable to start checkout session. Please try again from your dashboard.')
            setIsProcessingCheckout(false)
            setLoading(false)
            sessionStorage.removeItem('macrostack_checkout_intent')
            return
          }
        } catch (checkoutErr: unknown) {
          setError((checkoutErr as Error).message || 'Unable to connect to payment gateway.')
          setIsProcessingCheckout(false)
          setLoading(false)
          sessionStorage.removeItem('macrostack_checkout_intent')
          return
        }
      }

      // If invalid, missing, or free tier intent:
      sessionStorage.removeItem('macrostack_checkout_intent')
      navigate('/portal', { replace: true })
    } catch (err: unknown) {
      console.error('[SignupPage] Signup uncaught exception:', err)
      setError((err as Error).message || 'Signup failed.')
      setLoading(false)
      setIsProcessingCheckout(false)
    }
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-canvas text-ink">
      <SEO title="Create Account | MacroStack" description="Start evidence-based macro tracking." />

      <div className="relative w-full max-w-md p-8 rounded-2xl bg-surface border border-hairline overflow-hidden">
        {isProcessingCheckout && (
          <div className="absolute inset-0 bg-canvas/95 z-30 flex flex-col items-center justify-center p-6 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-accent-text mb-3" />
            <p className="text-sm font-semibold text-ink">Securing checkout...</p>
            <p className="text-xs text-ink-secondary mt-1">Connecting to Stripe encrypted portal...</p>
          </div>
        )}

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-accent mb-3 text-on-accent font-bold">
            <Activity className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-bold text-ink">Create your account</h1>
          <p className="text-xs text-ink-secondary mt-1">Join the evidence-based tracking platform.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {!coachId ? (
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1.5">I am joining as a:</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('client')}
                  className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                    role === 'client'
                      ? 'border-accent-border bg-accent-soft text-accent-text'
                      : 'border-hairline bg-surface-subtle text-ink-secondary hover:text-ink'
                  }`}
                >
                  Personal / Client
                </button>
                <button
                  type="button"
                  onClick={() => setRole('trainer')}
                  className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                    role === 'trainer'
                      ? 'border-accent-border bg-accent-soft text-accent-text'
                      : 'border-hairline bg-surface-subtle text-ink-secondary hover:text-ink'
                  }`}
                >
                  Independent Coach
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-accent-soft border border-accent-border text-xs">
              <span className="font-semibold text-accent-text block">Coach Invitation Applied</span>
              <span className="text-ink-secondary text-[11px] mt-0.5 block">
                You are registering as a Client and will be automatically connected with your coach.
              </span>
            </div>
          )}

          {role === 'client' && !coachId && (
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">
                Coach Invite Code <span className="text-ink-muted font-normal">(Optional)</span>
              </label>
              <div className="flex rounded-lg border border-input-border bg-input overflow-hidden focus-within:border-accent">
                <div className="flex items-center px-3 bg-surface-subtle border-r border-hairline text-xs font-mono font-bold text-accent-text select-none">
                  MS-
                </div>
                <input
                  type="text"
                  maxLength={12}
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase())}
                  placeholder="A1B2C3D4"
                  className="w-full px-3 py-2 text-sm bg-transparent text-ink placeholder:text-ink-muted focus:outline-none uppercase font-mono"
                />
              </div>
              <p className="text-[10px] text-ink-muted mt-1">If your coach provided a registration code, enter it here.</p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-2.5 text-ink-muted" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }))
                }}
                placeholder="Alex Morgan"
                className={`w-full pl-9 pr-3 py-2 text-sm bg-input border rounded-lg text-ink placeholder:text-ink-muted focus:outline-none transition-colors ${
                  fieldErrors.name ? 'border-rose-500 focus:border-rose-500' : 'border-input-border focus:border-accent'
                }`}
              />
            </div>
            {fieldErrors.name && <p className="mt-1 text-xs text-rose-500">{fieldErrors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-2.5 text-ink-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }))
                }}
                placeholder="alex@domain.co.uk"
                className={`w-full pl-9 pr-3 py-2 text-sm bg-input border rounded-lg text-ink placeholder:text-ink-muted focus:outline-none transition-colors ${
                  fieldErrors.email ? 'border-rose-500 focus:border-rose-500' : 'border-input-border focus:border-accent'
                }`}
              />
            </div>
            {fieldErrors.email && <p className="mt-1 text-xs text-rose-500">{fieldErrors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-2.5 text-ink-muted" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }))
                }}
                placeholder="••••••••"
                className={`w-full pl-9 pr-3 py-2 text-sm bg-input border rounded-lg text-ink placeholder:text-ink-muted focus:outline-none transition-colors ${
                  fieldErrors.password ? 'border-rose-500 focus:border-rose-500' : 'border-input-border focus:border-accent'
                }`}
              />
            </div>
            {fieldErrors.password && <p className="mt-1 text-xs text-rose-500">{fieldErrors.password}</p>}
          </div>

          <div className="pt-1">
            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="terms"
                required
                checked={termsAccepted}
                onChange={(e) => {
                  setTermsAccepted(e.target.checked)
                  if (fieldErrors.terms) setFieldErrors((p) => ({ ...p, terms: undefined }))
                }}
                className="mt-0.5 h-4 w-4 rounded border-input-border bg-input text-accent focus:ring-accent focus:ring-offset-0 cursor-pointer"
              />
              <label htmlFor="terms" className="text-xs text-ink-secondary leading-tight cursor-pointer select-none">
                I agree to the Terms of Service and Privacy Policy
              </label>
            </div>
            {fieldErrors.terms && <p className="mt-1 text-xs text-rose-500">{fieldErrors.terms}</p>}
          </div>

          <button
            type="submit"
            disabled={loading || isProcessingCheckout || !termsAccepted}
            className="w-full mt-2 py-2.5 px-4 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-on-accent font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            {isProcessingCheckout ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Securing checkout...</span>
              </>
            ) : loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{checkoutStatus || 'Creating Account...'}</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </button>

          {error && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-500 font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </form>

        <div className="mt-6 pt-6 border-t border-hairline text-center text-xs text-ink-secondary">
          Already have an account? <Link to="/login" className="text-accent-text hover:underline font-medium">Sign In</Link>
        </div>

        <ReCaptchaNotice />
      </div>
    </div>
  )
}
