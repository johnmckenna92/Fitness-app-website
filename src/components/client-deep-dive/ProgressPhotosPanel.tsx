import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Camera,
  Check,
  Lock,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tables } from '../../types/database'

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
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({})
  const [requests, setRequests] = useState<ProgressPhotoRequest[]>([])
  const [loading, setLoading] = useState(false)

  const [angle, setAngle] = useState<PhotoAngle>('front')
  const [leftId, setLeftId] = useState<string>('')
  const [rightId, setRightId] = useState<string>('')

  const [showRequestModal, setShowRequestModal] = useState(false)
  const [dueDate, setDueDate] = useState('')
  const [note, setNote] = useState('')
  const [submittingRequest, setSubmittingRequest] = useState(false)
  const [requestError, setRequestError] = useState<string | null>(null)
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null)

  const loadPhotosAndRequests = useCallback(async () => {
    if (!trainerId || !client.id || isDeactivated || !hasConsent) {
      setPhotos([])
      setSignedUrls({})
      setRequests([])
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const [photosRes, reqsRes] = await Promise.all([
        supabase
          .from('progress_photos')
          .select('*')
          .eq('user_id', client.id)
          .order('check_in_date', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('progress_photo_requests')
          .select('*')
          .eq('trainer_id', trainerId)
          .eq('client_id', client.id)
          .order('created_at', { ascending: false })
          .limit(5),
      ])

      const photoRows = photosRes.data || []
      setPhotos(photoRows)
      setRequests(reqsRes.data || [])

      if (photoRows.length > 0) {
        const paths = Array.from(new Set(photoRows.map((p) => p.storage_path)))
        const { data: signedData } = await supabase.storage
          .from('progress-photos')
          .createSignedUrls(paths, 60)

        const map: Record<string, string> = {}
        if (Array.isArray(signedData)) {
          for (const item of signedData) {
            if (item.path && item.signedUrl) {
              map[item.path] = item.signedUrl
            }
          }
        }
        setSignedUrls(map)
      } else {
        setSignedUrls({})
      }
    } catch (err) {
      console.error('[ProgressPhotosPanel] Failed loading photos:', err)
    } finally {
      setLoading(false)
    }
  }, [trainerId, client.id, isDeactivated, hasConsent])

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
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white">Progress Photos</h2>
            <p className="text-xs text-zinc-400 mt-1">
              This client link is deactivated. Progress photo access is disabled while unlinked.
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
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Camera className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Progress Photos</h2>
            <p className="text-xs text-zinc-400">
              Compare check-in photos side by side and request updates from {client.full_name || 'your client'}.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {requestSuccess && (
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Request Progress Photos</span>
            </button>
          )}
        </div>
      </div>

      {!hasConsent ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 p-8 text-center">
          <Lock className="mx-auto h-7 w-7 text-zinc-500 mb-2.5" />
          <p className="text-sm font-semibold text-zinc-200">Awaiting client data-sharing consent</p>
          <p className="mt-1 text-xs text-zinc-400 max-w-md mx-auto">
            Progress photos remain private until {client.full_name || 'the athlete'} grants explicit data-sharing consent in the mobile app.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {requests.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Recent Requests:
              </span>
              {requests.map((req) => (
                <span
                  key={req.id}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    req.status === 'completed'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : req.status === 'pending'
                      ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                      : 'border-zinc-700 bg-zinc-800 text-zinc-400'
                  }`}
                >
                  <span className="capitalize">{req.status}</span>
                  {req.due_date ? <span>· Due {formatUkDate(req.due_date)}</span> : null}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-zinc-950 p-1 border border-zinc-800">
              {ANGLES.map((a) => (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => setAngle(a.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    angle === a.key
                      ? 'bg-emerald-500 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>

            {weightDeltaKg !== null && (
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs">
                <span className="text-zinc-400 mr-2">Weight Change:</span>
                <span
                  className={`font-mono font-bold tabular-nums ${
                    weightDeltaKg < 0
                      ? 'text-emerald-400'
                      : weightDeltaKg > 0
                      ? 'text-amber-400'
                      : 'text-zinc-200'
                  }`}
                >
                  {weightDeltaKg > 0 ? `+${weightDeltaKg.toFixed(1)}` : weightDeltaKg.toFixed(1)} kg
                </span>
              </div>
            )}
          </div>

          {loading ? (
            <div className="h-72 rounded-xl border border-zinc-800 bg-zinc-950/60 animate-pulse" />
          ) : anglePhotos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 p-8 text-center">
              <Camera className="mx-auto h-7 w-7 text-zinc-600 mb-2" />
              <p className="text-sm font-medium text-zinc-300">No {angle} photos uploaded yet</p>
              <p className="mt-1 text-xs text-zinc-500">
                Use &ldquo;Request Progress Photos&rdquo; above to prompt {client.full_name || 'your client'} for a check-in.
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
                const url = signedUrls[p.storage_path]
                return (
                  <div key={slot.label} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={slot.value}
                        onChange={(e) => slot.onChange(e.target.value)}
                        aria-label={slot.label}
                        className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 focus:border-emerald-500 focus:outline-none"
                      >
                        {anglePhotos.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {formatUkDate(opt.check_in_date)}
                            {opt.weight_kg !== null ? ` (${Number(opt.weight_kg).toFixed(1)} kg)` : ''}
                          </option>
                        ))}
                      </select>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                          p.social_sharing_consent
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                            : 'border-zinc-700 bg-zinc-900 text-zinc-400'
                        }`}
                      >
                        {p.social_sharing_consent ? (
                          <ShieldCheck className="h-3 w-3" />
                        ) : (
                          <Lock className="h-3 w-3" />
                        )}
                        {p.social_sharing_consent ? 'Shareable' : 'Private Only'}
                      </span>
                    </div>

                    <div className="aspect-[3/4] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
                      {url ? (
                        <img
                          src={url}
                          alt={`${p.angle} check-in on ${p.check_in_date}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                          Image unavailable
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span className="tabular-nums">{formatUkDate(p.check_in_date)}</span>
                      <span className="font-mono font-semibold text-zinc-200 tabular-nums">
                        {p.weight_kg !== null ? `${Number(p.weight_kg).toFixed(1)} kg` : 'No weight'}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Request Progress Photos</h3>
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Optional Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Coach Note (optional, max 280 chars)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={280}
                  rows={3}
                  placeholder="e.g. Morning fasted check-in before Sunday review."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
                <div className="mt-1 text-right text-[11px] text-zinc-500 tabular-nums">
                  {note.length}/280
                </div>
              </div>

              {requestError && (
                <p className="text-xs text-rose-400">{requestError}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRequest}
                  className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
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
