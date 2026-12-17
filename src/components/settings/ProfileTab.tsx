import React, { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { User, Upload, Save, Loader2, Plus, Trash2, Award, Link2, ExternalLink } from 'lucide-react'

export interface CertLink {
  title: string
  url: string
}

export interface ProfileFormData {
  fullName?: string
  bio?: string
  credentials?: string[]
  certLinks?: CertLink[]
  checkInDays?: number[]
  workingHours?: string
  protocolNotes?: string
}

interface ProfileTabProps {
  onToast: (msg: string) => void
  formData?: ProfileFormData
  onFormChange?: React.Dispatch<React.SetStateAction<ProfileFormData>>
}

function parseCredentials(data: unknown): string[] {
  if (!Array.isArray(data)) return []
  return data.filter((item): item is string => typeof item === 'string')
}

function parseCertLinks(data: unknown): CertLink[] {
  if (!Array.isArray(data)) return []
  return data
    .filter((item): item is { title?: unknown; url?: unknown } => typeof item === 'object' && item !== null)
    .map(item => ({
      title: typeof item.title === 'string' ? item.title : '',
      url: typeof item.url === 'string' ? item.url : '',
    }))
}

/**
 * Compresses an image client-side using HTML5 Canvas.
 * Targets maximum dimensions of 500x500 and file size under ~200KB.
 */
async function compressImageToCanvas(
  file: File,
  maxDimension = 500,
  maxBytes = 200 * 1024
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read image file.'))
    reader.onload = (event) => {
      const img = new Image()
      img.onerror = () => reject(new Error('Failed to decode image.'))
      img.onload = () => {
        let width = img.width
        let height = img.height

        if (width > height) {
          if (width > maxDimension) {
            height = Math.round((height * maxDimension) / width)
            width = maxDimension
          }
        } else {
          if (height > maxDimension) {
            width = Math.round((width * maxDimension) / height)
            height = maxDimension
          }
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          return reject(new Error('Canvas 2D context unavailable.'))
        }

        ctx.drawImage(img, 0, 0, width, height)

        let targetMime = file.type === 'image/webp' ? 'image/webp' : (file.type === 'image/png' ? 'image/png' : 'image/jpeg')

        const tryExport = (quality: number) => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                return reject(new Error('Canvas blob generation failed.'))
              }
              if (blob.size > maxBytes && targetMime === 'image/png') {
                targetMime = 'image/webp'
                tryExport(0.85)
                return
              }
              if (blob.size > maxBytes && quality > 0.4) {
                tryExport(quality - 0.15)
              } else {
                resolve(blob)
              }
            },
            targetMime,
            quality
          )
        }

        tryExport(0.85)
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  })
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ onToast, formData, onFormChange }) => {
  const { user, profile, refreshProfile } = useAuth()
  const [fullNameInput, setFullNameInput] = useState<string>(() => formData?.fullName ?? (profile?.full_name || ''))
  const [trainerBioInput, setTrainerBioInput] = useState<string>(() => formData?.bio ?? (profile?.trainer_bio || ''))
  const [credentials, setCredentials] = useState<string[]>(() => formData?.credentials ?? parseCredentials(profile?.credentials))
  const [certLinks, setCertLinks] = useState<CertLink[]>(() => formData?.certLinks ?? parseCertLinks(profile?.certification_links))
  const [checkInDays, setCheckInDays] = useState<number[]>(() =>
    formData?.checkInDays ?? (Array.isArray(profile?.coach_check_in_days) ? profile.coach_check_in_days : [])
  )
  const [workingHoursInput, setWorkingHoursInput] = useState<string>(() =>
    formData?.workingHours ?? (profile?.coach_working_hours || '')
  )
  const [protocolNotesInput, setProtocolNotesInput] = useState<string>(() =>
    formData?.protocolNotes ?? (profile?.protocol_notes || '')
  )
  const [savingProfile, setSavingProfile] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<boolean>(false)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(profile?.avatar_url || null)
  const [uploadingLogo, setUploadingLogo] = useState<boolean>(false)

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (profile) {
      if (formData?.fullName === undefined) setFullNameInput(profile.full_name || '')
      if (formData?.bio === undefined) setTrainerBioInput(profile.trainer_bio || '')
      if (formData?.credentials === undefined) setCredentials(parseCredentials(profile.credentials))
      if (formData?.certLinks === undefined) setCertLinks(parseCertLinks(profile.certification_links))
      if (formData?.checkInDays === undefined) {
        setCheckInDays(Array.isArray(profile.coach_check_in_days) ? profile.coach_check_in_days : [])
      }
      if (formData?.workingHours === undefined) {
        setWorkingHoursInput(profile.coach_working_hours || '')
      }
      if (formData?.protocolNotes === undefined) {
        setProtocolNotesInput(profile.protocol_notes || '')
      }
      setAvatarPreview(profile.avatar_url || null)
    }
  }, [profile, formData])

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user?.id) return

    const validMimes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validMimes.includes(file.type)) {
      onToast('Invalid file format. Please upload JPEG, PNG, or WebP.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setUploadingLogo(true)
    try {
      // 1. Client-side Canvas compression (< 200KB, max 500x500px)
      const compressedBlob = await compressImageToCanvas(file, 500, 200 * 1024)

      // 2. Upload optimized image to Supabase Storage
      const filePath = `${user.id}/brand-logo`
      const { error: uploadError } = await supabase.storage
        .from('brand-assets')
        .upload(filePath, compressedBlob, {
          upsert: true,
          contentType: compressedBlob.type,
          cacheControl: '3600',
        })

      if (uploadError) {
        throw uploadError
      }

      // 3. Retrieve public URL
      const { data: publicUrlData } = supabase.storage
        .from('brand-assets')
        .getPublicUrl(filePath)

      const publicUrl = `${publicUrlData.publicUrl}?t=${Date.now()}`

      // 4. Update trainer's avatar_url in public.profiles
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id)

      if (profileError) {
        throw profileError
      }

      // 5. Refresh UI state
      setAvatarPreview(publicUrl)
      await refreshProfile()
      onToast('Brand logo compressed and updated successfully!')
    } catch (err: unknown) {
      const error = err as { message?: string }
      console.error('[ProfileTab] Failed to upload brand logo:', error)
      onToast(error.message || 'Failed to upload brand logo. Please verify storage permissions.')
    } finally {
      setUploadingLogo(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleFullNameChange = (val: string) => {
    setFullNameInput(val)
    onFormChange?.((prev) => ({ ...prev, fullName: val }))
  }

  const handleBioChange = (val: string) => {
    setTrainerBioInput(val)
    onFormChange?.((prev) => ({ ...prev, bio: val }))
  }

  const handleAddCredential = () => {
    const next = [...credentials, '']
    setCredentials(next)
    onFormChange?.((prev) => ({ ...prev, credentials: next }))
  }

  const handleUpdateCredential = (index: number, value: string) => {
    const updated = [...credentials]
    updated[index] = value
    setCredentials(updated)
    onFormChange?.((prev) => ({ ...prev, credentials: updated }))
  }

  const handleRemoveCredential = (index: number) => {
    const updated = credentials.filter((_, i) => i !== index)
    setCredentials(updated)
    onFormChange?.((prev) => ({ ...prev, credentials: updated }))
  }

  const handleAddCertLink = () => {
    const next = [...certLinks, { title: '', url: '' }]
    setCertLinks(next)
    onFormChange?.((prev) => ({ ...prev, certLinks: next }))
  }

  const handleUpdateCertLink = (index: number, field: 'title' | 'url', value: string) => {
    const updated = [...certLinks]
    updated[index] = { ...updated[index], [field]: value }
    setCertLinks(updated)
    onFormChange?.((prev) => ({ ...prev, certLinks: updated }))
  }

  const handleRemoveCertLink = (index: number) => {
    const updated = certLinks.filter((_, i) => i !== index)
    setCertLinks(updated)
    onFormChange?.((prev) => ({ ...prev, certLinks: updated }))
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.id) return

    // Ensure reset of both outcomes immediately
    setError(null)
    setSuccess(false)
    setSavingProfile(true)

    const cleanedCredentials = credentials.map((c) => c.trim()).filter(Boolean)
    const cleanedCertLinks = certLinks
      .map((l) => ({ title: l.title.trim(), url: l.url.trim() }))
      .filter((l) => l.title.length > 0 && l.url.length > 0)

    const cleanedCheckInDays = Array.from(
      new Set(checkInDays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))
    )
    const trimmedWorkingHours = workingHoursInput.trim().slice(0, 160)
    const trimmedProtocolNotes = protocolNotesInput.trim()

    try {
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          full_name: fullNameInput.trim(),
          trainer_bio: trainerBioInput.trim(),
          credentials: cleanedCredentials,
          certification_links: cleanedCertLinks,
          coach_check_in_days: cleanedCheckInDays,
          coach_working_hours: trimmedWorkingHours || null,
          protocol_notes: trimmedProtocolNotes || null,
        })
        .eq('id', user.id)

      if (updateError) throw updateError

      setCredentials(cleanedCredentials)
      setCertLinks(cleanedCertLinks)
      setCheckInDays(cleanedCheckInDays)
      setWorkingHoursInput(trimmedWorkingHours)
      setProtocolNotesInput(trimmedProtocolNotes)
      onFormChange?.((prev) => ({
        ...prev,
        fullName: fullNameInput.trim(),
        bio: trainerBioInput.trim(),
        credentials: cleanedCredentials,
        certLinks: cleanedCertLinks,
        checkInDays: cleanedCheckInDays,
        workingHours: trimmedWorkingHours,
        protocolNotes: trimmedProtocolNotes,
      }))
      await refreshProfile()
      setSuccess(true)
      onToast('Profile, bio & coaching schedule updated successfully!')
    } catch (err: unknown) {
      console.error('[ProfileTab] Failed to save profile:', err)
      const errorMsg = (err as Error)?.message || 'Failed to save profile. Please try again.'
      setError(errorMsg)
      onToast('Failed to save profile. Please try again.')
    } finally {
      setSavingProfile(false)
    }
  }

  return (
    <div className="p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-6">
      <div>
        <h2 className="text-base font-bold text-zinc-900 dark:text-white">Coach Profile & Branding</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          Your credentials and identity as displayed on client mobile apps and web reports.
        </p>
      </div>

      {/* Avatar / Logo Upload */}
      <div className="pb-6 border-b border-zinc-200 dark:border-zinc-800/80">
        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
          Avatar / Brand Logo
        </label>
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 rounded-full border-2 border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center overflow-hidden shrink-0">
            {uploadingLogo ? (
              <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
            ) : avatarPreview ? (
              <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-6 h-6 text-zinc-400" />
            )}
          </div>
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleLogoUpload}
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingLogo}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition disabled:opacity-50"
            >
              {uploadingLogo ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
              )}
              <span>{uploadingLogo ? 'Compressing & Uploading...' : 'Upload Brand Logo'}</span>
            </button>
            <p className="text-[11px] text-zinc-500 mt-1.5">
              Strictly JPEG, PNG, or WebP. Auto-compressed to 500x500px under 200KB.
            </p>
          </div>
        </div>
      </div>

      {/* Full Name & Bio Form */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        {error && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
            Profile changes saved successfully.
          </div>
        )}

        <div>
          <label htmlFor="settings_full_name" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Full Display Name
          </label>
          <input
            id="settings_full_name"
            type="text"
            required
            value={fullNameInput}
            onChange={(e) => handleFullNameChange(e.target.value)}
            placeholder="e.g. Alex Morgan, CSCS"
            className="w-full max-w-lg px-3.5 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white text-xs focus:outline-none focus:border-emerald-500 transition"
          />
        </div>

        <div>
          <label htmlFor="settings_trainer_bio" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Trainer Bio & Coaching Philosophy
          </label>
          <textarea
            id="settings_trainer_bio"
            rows={4}
            value={trainerBioInput}
            onChange={(e) => handleBioChange(e.target.value)}
            placeholder="Detail your coaching credentials, athletic background, and nutrition philosophy..."
            className="w-full max-w-2xl px-3.5 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white text-xs focus:outline-none focus:border-emerald-500 transition leading-relaxed"
          />
          <p className="text-[11px] text-zinc-500 mt-1">
            Keep it clear and inspiring. Displayed directly to your clients in their mobile app and coach overview.
          </p>
        </div>
        {/* Credentials Dynamic List */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-500" />
                <span>Professional Credentials & Qualifications</span>
              </label>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Add degrees, certifications, or licenses (e.g. "BSc Sports Science", "Level 3 PT", "CSCS").
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddCredential}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-500" />
              <span>Add Credential</span>
            </button>
          </div>

          {credentials.length === 0 ? (
            <div className="p-4 rounded-lg bg-zinc-50/50 dark:bg-zinc-950/50 border border-dashed border-zinc-300 dark:border-zinc-800 text-center">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No credentials listed yet. Click <span className="font-semibold text-emerald-600 dark:text-emerald-400">"Add Credential"</span> to add your certifications.
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-w-2xl">
              {credentials.map((cred, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={cred}
                    onChange={(e) => handleUpdateCredential(idx, e.target.value)}
                    placeholder="e.g. Level 3 Personal Trainer or BSc Sports Science"
                    className="flex-1 px-3.5 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white text-xs focus:outline-none focus:border-emerald-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveCredential(idx)}
                    title="Remove credential"
                    className="p-2 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Certification Links Dynamic Key-Value Input */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-emerald-500" />
                <span>Certification & Registry Links</span>
              </label>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Provide public URLs for your credentials (e.g. CIMSPA directory, accrediting bodies, university registries).
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddCertLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-500" />
              <span>Add Certification Link</span>
            </button>
          </div>

          {certLinks.length === 0 ? (
            <div className="p-4 rounded-lg bg-zinc-50/50 dark:bg-zinc-950/50 border border-dashed border-zinc-300 dark:border-zinc-800 text-center">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No external links configured. Click <span className="font-semibold text-emerald-600 dark:text-emerald-400">"Add Certification Link"</span> to link your certifications.
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-w-2xl">
              {certLinks.map((link, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-850"
                >
                  <div className="w-full sm:w-1/3 min-w-0">
                    <input
                      type="text"
                      value={link.title}
                      onChange={(e) => handleUpdateCertLink(idx, 'title', e.target.value)}
                      placeholder="Title (e.g. NASM CPT)"
                      className="w-full px-3 py-1.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white text-xs focus:outline-none focus:border-emerald-500 transition"
                    />
                  </div>
                  <div className="w-full sm:w-2/3 min-w-0 flex items-center gap-2">
                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) => handleUpdateCertLink(idx, 'url', e.target.value)}
                      placeholder="https://..."
                      className="flex-1 px-3 py-1.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white text-xs focus:outline-none focus:border-emerald-500 transition"
                    />
                    {link.url && (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded text-zinc-400 hover:text-emerald-500 transition shrink-0"
                        title="Open external link"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveCertLink(idx)}
                      title="Remove link"
                      className="p-1.5 rounded text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>


        {/* Coaching Schedule & Protocol Notes */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Check-In Days
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { day: 1, label: 'Mon' },
                { day: 2, label: 'Tue' },
                { day: 3, label: 'Wed' },
                { day: 4, label: 'Thu' },
                { day: 5, label: 'Fri' },
                { day: 6, label: 'Sat' },
                { day: 0, label: 'Sun' },
              ].map(({ day, label }) => {
                const selected = checkInDays.includes(day)
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      const next = selected
                        ? checkInDays.filter((d) => d !== day)
                        : [...checkInDays, day]
                      setCheckInDays(next)
                      onFormChange?.((prev) => ({ ...prev, checkInDays: next }))
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      selected
                        ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                        : 'bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 border-zinc-300 dark:border-zinc-800 hover:border-emerald-500/50'
                    }`}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
            <p className="text-[11px] text-zinc-500 mt-1.5">
              Shown in your clients&apos; Coach Hub so they know when to submit updates.
            </p>
          </div>

          <div>
            <label htmlFor="settings_working_hours" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Working Hours
            </label>
            <input
              id="settings_working_hours"
              type="text"
              maxLength={160}
              value={workingHoursInput}
              onChange={(e) => {
                const val = e.target.value
                setWorkingHoursInput(val)
                onFormChange?.((prev) => ({ ...prev, workingHours: val }))
              }}
              placeholder="e.g. Mon–Fri, 08:00–18:00 UK"
              className="w-full max-w-lg px-3.5 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white text-xs focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          <div>
            <label htmlFor="settings_protocol_notes" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Default Protocol Notes
            </label>
            <textarea
              id="settings_protocol_notes"
              rows={3}
              value={protocolNotesInput}
              onChange={(e) => {
                const val = e.target.value
                setProtocolNotesInput(val)
                onFormChange?.((prev) => ({ ...prev, protocolNotes: val }))
              }}
              placeholder="Standard hydration, sleep, or check-in guidance visible to all linked clients..."
              className="w-full max-w-2xl px-3.5 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white text-xs focus:outline-none focus:border-emerald-500 transition leading-relaxed"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
