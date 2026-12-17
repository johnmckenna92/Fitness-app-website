import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Camera,
  Check,
  Download,
  Lock,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tables } from '../../types/database'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || ''
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

type Profile = Tables<'profiles'>
type ProgressPhoto = Tables<'progress_photos'>
type ProgressPhotoRequest = Tables<'progress_photo_requests'>
type PhotoAngle = ProgressPhoto['angle']

interface ProgressPhotosPanelProps {
  trainerId: string
  client: Profile
}

const ANGLES: Array<{ key: PhotoAngle; label: string }> = [
  { key: 'front', label: 'Front' },
  { key: 'side', label: 'Side' },
  { key: 'back', label: 'Back' },
]

function formatUkDate(dateStr: string): string {
  const dt = new Date(`${dateStr}T12:00:00Z`)
  if (Number.isNaN(dt.getTime())) return dateStr
  return dt.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export const ProgressPhotosPanel: React.FC<ProgressPhotosPanelProps> = ({
  trainerId,
  client,
}) => {
  const isDeactivated = client.client_state === 'deactivated'
  const hasConsent = Boolean(client.trainer_data_sharing_consented_at)

  const [photos, setPhotos] = useState<ProgressPhoto[]>([])
  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({})
  const [requests, setRequests] = useState<ProgressPhotoRequest[]>([])
  const [loading, setLoading] = useState(false)
  const blobUrlsRef = useRef<Record<string, string>>({})
  const abortControllerRef = useRef<AbortController | null>(null)

  const [angle, setAngle] = useState<PhotoAngle>('front')
  const [leftId, setLeftId] = useState<string>('')
  const [rightId, setRightId] = useState<string>('')

  const [showRequestModal, setShowRequestModal] = useState(false)
  const [dueDate, setDueDate] = useState('')
  const [note, setNote] = useState('')
  const [submittingRequest, setSubmittingRequest] = useState(false)
  const [requestError, setRequestError] = useState<string | null>(null)
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null)

  const revokeAllBlobUrls = useCallback(() => {
    for (const url of Object.values(blobUrlsRef.current)) {
      URL.revokeObjectURL(url)
    }
    blobUrlsRef.current = {}
    setBlobUrls({})
  }, [])

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
      for (const url of Object.values(blobUrlsRef.current)) {
        URL.revokeObjectURL(url)
      }
      blobUrlsRef.current = {}
    }
  }, [])

  const loadPhotosAndRequests = useCallback(async () => {
    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    if (!trainerId || !client.id || isDeactivated || !hasConsent) {
      revokeAllBlobUrls()
      setPhotos([])
      setRequests([])
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const [photosRes, reqsRes, sessionRes] = await Promise.all([
        supabase
          .from('progress_photos')
          .select('*')
          .eq('user_id', client.id)
          .eq('shared_with_trainer', true)
          .order('check_in_date', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('progress_photo_requests')
          .select('*')
          .eq('trainer_id', trainerId)
          .eq('client_id', client.id)
          .order('created_at', { ascending: false })
          .limit(5),
        supabase.auth.getSession(),
      ])

      if (controller.signal.aborted) return

      const photoRows = photosRes.data || []
      setPhotos(photoRows)
      setRequests(reqsRes.data || [])

      const accessToken = sessionRes.data.session?.access_token
      revokeAllBlobUrls()

      if (photoRows.length > 0 && accessToken && SUPABASE_URL) {
        const nextMap: Record<string, string> = {}
        await Promise.all(
          photoRows.map(async (photo) => {
            try {
              const res = await fetch(
                `${SUPABASE_URL}/functions/v1/get-client-progress-photo`,
                {
                  method: 'POST',
                  signal: controller.signal,
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                    apikey: SUPABASE_ANON_KEY,
                  },
                  body: JSON.stringify({ photo_id: photo.id }),
                }
              )
              if (!res.ok || controller.signal.aborted) return
              const blob = await res.blob()
              if (controller.signal.aborted) return
              nextMap[photo.id] = URL.createObjectURL(blob)
            } catch {
              // Aborted or unavailable; image will render fallback state
            }
          })
        )

        if (controller.signal.aborted) {
          for (const url of Object.values(nextMap)) {
            URL.revokeObjectURL(url)
          }
          return
        }

        blobUrlsRef.current = nextMap
        setBlobUrls(nextMap)
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        console.error('[ProgressPhotosPanel] Failed loading photos:', err)
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false)
      }
    }
  }, [trainerId, client.id, isDeactivated, hasConsent, revokeAllBlobUrls])

  useEffect(() => {
    void loadPhotosAndRequests()
  }, [loadPhotosAndRequests])

  const anglePhotos = useMemo(
    () => photos.filter((p) => p.angle === angle),
    [photos, angle]
  )

  useEffect(() => {
    if (anglePhotos.length === 0) {
      setLeftId('')
      setRightId('')
      return
    }
    if (anglePhotos.length === 1) {
      setLeftId(anglePhotos[0].id)
      setRightId('')
      return
    }
    setLeftId((prev) =>
      anglePhotos.some((p) => p.id === prev) ? prev : anglePhotos[0].id
    )
    setRightId((prev) =>
      anglePhotos.some((p) => p.id === prev)
        ? prev
        : anglePhotos[anglePhotos.length - 1].id
    )
  }, [anglePhotos])

  const leftPhoto = anglePhotos.find((p) => p.id === leftId) || anglePhotos[0] || null
  const rightPhoto =
    anglePhotos.length >= 2
      ? anglePhotos.find((p) => p.id === rightId) || anglePhotos[anglePhotos.length - 1]
      : null

  const weightDeltaKg = useMemo(() => {
    if (!leftPhoto || !rightPhoto) return null
    if (leftPhoto.weight_kg === null || rightPhoto.weight_kg === null) return null
    return Number((Number(rightPhoto.weight_kg) - Number(leftPhoto.weight_kg)).toFixed(1))
  }, [leftPhoto, rightPhoto])

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!trainerId || !client.id || isDeactivated || !hasConsent) return
    setRequestError(null)
    setSubmittingRequest(true)
    try {
      const { data, error } = await supabase
        .from('progress_photo_requests')
        .insert({
          trainer_id: trainerId,
          client_id: client.id,
          due_date: dueDate.trim() || null,
          note: note.trim().slice(0, 280) || null,
        })
        .select('*')
        .single()

      if (error || !data) throw error ?? new Error('Could not send request.')
      setRequests((prev) => [data, ...prev].slice(0, 5))
      setShowRequestModal(false)
      setDueDate('')
      setNote('')
      setRequestSuccess('Progress photo check-in request sent.')
      setTimeout(() => setRequestSuccess(null), 3500)
    } catch (err: unknown) {
      setRequestError((err as Error)?.message || 'Failed to send request.')
    } finally {
      setSubmittingRequest(false)
    }
  }

  if (isDeactivated) {
    return (
      <section className="rounded-xl border border-hairline bg-surface p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-ink">Progress Photos</h2>
            <p className="text-xs text-ink-secondary mt-1">
              This client link is deactivated. Progress photo access is disabled while unlinked.
            </p>
          </div>
          <span className="rounded-full border border-hairline bg-surface-subtle px-3 py-1 text-xs font-semibold text-ink-secondary">
            Archived
          </span>
        </div>
      </section>
    )
  }

  return (
    <section className="rounded-xl border border-hairline bg-surface p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent-text border border-accent-border">
            <Camera className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-ink">Progress Photos</h2>
            <p className="text-xs text-ink-secondary">
              Compare check-in photos side by side and request updates from {client.full_name || 'your client'}.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {requestSuccess && (
            <span className="inline-flex items-center gap-1.5 text-xs text-accent-text">
              <Check className="h-3.5 w-3.5" />
              {requestSuccess}
            </span>
          )}
          {hasConsent && (
            <button
              type="button"
              onClick={() => {
                setRequestError(null)
                setShowRequestModal(true)
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Request Progress Photos</span>
            </button>
          )}
        </div>
      </div>

      {!hasConsent ? (
        <div className="rounded-xl border border-dashed border-hairline bg-surface-subtle p-8 text-center">
          <Lock className="mx-auto h-7 w-7 text-ink-muted mb-2.5" />
          <p className="text-sm font-semibold text-ink">Awaiting client data-sharing consent</p>
          <p className="mt-1 text-xs text-ink-secondary max-w-md mx-auto">
            Progress photos remain private until {client.full_name || 'the athlete'} grants explicit data-sharing consent in the mobile app.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {requests.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Recent Requests:
              </span>
              {requests.map((req) => (
                <span
                  key={req.id}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    req.status === 'completed'
                      ? 'border-accent-border bg-accent-soft text-accent-text'
                      : req.status === 'pending'
                      ? 'border-amber-500/30 bg-amber-500/10 text-amber-500'
                      : 'border-hairline bg-surface-subtle text-ink-secondary'
                  }`}
                >
                  <span className="capitalize">{req.status}</span>
                  {req.due_date ? <span className="tabular-nums">· Due {formatUkDate(req.due_date)}</span> : null}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-surface-subtle p-1 border border-hairline">
              {ANGLES.map((a) => (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => setAngle(a.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    angle === a.key
                      ? 'bg-accent text-on-accent'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>

            {weightDeltaKg !== null && (
              <div className="rounded-xl border border-hairline bg-surface-subtle px-3 py-1.5 text-xs">
                <span className="text-ink-secondary mr-2">Weight Change:</span>
                <span
                  className={`font-mono font-bold tabular-nums ${
                    weightDeltaKg < 0
                      ? 'text-accent-text'
                      : weightDeltaKg > 0
                      ? 'text-amber-500'
                      : 'text-ink'
                  }`}
                >
                  {weightDeltaKg > 0 ? `+${weightDeltaKg.toFixed(1)}` : weightDeltaKg.toFixed(1)} kg
                </span>
              </div>
            )}
          </div>

          {loading ? (
            <div className="h-72 rounded-xl border border-hairline bg-surface-subtle animate-pulse" />
          ) : photos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-hairline bg-surface-subtle p-8 text-center">
              <Camera className="mx-auto h-7 w-7 text-ink-muted mb-2" />
              <p className="text-sm font-medium text-ink">
                No shared progress photos yet.
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                Clients choose which check-in photos to share from the app.
              </p>
            </div>
          ) : anglePhotos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-hairline bg-surface-subtle p-8 text-center">
              <Camera className="mx-auto h-7 w-7 text-ink-muted mb-2" />
              <p className="text-sm font-medium text-ink">No shared {angle} photos yet</p>
              <p className="mt-1 text-xs text-ink-secondary">
                Clients choose which check-in photos to share from the app.
              </p>
            </div>
          ) : (
            <div className={`grid gap-4 ${anglePhotos.length >= 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-md'}`}>
              {[
                { label: 'Comparison A', photo: leftPhoto, value: leftId, onChange: setLeftId },
                ...(anglePhotos.length >= 2
                  ? [{ label: 'Comparison B', photo: rightPhoto, value: rightId, onChange: setRightId }]
                  : []),
              ].map((slot) => {
                const p = slot.photo
                if (!p) return null
                const url = blobUrls[p.id]
                const handleExportBlob = () => {
                  if (!url || !p.testimonial_consent) return
                  const link = document.createElement('a')
                  link.href = url
                  link.download = `progress-${p.angle}-${p.check_in_date}.jpg`
                  document.body.appendChild(link)
                  link.click()
                  document.body.removeChild(link)
                }
                return (
                  <div key={slot.label} className="rounded-xl border border-hairline bg-surface-subtle p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={slot.value}
                        onChange={(e) => slot.onChange(e.target.value)}
                        aria-label={slot.label}
                        className="rounded-lg border border-input-border bg-input px-2.5 py-1.5 text-xs font-semibold tabular-nums text-ink focus:border-accent focus:outline-none"
                      >
                        {anglePhotos.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {formatUkDate(opt.check_in_date)}
                            {opt.weight_kg !== null ? ` (${Number(opt.weight_kg).toFixed(1)} kg)` : ''}
                          </option>
                        ))}
                      </select>

                      {p.testimonial_consent ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-[10px] font-semibold text-accent-text">
                          <ShieldCheck className="h-3 w-3" />
                          Testimonial consent granted
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface px-2.5 py-0.5 text-[10px] font-semibold text-ink-secondary">
                          <Lock className="h-3 w-3" />
                          View-only: client has not enabled testimonial export
                        </span>
                      )}
                    </div>

                    <div
                      onContextMenu={(e) => e.preventDefault()}
                      className="aspect-[3/4] w-full overflow-hidden rounded-xl border border-hairline bg-surface select-none"
                    >
                      {url ? (
                        <img
                          src={url}
                          alt={`${p.angle} check-in on ${p.check_in_date}`}
                          draggable={false}
                          onContextMenu={(e) => e.preventDefault()}
                          className="h-full w-full object-cover select-none"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-ink-muted">
                          Image unavailable
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs text-ink-secondary">
                      <span className="tabular-nums">{formatUkDate(p.check_in_date)}</span>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-semibold text-ink tabular-nums">
                          {p.weight_kg !== null ? `${Number(p.weight_kg).toFixed(1)} kg` : 'No weight'}
                        </span>
                        {p.testimonial_consent && url ? (
                          <button
                            type="button"
                            onClick={handleExportBlob}
                            className="inline-flex items-center gap-1 rounded-lg border border-accent-border bg-accent-soft px-2.5 py-1 text-[11px] font-semibold text-accent-text hover:bg-accent hover:text-on-accent transition-colors"
                          >
                            <Download className="h-3 w-3" />
                            <span>Download / Export</span>
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-hairline bg-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-ink">Request Progress Photos</h3>
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="rounded-lg p-1 text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                  Optional Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-lg border border-input-border bg-input px-3 py-2 text-xs tabular-nums text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                  Coach Note (optional, max 280 chars)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={280}
                  rows={3}
                  placeholder="e.g. Morning fasted check-in before Sunday review."
                  className="w-full rounded-lg border border-input-border bg-input px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                />
                <div className="mt-1 text-right text-[11px] text-ink-muted tabular-nums">
                  {note.length}/280
                </div>
              </div>

              {requestError && (
                <p className="text-xs text-rose-500">{requestError}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="rounded-lg border border-hairline bg-surface-subtle px-4 py-2 text-xs font-semibold text-ink-secondary hover:text-ink transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRequest}
                  className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-50 transition-colors"
                >
                  {submittingRequest ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
