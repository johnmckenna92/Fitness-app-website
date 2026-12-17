import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  FileText,
  Image as ImageIcon,
  Loader2,
  MessageSquare,
  Send,
  Trash2,
  Upload,
  X,
  Eye,
  AlertTriangle,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tables } from '../../types/database'

type Profile = Tables<'profiles'>
type CoachDocument = Tables<'coach_documents'>
type CoachQaMessage = Tables<'coach_qa_messages'>

interface ClientCoachHubPanelProps {
  trainerId: string
  client: Profile
}

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
])
const MAX_FILE_BYTES = 10 * 1024 * 1024

const CATEGORY_OPTIONS: Array<{ value: CoachDocument['category']; label: string }> = [
  { value: 'training_plan', label: 'Training Plan' },
  { value: 'nutrition_guide', label: 'Nutrition Guide' },
  { value: 'check_in', label: 'Check-In' },
  { value: 'protocol', label: 'Protocol' },
  { value: 'general', label: 'General' },
]

const CATEGORY_LABEL_MAP: Record<CoachDocument['category'], string> = {
  training_plan: 'Training Plan',
  nutrition_guide: 'Nutrition Guide',
  check_in: 'Check-In',
  protocol: 'Protocol',
  general: 'General',
}

function getExtensionForMime(mime: string, fileName: string): string {
  if (mime === 'application/pdf') return 'pdf'
  if (mime === 'image/png') return 'png'
  if (mime === 'image/webp') return 'webp'
  if (mime === 'image/jpeg') {
    return fileName.toLowerCase().endsWith('.jpeg') ? 'jpeg' : 'jpg'
  }
  return 'pdf'
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export const ClientCoachHubPanel: React.FC<ClientCoachHubPanelProps> = ({
  trainerId,
  client,
}) => {
  const isDeactivated = client.client_state === 'deactivated'
  const [activeTab, setActiveTab] = useState<'documents' | 'qa'>('documents')
  const [documents, setDocuments] = useState<CoachDocument[]>([])
  const [loadingDocs, setLoadingDocs] = useState(true)
  const [docTitle, setDocTitle] = useState('')
  const [docCategory, setDocCategory] = useState<CoachDocument['category']>('general')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadingDoc, setUploadingDoc] = useState(false)
  const [docError, setDocError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [previewDoc, setPreviewDoc] = useState<CoachDocument | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [loadingPreview, setLoadingPreview] = useState(false)

  const [docToDelete, setDocToDelete] = useState<CoachDocument | null>(null)
  const [deletingDoc, setDeletingDoc] = useState(false)

  const [messages, setMessages] = useState<CoachQaMessage[]>([])
  const [loadingQa, setLoadingQa] = useState(true)
  const [replyBody, setReplyBody] = useState('')
  const [sendingReply, setSendingReply] = useState(false)
  const [qaError, setQaError] = useState<string | null>(null)

  const unreadClientQuestions = messages.filter(
    (m) => m.sender_role === 'client' && !m.read_at
  ).length

  const loadHubData = useCallback(async () => {
    if (!trainerId || !client.id || isDeactivated) {
      setLoadingDocs(false)
      setLoadingQa(false)
      return
    }
    setLoadingDocs(true)
    setLoadingQa(true)
    try {
      const [docsRes, qaRes] = await Promise.all([
        supabase
          .from('coach_documents')
          .select('*')
          .eq('trainer_id', trainerId)
          .eq('client_id', client.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('coach_qa_messages')
          .select('*')
          .eq('trainer_id', trainerId)
          .eq('client_id', client.id)
          .order('created_at', { ascending: true })
          .limit(100),
      ])
      if (docsRes.data) setDocuments(docsRes.data)
      if (qaRes.data) setMessages(qaRes.data)
    } catch (err) {
      console.error('[ClientCoachHubPanel] Failed to load hub data:', err)
    } finally {
      setLoadingDocs(false)
      setLoadingQa(false)
    }
  }, [trainerId, client.id, isDeactivated])

  useEffect(() => {
    void loadHubData()
  }, [loadHubData])

  const markClientQuestionsRead = useCallback(async () => {
    if (isDeactivated || !client.id) return
    const hasUnread = messages.some((m) => m.sender_role === 'client' && !m.read_at)
    if (!hasUnread) return
    const nowIso = new Date().toISOString()
    setMessages((prev) =>
      prev.map((m) =>
        m.sender_role === 'client' && !m.read_at ? { ...m, read_at: nowIso } : m
      )
    )
    try {
      await supabase.rpc('mark_coach_qa_read', { p_client_id: client.id })
    } catch (err) {
      console.warn('[ClientCoachHubPanel] Failed to mark Q&A read:', err)
    }
  }, [client.id, isDeactivated, messages])

  useEffect(() => {
    if (activeTab === 'qa') {
      void markClientQuestionsRead()
    }
  }, [activeTab, markClientQuestionsRead])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDocError(null)
    const file = e.target.files?.[0]
    if (!file) {
      setSelectedFile(null)
      return
    }
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setDocError('Please choose a PDF, JPEG, PNG, or WebP file.')
      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }
    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      setDocError('File must be 10 MB or smaller.')
      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }
    setSelectedFile(file)
    if (!docTitle.trim()) {
      setDocTitle(file.name.replace(/\.[^/.]+$/, '').slice(0, 120))
    }
  }

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!trainerId || !client.id || isDeactivated) return
    if (!selectedFile) {
      setDocError('Select a PDF or image file to upload.')
      return
    }
    const trimmedTitle = docTitle.trim().slice(0, 120)
    if (!trimmedTitle) {
      setDocError('Enter a document title.')
      return
    }

    setDocError(null)
    setUploadingDoc(true)
    const docId = crypto.randomUUID()
    const ext = getExtensionForMime(selectedFile.type, selectedFile.name)
    const storagePath = `${trainerId}/${client.id}/${docId}.${ext}`

    try {
      const { error: uploadErr } = await supabase.storage
        .from('coach-documents')
        .upload(storagePath, selectedFile, {
          contentType: selectedFile.type,
          upsert: false,
        })
      if (uploadErr) throw uploadErr

      const { data: inserted, error: insertErr } = await supabase
        .from('coach_documents')
        .insert({
          id: docId,
          trainer_id: trainerId,
          client_id: client.id,
          title: trimmedTitle,
          category: docCategory,
          storage_path: storagePath,
          file_name: selectedFile.name.slice(0, 180),
          mime_type: selectedFile.type,
          file_size_bytes: selectedFile.size,
        })
        .select('*')
        .single()

      if (insertErr || !inserted) {
        await supabase.storage.from('coach-documents').remove([storagePath])
        throw insertErr ?? new Error('Failed to save document record.')
      }

      setDocuments((prev) => [inserted, ...prev])
      setDocTitle('')
      setDocCategory('general')
      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch (err: unknown) {
      const msg = (err as Error)?.message || 'Failed to upload document.'
      setDocError(msg)
    } finally {
      setUploadingDoc(false)
    }
  }

  const handlePreviewDocument = async (doc: CoachDocument) => {
    setPreviewDoc(doc)
    setPreviewUrl(null)
    setLoadingPreview(true)
    try {
      const { data, error } = await supabase.storage
        .from('coach-documents')
        .createSignedUrl(doc.storage_path, 60)
      if (error || !data?.signedUrl) throw error ?? new Error('Link unavailable')
      setPreviewUrl(data.signedUrl)
    } catch (err: unknown) {
      setDocError((err as Error)?.message || 'Could not generate preview link.')
      setPreviewDoc(null)
    } finally {
      setLoadingPreview(false)
    }
  }

  const handleConfirmDeleteDocument = async () => {
    if (!docToDelete) return
    setDeletingDoc(true)
    setDocError(null)
    try {
      await supabase.storage
        .from('coach-documents')
        .remove([docToDelete.storage_path])
      const { error: delErr } = await supabase
        .from('coach_documents')
        .delete()
        .eq('id', docToDelete.id)
        .eq('trainer_id', trainerId)
      if (delErr) throw delErr
      setDocuments((prev) => prev.filter((d) => d.id !== docToDelete.id))
      setDocToDelete(null)
    } catch (err: unknown) {
      setDocError((err as Error)?.message || 'Failed to delete document.')
    } finally {
      setDeletingDoc(false)
    }
  }

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!trainerId || !client.id || isDeactivated) return
    const trimmed = replyBody.trim().slice(0, 2000)
    if (!trimmed) return

    setQaError(null)
    setSendingReply(true)
    try {
      const { data, error } = await supabase
        .from('coach_qa_messages')
        .insert({
          client_id: client.id,
          trainer_id: trainerId,
          sender_id: trainerId,
          sender_role: 'trainer',
          body: trimmed,
        })
        .select('*')
        .single()
      if (error || !data) throw error ?? new Error('Failed to send reply.')
      setMessages((prev) => [...prev, data])
      setReplyBody('')
    } catch (err: unknown) {
      setQaError((err as Error)?.message || 'Could not send reply.')
    } finally {
      setSendingReply(false)
    }
  }

  if (isDeactivated) {
    return (
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white">Coach Hub</h2>
            <p className="text-xs text-zinc-400 mt-1">
              This client link is deactivated. Document sharing and Q&amp;A are read-only while unlinked.
            </p>
          </div>
          <span className="rounded-full border border-zinc-700 bg-zinc-800 px-3 py-1 text-xs font-semibold text-zinc-400">
            Archived
          </span>
        </div>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-white">Coach Hub</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Share plans, guides, and direct async Q&amp;A with {client.full_name || 'your client'}.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-zinc-950 p-1 border border-zinc-800">
          <button
            type="button"
            onClick={() => setActiveTab('documents')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'documents'
                ? 'bg-emerald-500 text-zinc-950'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Client Documents</span>
            {documents.length > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === 'documents' ? 'bg-zinc-950/20 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
              }`}>
                {documents.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('qa')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'qa'
                ? 'bg-emerald-500 text-zinc-950'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Client Q&amp;A</span>
            {unreadClientQuestions > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                {unreadClientQuestions}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'documents' ? (
        <div className="space-y-6">
          <form
            onSubmit={handleUploadDocument}
            className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Document Title
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g. Phase 2 Training Block"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Category
                </label>
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value as CoachDocument['category'])}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  File (PDF, JPG, PNG, WebP · max 10 MB)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-zinc-200 hover:file:bg-zinc-700"
                />
              </div>
            </div>

            {docError && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
                {docError}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={uploadingDoc || !selectedFile}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition disabled:opacity-50"
              >
                {uploadingDoc ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                <span>{uploadingDoc ? 'Uploading...' : 'Upload & Notify Client'}</span>
              </button>
            </div>
          </form>

          {loadingDocs ? (
            <div className="h-24 rounded-xl bg-zinc-950/50 animate-pulse" />
          ) : documents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 p-8 text-center text-xs text-zinc-500">
              No documents shared with this client yet.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-950/40">
              {documents.map((doc) => {
                const isPdf = doc.mime_type === 'application/pdf'
                return (
                  <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                        {isPdf ? (
                          <FileText className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-emerald-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{doc.title}</p>
                        <p className="text-[11px] text-zinc-400">
                          {CATEGORY_LABEL_MAP[doc.category]} · {formatBytes(doc.file_size_bytes)} ·{' '}
                          {new Date(doc.created_at).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handlePreviewDocument(doc)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocToDelete(doc)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                        title="Delete document"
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
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 max-h-96 overflow-y-auto space-y-3">
            {loadingQa ? (
              <div className="h-24 rounded-lg bg-zinc-900/50 animate-pulse" />
            ) : messages.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-6">
                No questions or replies yet. Start the thread below.
              </p>
            ) : (
              messages.map((msg) => {
                const isTrainer = msg.sender_role === 'trainer'
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isTrainer ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                        isTrainer
                          ? 'bg-emerald-500/15 border border-emerald-500/30 text-zinc-100'
                          : 'bg-zinc-900 border border-zinc-800 text-zinc-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        <span>{isTrainer ? 'You (Coach)' : client.full_name || 'Client'}</span>
                        <span>·</span>
                        <span>
                          {new Date(msg.created_at).toLocaleString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
          {qaError && (
            <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
              {qaError}
            </div>
          )}

          <form onSubmit={handleSendReply} className="space-y-2">
            <textarea
              rows={3}
              maxLength={2000}
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
              placeholder="Write a clear, helpful reply..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500 leading-relaxed"
            />
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-zinc-500">{replyBody.length}/2000</span>
              <button
                type="submit"
                disabled={sendingReply || !replyBody.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition disabled:opacity-50"
              >
                {sendingReply ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{sendingReply ? 'Sending...' : 'Send Reply'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl h-[85vh] rounded-2xl border border-zinc-800 bg-zinc-950 flex flex-col overflow-hidden">
            <div className="h-12 px-4 border-b border-zinc-800 flex items-center justify-between">
              <span className="text-xs font-semibold text-white truncate">{previewDoc.title}</span>
              <button
                type="button"
                onClick={() => {
                  setPreviewDoc(null)
                  setPreviewUrl(null)
                }}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 bg-zinc-950 flex items-center justify-center overflow-auto p-2">
              {loadingPreview || !previewUrl ? (
                <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
              ) : previewDoc.mime_type === 'application/pdf' ? (
                <iframe src={previewUrl} title={previewDoc.title} className="w-full h-full border-0 rounded-lg" />
              ) : (
                <img src={previewUrl} alt={previewDoc.title} className="max-w-full max-h-full object-contain rounded-lg" />
              )}
            </div>
          </div>
        </div>
      )}

      {docToDelete && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Delete Document</h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Remove &ldquo;{docToDelete.title}&rdquo; from this client&apos;s Coach Hub?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDocToDelete(null)}
                disabled={deletingDoc}
                className="px-4 py-2 rounded-lg border border-zinc-700 text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDeleteDocument()}
                disabled={deletingDoc}
                className="px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-xs font-bold text-white disabled:opacity-50"
              >
                {deletingDoc ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

