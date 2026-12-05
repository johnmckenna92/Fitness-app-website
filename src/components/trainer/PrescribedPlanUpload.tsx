import React, { useEffect, useState, useCallback, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import { Skeleton } from '../ui/Skeleton'
import {
  FileUp,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  Trash2,
} from 'lucide-react'
import { ScanConfirmationModal, type ExtractedData } from './ScanConfirmationModal'

interface StorageFile {
  name: string
  id?: string
  created_at?: string
  updated_at?: string
  size?: number
}

interface PrescribedPlanUploadProps {
  clientId: string
  onTargetsUpdated?: () => void
}

export const PrescribedPlanUpload: React.FC<PrescribedPlanUploadProps> = ({ clientId, onTargetsUpdated }) => {
  const [plans, setPlans] = useState<StorageFile[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [uploading, setUploading] = useState<boolean>(false)
  const [scanning, setScanning] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState<boolean>(false)
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const loadPlans = useCallback(async () => {
    if (!clientId) return
    try {
      const { data, error: storageErr } = await supabase.storage.from('pt-plans').list(clientId, {
        sortBy: { column: 'created_at', order: 'desc' },
      })
      if (storageErr) {
        console.warn('[PrescribedPlanUpload] Storage list notice:', storageErr.message)
        setPlans([])
      } else {
        setPlans((data as StorageFile[]) || [])
      }
    } catch (err) {
      console.warn('[PrescribedPlanUpload] List exception:', err)
    } finally {
      setLoading(false)
    }
  }, [clientId])

  useEffect(() => {
    loadPlans()
  }, [loadPlans])

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const res = (reader.result as string) || ''
        const base64 = res.includes(',') ? res.split(',')[1] : res
        resolve(base64)
      }
      reader.onerror = (e) => reject(e)
      reader.readAsDataURL(file)
    })
  }

  const handleFileUpload = async (file: File) => {
    if (!clientId) return

    const allowedMimes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/jpg']
    const isAllowed = allowedMimes.includes(file.type) || /\.(pdf|png|jpe?g|webp)$/i.test(file.name)

    if (!isAllowed) {
      setError('Invalid file format. Please upload a PDF or image file (.pdf, .png, .jpg, .webp).')
      return
    }

    if (file.size > 20 * 1024 * 1024) {
      setError('File exceeds the 20MB limit.')
      return
    }

    setUploading(true)
    setError(null)

    try {
      const filePath = `${clientId}/${file.name}`

      const { error: uploadErr } = await supabase.storage.from('pt-plans').upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      })

      if (uploadErr) throw uploadErr

      await loadPlans()
      setUploading(false)
      setScanning(true)

      let base64 = ''
      try {
        base64 = await fileToBase64(file)
      } catch (b64Err) {
        console.warn('[PrescribedPlanUpload] base64 encoding failed:', b64Err)
      }

      let scanResult: ExtractedData | null = null
      try {
        const { data, error: fnErr } = await supabase.functions.invoke('parse-pt-plan', {
          body: {
            filePath,
            mimeType: file.type || 'application/pdf',
            fileBase64: base64,
          },
        })
        if (fnErr) {
          console.error('[parse-pt-plan] Invocation error details:', {
            message: fnErr.message,
            name: fnErr.name,
            context: (fnErr as unknown as { context?: unknown }).context,
          })
          throw fnErr
        }
        if (data && data.macros) {
          scanResult = data as ExtractedData
        }
      } catch (parseErr: unknown) {
        console.warn('[PrescribedPlanUpload] parse-pt-plan invocation fallback:', parseErr)
        scanResult = {
          macros: { calories: null, protein: null, carbs: null, fats: null },
          confidence: 'low',
          notes: parseErr instanceof Error ? parseErr.message : 'Automatic Document Import failed. Please input targets manually.',
          protocol_notes: '',
        }
      }

      if (!scanResult) {
        scanResult = {
          macros: { calories: null, protein: null, carbs: null, fats: null },
          confidence: 'low',
          notes: 'No readable nutrition targets found in document. Please input targets manually.',
          protocol_notes: '',
        }
      }

      setExtractedData(scanResult)
      setIsModalOpen(true)
      setSuccess(`Plan "${file.name}" uploaded. Confirm extracted daily targets.`)
      setTimeout(() => setSuccess(null), 5000)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed'
      setError(`Upload failed: ${msg}. (Verify that the 'pt-plans' storage bucket exists in cloud storage)`)
    } finally {
      setUploading(false)
      setScanning(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0])
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileUpload(e.target.files[0])
      e.target.value = ''
    }
  }

  const handleViewPlan = (fileName: string) => {
    if (!clientId) return
    window.open(`/viewer/pt-plan/${clientId}/${encodeURIComponent(fileName)}`, '_blank')
  }

  const deletePlan = async (fileName: string) => {
    if (!clientId) return
    if (!confirm(`Are you sure you want to remove "${fileName}"?`)) return
    try {
      const { error: delErr } = await supabase.storage.from('pt-plans').remove([`${clientId}/${fileName}`])
      if (delErr) throw delErr
      setPlans((prev) => prev.filter((p) => p.name !== fileName))
    } catch (err) {
      console.error('Failed to remove plan:', err)
      setError('Failed to delete file from storage.')
    }
  }

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <FileUp className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
            <span>Prescribed PT Plan</span>
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
            Upload custom workout or nutritional plans (.pdf, image) stored directly in cloud storage for this athlete.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {scanning && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-3 animate-pulse">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div>
            <p className="font-semibold text-emerald-700 dark:text-emerald-300">Scanning document for targets...</p>
            <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">MacroStack is analysing daily prescribed nutrition targets.</p>
          </div>
        </div>
      )}

      {/* Drag & Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !uploading && !scanning && fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center transition flex flex-col items-center justify-center gap-3 ${
          uploading || scanning
            ? 'cursor-wait border-zinc-300 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-950/20 opacity-80'
            : isDragging
            ? 'border-emerald-500 bg-emerald-500/10 cursor-pointer'
            : 'border-zinc-300 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/40 hover:border-emerald-500/40 dark:hover:border-zinc-700 hover:bg-emerald-500/5 dark:hover:bg-zinc-900/50 cursor-pointer'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept=".pdf,image/png,image/jpeg,image/webp,image/jpg"
          className="hidden"
          disabled={uploading || scanning}
        />

        <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
          {uploading || scanning ? <Loader2 className="w-6 h-6 animate-spin" /> : <UploadCloud className="w-6 h-6" />}
        </div>

        <div>
          <p className="text-sm font-semibold text-zinc-900 dark:text-white">
            {scanning
              ? 'Scanning document for targets...'
              : uploading
              ? 'Uploading plan to storage...'
              : 'Click to upload or drag & drop PT plan'}
          </p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
            Accepts PDF documents and images (PDF, PNG, JPG, WEBP up to 20MB)
          </p>
        </div>

        <button
          type="button"
          disabled={uploading || scanning}
          className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-transparent transition disabled:opacity-50"
        >
          {scanning ? 'Scanning...' : uploading ? 'Processing...' : 'Browse Local Files'}
        </button>
      </div>

      {/* Uploaded Plans List */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
          Active Client Plans ({plans.length})
        </h3>

        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full rounded-lg" />
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
        ) : plans.length === 0 ? (
          <div className="text-center py-6 border border-zinc-200 dark:border-zinc-800/80 rounded-xl bg-zinc-50 dark:bg-zinc-950/20 text-xs text-zinc-500">
            No prescribed training or nutrition plans uploaded yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {plans.map((p) => {
              const isPdf = p.name.toLowerCase().endsWith('.pdf')
              return (
                <div
                  key={p.name}
                  className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 group hover:border-zinc-300 dark:hover:border-zinc-700 transition"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-9 h-9 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shrink-0 text-emerald-600 dark:text-emerald-400">
                      {isPdf ? <FileText className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-medium text-zinc-900 dark:text-white truncate" title={p.name}>
                        {p.name.replace(/^\d+_/, '')}
                      </p>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                        {p.created_at ? new Date(p.created_at).toLocaleDateString('en-GB') : 'Ready'}
                        {p.size ? ` • ${Math.round(p.size / 1024)} KB` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleViewPlan(p.name)}
                      title="View / Download"
                      className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePlan(p.name)}
                      title="Delete Plan"
                      className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Extracted Targets Confirmation Modal */}
      <ScanConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        clientId={clientId}
        extractedData={extractedData}
        onTargetsApplied={() => {
          setSuccess('Prescribed daily targets updated successfully.')
          setTimeout(() => setSuccess(null), 4000)
          onTargetsUpdated?.()
        }}
      />
    </div>
  )
}
