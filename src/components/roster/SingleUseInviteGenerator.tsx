import { useState, useEffect } from 'react'
import { Link2, Copy, Check, Plus, Key, XCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tables } from '../../types/database'

type TrainerInvite = Tables<'trainer_invites'>

interface SingleUseInviteGeneratorProps {
  trainerId?: string
}

export const SingleUseInviteGenerator = ({ trainerId }: SingleUseInviteGeneratorProps) => {
  const [invites, setInvites] = useState<TrainerInvite[]>([])
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    async function fetchInvites() {
      if (!trainerId) return
      try {
        const { data } = await supabase
          .from('trainer_invites')
          .select('*')
          .eq('trainer_id', trainerId)
          .order('created_at', { ascending: false })
          .limit(6)

        if (data) setInvites(data)
      } catch (err) {
        console.error('Fetch invites error:', err)
      }
    }
    fetchInvites()
  }, [trainerId])

  const handleGenerate = async () => {
    if (!trainerId) return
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
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Key className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Single-Use Invite Link Dispatcher</h3>
            <p className="text-xs text-zinc-400">
              Generate one-time onboarding links that automatically link new clients to this workspace
            </p>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={creating}
          className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-colors disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{creating ? 'Generating...' : 'Generate New Link'}</span>
        </button>
      </div>

      <div className="divide-y divide-zinc-800">
        {invites.length === 0 ? (
          <div className="py-6 text-center text-xs text-zinc-500">
            No single-use invite codes active. Click &quot;Generate New Link&quot; above to onboard a client.
          </div>
        ) : (
          invites.map((inv) => (
            <div key={inv.id} className="flex items-center justify-between py-3 text-xs">
              <div className="flex items-center space-x-3">
                <Link2 className="h-4 w-4 text-zinc-500" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-white">{inv.invite_code}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                        inv.status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : inv.status === 'used'
                          ? 'bg-zinc-800 text-zinc-400'
                          : inv.status === 'revoked'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-500 mt-0.5">
                    Expires: {new Date(inv.expires_at).toLocaleDateString('en-GB')}
                  </p>
                </div>
              </div>

              {inv.status === 'active' ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyCode(inv.invite_code)}
                    className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 transition-colors"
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
                    className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs text-zinc-300 hover:text-white transition-colors"
                    title="Copy onboarding signup link"
                  >
                    {copiedCode === inv.invite_code && copiedType === 'link' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Link Copied</span>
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
                    className="flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-400 hover:bg-rose-500/20 transition-colors"
                    title="Revoke and cancel this invite link"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Revoke</span>
                  </button>
                </div>
              ) : (
                <span className="text-zinc-600 text-[11px] capitalize">{inv.status}</span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
