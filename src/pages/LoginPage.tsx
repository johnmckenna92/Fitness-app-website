import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { SEO } from '../components/seo/SEO'
import { ReCaptchaNotice } from '../components/auth/ReCaptchaNotice'
import { Activity, Lock, Mail, ArrowRight, Loader2, AlertCircle, Clock } from 'lucide-react'

export const LoginPage: React.FC = () => {
  const { signIn, role } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const searchParams = new URLSearchParams(location.search)
  const isTimeout = searchParams.get('reason') === 'timeout'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [authError, setAuthError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFieldErrors({})
    setAuthError(null)

    const nextErrors: { email?: string; password?: string } = {}
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (!password) {
      nextErrors.password = 'Please enter your password.'
    }
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      return
    }

    setLoading(true)

    try {
      const { error } = await signIn(email.trim(), password)
      if (error) {
        const msg = error.message.toLowerCase().includes('invalid')
          ? 'Incorrect email or password.'
          : error.message
        setAuthError(msg)
        setLoading(false)
        return
      }

      // Check if there was an intended redirect URL
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname

      if (from) {
        navigate(from, { replace: true })
      } else {
        // Fallback based on known role or client default
        navigate(role === 'trainer' ? '/trainer-dashboard' : '/client-dashboard', { replace: true })
      }
    } catch (err: unknown) {
      setAuthError((err as Error).message || 'An unexpected error occurred.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-canvas text-ink">
      <SEO title="Sign In | MacroStack Portal" description="Access your evidence-based macro logs, client dashboard, or trainer workstation." />

      <div className="w-full max-w-md p-8 rounded-2xl bg-surface border border-hairline">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-accent mb-3 text-on-accent font-bold">
            <Activity className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-bold text-ink tracking-tight">Welcome Back</h1>
          <p className="text-xs text-ink-secondary mt-1">Sign in to your MacroStack account</p>
        </div>

        {isTimeout && !authError && (
          <div className="mb-6 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-amber-600 dark:text-amber-400 text-xs">
            <Clock className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">Session Expired</span>
              <span>You have been signed out due to 30 minutes of inactivity to protect sensitive client information. Please sign in again.</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1.5">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-muted">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (fieldErrors.email || authError) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }))
                    setAuthError(null)
                  }
                }}
                placeholder="client@domain.co.uk"
                className={`w-full pl-9 pr-3 py-2 text-sm bg-input border rounded-lg text-ink placeholder:text-ink-muted focus:outline-none transition-colors ${
                  fieldErrors.email || authError
                    ? 'border-rose-500 focus:border-rose-500'
                    : 'border-input-border focus:border-accent'
                }`}
              />
            </div>
            {fieldErrors.email && (
              <p className="mt-1.5 text-xs text-rose-500">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-ink-secondary">Password</label>
              <a href="#forgot" className="text-[11px] text-accent-text hover:underline">
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-muted">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (fieldErrors.password || authError) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }))
                    setAuthError(null)
                  }
                }}
                placeholder="••••••••••••"
                className={`w-full pl-9 pr-3 py-2 text-sm bg-input border rounded-lg text-ink placeholder:text-ink-muted focus:outline-none transition-colors ${
                  fieldErrors.password || authError
                    ? 'border-rose-500 focus:border-rose-500'
                    : 'border-input-border focus:border-accent'
                }`}
              />
            </div>
            {fieldErrors.password && (
              <p className="mt-1.5 text-xs text-rose-500">{fieldErrors.password}</p>
            )}
            {authError && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-500 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{authError}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 px-4 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-50 text-on-accent font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-hairline text-center text-xs text-ink-secondary">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="text-accent-text font-medium hover:underline">
            Register here
          </Link>
        </div>

        <ReCaptchaNotice />
      </div>
    </div>
  )
}
