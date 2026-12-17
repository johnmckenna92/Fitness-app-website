import { Shield } from 'lucide-react'

export const ReCaptchaNotice = () => {
  return (
    <div className="flex items-center justify-center gap-1.5 pt-3 text-[11px] text-ink-muted">
      <Shield className="h-3 w-3 text-ink-muted" />
      <span>
        Protected by reCAPTCHA v3.{' '}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noreferrer"
          className="text-ink-secondary underline hover:text-ink"
        >
          Privacy
        </a>{' '}
        &amp;{' '}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noreferrer"
          className="text-ink-secondary underline hover:text-ink"
        >
          Terms
        </a>
      </span>
    </div>
  )
}
