import { Shield } from 'lucide-react'

export const ReCaptchaNotice = () => {
  return (
    <div className="flex items-center justify-center gap-1.5 pt-3 text-[11px] text-zinc-500">
      <Shield className="h-3 w-3 text-zinc-400" />
      <span>
        Protected by reCAPTCHA v3.{' '}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noreferrer"
          className="text-zinc-400 underline hover:text-zinc-200"
        >
          Privacy
        </a>{' '}
        &amp;{' '}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noreferrer"
          className="text-zinc-400 underline hover:text-zinc-200"
        >
          Terms
        </a>
      </span>
    </div>
  )
}
