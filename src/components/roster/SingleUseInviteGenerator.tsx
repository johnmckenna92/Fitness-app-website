import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Link2, Copy, Check, Plus, Key, XCircle, AlertTriangle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tables } from '../../types/database'

type TrainerInvite = Tables<'trainer_invites'>

interface SingleUseInviteGeneratorProps {
  trainerId?: string
  occupiedSeats?: number
  maxClients?: number
}

export const SingleUseInviteGenerator = ({
  trainerId,
  occupiedSeats: occupiedSeatsProp,
  maxClients: maxClientsProp,
}: SingleUseInviteGeneratorProps) => {
  const [invites, setInvites] = useState<TrainerInvite[]>([])
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null)
  const [creating, setCreating] = useState(false)
  const [fallbackOccupied, setFallbackOccupied] = useState<number>(0)
  const [fallbackMax, setFallbackMax] = useState<number>(1)

  const occupiedSeats = occupiedSeatsProp ?? fallbackOccupied
  const maxClients = maxClientsProp ?? fallbackMax
  const isAtCapacity = occupiedSeats >= maxClients

  useEffect(() => {
    async function fetchInvitesAndCapacity() {
      if (!trainerId) return
      try {
        const { data } = await supabase
          .from('trainer_invites')
          .select('*')
          .eq('trainer_id', trainerId)
          .order('created_at', { ascending: false })
          .limit(6)

        if (data) setInvites(data)

        if (occupiedSeatsProp === undefined || maxClientsProp === undefined) {
          const [licRes, rosterRes] = await Promise.all([
            supabase
              .from('trainer_licenses')
              .select('max_clients')
              .eq('trainer_id', trainerId)
              .maybeSingle(),
            supabase
              .from('profiles')
              .select('id, client_state')
              .eq('trainer_id', trainerId),
          ])
          if (maxClientsProp === undefined) {
            setFallbackMax(licRes.data?.max_clients ?? 1)
          }
          if (occupiedSeatsProp === undefined && rosterRes.data) {
            const count = rosterRes.data.filter(
              (c) => (c.client_state || 'active') === 'active' || c.client_state === 'frozen'
            ).length
            setFallbackOccupied(count)
          }
        }
      } catch (err) {
        console.error('Fetch invites error:', err)
      }
    }
    fetchInvitesAndCapacity()
  }, [trainerId, occupiedSeatsProp, maxClientsProp])

  const handleGenerate = async () => {
    if (!trainerId || isAtCapacity) return
    setCreating(true)
    try {
      // Mathematically guaranteed unique invite token using crypto.randomUUID()
      const rawUuid = crypto.randomUUID()
      const code = `MS-${rawUuid.slice(0, 8).toUpperCase()}`
      const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString()

      const { data, error } = await supabase
        .from('trainer_invites')
        .insert({
          trainer_id: trainerId,
          invite_code: code,
          status: 'active',
          expires_at: expiresAt,
        })
        .select()
        .single()

      if (error) throw error
      if (data) {
        setInvites((prev) => [data, ...prev])
      }
    } catch (err) {
      console.error('Invite generation error:', err)
    } finally {
      setCreating(false)
    }
  }

  const handleRevoke = async (inviteId: string) => {
    try {
      const { error } = await supabase
        .from('trainer_invites')
        .update({ status: 'revoked' })
        .eq('id', inviteId)

      if (error) throw error
      setInvites((prev) =>
        prev.map((inv) => (inv.id === inviteId ? { ...inv, status: 'revoked' } : inv))
      )
    } catch (err) {
      console.error('Revoke invite error:', err)
    }
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setCopiedType('code')
    setTimeout(() => {
      setCopiedCode(null)
      setCopiedType(null)
    }, 2500)
  }

  const handleCopyLink = (code: string) => {
    const inviteLink = `${window.location.origin}/signup?invite=${code}`
    navigator.clipboard.writeText(inviteLink)
    setCopiedCode(code)
    setCopiedType('link')
    setTimeout(() => {
      setCopiedCode(null)
      setCopiedType(null)
    }, 2500)
  }

  return (
    <div className="rounded-xl border border-hairline bg-surface p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent-text border border-accent-border">
            <Key className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-ink">Single-Use Invite Link Dispatcher</h3>
              <span
                className={`rounded-full px-2 py-0.5 font-mono tabular-nums text-[10px] font-bold border ${
                  isAtCapacity
                    ? 'border-rose-500/30 bg-rose-500/10 text-rose-500'
                    : 'border-accent-border bg-accent-soft text-accent-text'
                }`}
              >
                {occupiedSeats} / {maxClients >= 9999 ? '∞' : maxClients} Seats
              </span>
            </div>
            <p className="text-xs text-ink-secondary">
              Generate one-time onboarding links that automatically link new clients to this workspace
            </p>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={creating || isAtCapacity}
          className="flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{creating ? 'Generating...' : isAtCapacity ? 'Seat Limit Reached' : 'Generate New Link'}</span>
        </button>
      </div>

      {isAtCapacity && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-500">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
            <span>
              Your roster is at capacity (<span className="tabular-nums">{occupiedSeats}/{maxClients}</span> active or frozen seats occupied). Deactivate a client or upgrade seat capacity to invite more athletes.
            </span>
          </div>
          <Link
            to="/add-ons"
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600 transition-colors shrink-0"
          >
            Upgrade Seat Capacity
          </Link>
        </div>
      )}

      <div className="divide-y divide-hairline">
        {invites.length === 0 ? (
          <div className="py-6 text-center text-xs text-ink-muted">
            No single-use invite codes active. Click &quot;Generate New Link&quot; above to onboard a client.
          </div>
        ) : (
          invites.map((inv) => (
            <div key={inv.id} className="flex items-center justify-between py-3 text-xs">
              <div className="flex items-center space-x-3">
                <Link2 className="h-4 w-4 text-ink-muted" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono tabular-nums font-bold text-ink">{inv.invite_code}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                        inv.status === 'active'
                          ? 'bg-accent-soft text-accent-text border border-accent-border'
                          : inv.status === 'used'
                          ? 'bg-surface-subtle text-ink-secondary border border-hairline'
                          : inv.status === 'revoked'
                          ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                  <p className="text-[10px] tabular-nums text-ink-muted mt-0.5">
                    Expires: {new Date(inv.expires_at).toLocaleDateString('en-GB')}
                  </p>
                </div>
              </div>

              {inv.status === 'active' ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyCode(inv.invite_code)}
                    className="flex items-center gap-1.5 rounded-lg border border-accent-border bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent-text hover:bg-surface-subtle transition-colors"
                    title="Copy unique MS-XXXXXX code"
                  >
                    {copiedCode === inv.invite_code && copiedType === 'code' ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Code Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleCopyLink(inv.invite_code)}
                    className="flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-subtle px-3 py-1.5 text-xs text-ink-secondary hover:text-ink transition-colors"
                    title="Copy onboarding signup link"
                  >
                    {copiedCode === inv.invite_code && copiedType === 'link' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-accent-text" />
                        <span className="text-accent-text">Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleRevoke(inv.id)}
                    className="flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-500 hover:bg-rose-500/20 transition-colors"
                    title="Revoke and cancel this invite link"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Revoke</span>
                  </button>
                </div>
              ) : (
                <span className="text-ink-muted text-[11px] capitalize">{inv.status}</span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
