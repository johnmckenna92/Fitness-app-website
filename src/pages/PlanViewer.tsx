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
      navigate(`/trainer-dashboard/client/${clientId}`)
    } else {
      navigate('/trainer-dashboard')
    }
  }

  // Loading State
  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950 text-white">
        <div className="relative flex items-center justify-center">
          <div className="absolute w-20 h-20 rounded-full bg-emerald-500/20 animate-ping" />
          <Loader2 className="w-10 h-10 text-emerald-500 animate-spin relative z-10" />
        </div>
        <p className="mt-6 text-sm font-semibold tracking-wider text-emerald-400 uppercase animate-pulse">
          Generating Secure Access Link...
        </p>
        <p className="mt-1 text-xs text-zinc-500">MacroStack Secure Document Vault</p>
      </div>
    )
  }

  // Expired / Error State
  if (error || !signedUrl) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950 p-6 text-center text-zinc-100">
        <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 shadow-xl relative">
          <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 text-rose-500" />
          </div>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-white mb-2">
          This secure link has expired.
        </h1>
        <p className="text-sm text-zinc-400 max-w-sm mb-8 leading-relaxed">
          For athlete privacy, signed access tokens are temporary and expire after 60 seconds. Please return to the dashboard to refresh or open a new link.
        </p>

        <button
          onClick={handleReturn}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition-all duration-200 shadow-lg shadow-emerald-500/10 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </button>
      </div>
    )
  }

  // Success State
  return (
    <div className="fixed inset-0 z-50 bg-zinc-950 flex flex-col">
      {/* Top Bar */}
      <div className="h-14 px-4 bg-zinc-900/90 backdrop-blur border-b border-zinc-800 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <button
            onClick={handleReturn}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </button>
          <div className="h-4 w-px bg-zinc-800 hidden sm:block" />
          <div className="truncate">
            <span className="text-xs text-zinc-400 block truncate">{fileName}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Secure Session Active
          </span>
        </div>
      </div>

      {/* Embedded Iframe */}
      <div className="flex-1 w-full bg-zinc-950 overflow-hidden">
        <iframe
          src={signedUrl}
          title={fileName || 'Prescribed Plan Viewer'}
          className="w-full h-full border-0"
        />
      </div>
    </div>
  )
}
