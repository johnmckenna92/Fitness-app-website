import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Loader2, ArrowLeft, ShieldAlert } from 'lucide-react'

export const PlanViewer: React.FC = () => {
  const { clientId, fileName } = useParams<{ clientId: string; fileName: string }>()
  const navigate = useNavigate()
  const [signedUrl, setSignedUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let isMounted = true

    const generateUrl = async () => {
      if (!clientId || !fileName) {
        if (isMounted) {
          setError(true)
          setLoading(false)
        }
        return
      }

      try {
        const { data, error: signedUrlErr } = await supabase.storage
          .from('pt-plans')
          .createSignedUrl(`${clientId}/${fileName}`, 60)

        if (signedUrlErr || !data?.signedUrl) {
          throw signedUrlErr || new Error('Failed to generate signed URL')
        }

        if (isMounted) {
          setSignedUrl(data.signedUrl)
          setLoading(false)
        }
      } catch (err) {
        console.error('[PlanViewer] Error generating signed URL:', err)
        if (isMounted) {
          setError(true)
          setLoading(false)
        }
      }
    }

    generateUrl()

    return () => {
      isMounted = false
    }
  }, [clientId, fileName])

  const handleReturn = () => {
    if (clientId) {
      navigate(`/client/${clientId}`)
    } else {
      navigate('/roster')
    }
  }

  // Loading State
  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-canvas text-ink">
        <div className="relative flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-accent-text animate-spin relative z-10" />
        </div>
        <p className="mt-6 text-sm font-semibold tracking-wider text-accent-text uppercase">
          Generating Secure Access Link...
        </p>
        <p className="mt-1 text-xs text-ink-muted">MacroStack Secure Document Vault</p>
      </div>
    )
  }

  // Expired / Error State
  if (error || !signedUrl) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-canvas p-6 text-center text-ink">
        <div className="w-16 h-16 rounded-xl bg-surface border border-hairline flex items-center justify-center mb-6">
          <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 text-rose-500" />
          </div>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-ink mb-2">
          This secure link has expired.
        </h1>
        <p className="text-sm text-ink-secondary max-w-sm mb-8 leading-relaxed">
          For athlete privacy, signed access tokens are temporary and expire after 60 seconds. Please return to the workspace to refresh or open a new link.
        </p>

        <button
          onClick={handleReturn}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-semibold text-sm transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Workspace</span>
        </button>
      </div>
    )
  }

  // Success State
  return (
    <div className="fixed inset-0 z-50 bg-canvas flex flex-col">
      {/* Top Bar */}
      <div className="h-14 px-4 bg-surface border-b border-hairline flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <button
            onClick={handleReturn}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-subtle border border-hairline hover:border-strong text-ink text-xs font-medium transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Workspace</span>
          </button>
          <div className="h-4 w-px bg-hairline hidden sm:block" />
          <div className="truncate">
            <span className="text-xs text-ink-secondary block truncate">{fileName}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium bg-accent-soft text-accent-text border border-accent-border">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            Secure Session Active
          </span>
        </div>
      </div>

      {/* Embedded Iframe */}
      <div className="flex-1 w-full bg-canvas overflow-hidden">
        <iframe
          src={signedUrl}
          title={fileName || 'Prescribed Plan Viewer'}
          className="w-full h-full border-0"
        />
      </div>
    </div>
  )
}
