import { useState, useEffect } from 'react'
import { LifeBuoy, Plus, AlertTriangle, Send, ChevronDown, ChevronUp, Clock, CheckCircle2, ShieldCheck, UserCheck } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tables } from '../../types/database'

type SupportTicket = Tables<'support_tickets'>

export const SupportTicketList = ({ userId }: { userId?: string }) => {
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    async function fetchTickets() {
      if (!userId) return
      try {
        const { data } = await supabase
          .from('support_tickets')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })

        if (data) setTickets(data)
      } catch (err) {
        console.error('Tickets error:', err)
      }
    }
    fetchTickets()
  }, [userId])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId || !subject.trim() || !message.trim()) return
    setSubmitting(true)
    try {
      const autoReply =
        'Automated Triage Note: For recipe scanning and camera issues, please verify camera permissions in iOS settings and ensure the app is updated to version v2.4+.'

      const { data, error } = await supabase
        .from('support_tickets')
        .insert({
          user_id: userId,
          subject,
          message,
          status: 'ai_resolved',
          ai_reply: autoReply,
        })
        .select()
        .single()

      if (error) throw error
      if (data) {
        setTickets((prev) => [data, ...prev])
        setExpandedTicketId(data.id)
      }
      setIsModalOpen(false)
      setSubject('')
      setMessage('')
    } catch (err) {
      console.error('Submit ticket error:', err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEscalate = async (ticketId: string) => {
    try {
      await supabase
        .from('support_tickets')
        .update({ status: 'human_needed' })
        .eq('id', ticketId)

      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: 'human_needed' } : t))
      )
    } catch (err) {
      console.error('Escalation error:', err)
    }
  }

  const toggleExpand = (ticketId: string) => {
    setExpandedTicketId((prev) => (prev === ticketId ? null : ticketId))
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <LifeBuoy className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Coach &amp; Client Support Desk</h3>
            <p className="text-xs text-zinc-400">Direct technical assistance, automated triage notes, and specialist review</p>
          </div>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Submit Ticket</span>
        </button>
      </div>

      {isModalOpen && (
        <form onSubmit={handleCreate} className="rounded-xl border border-zinc-700 bg-zinc-950 p-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Recipe camera scan needs calibration"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Description</label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Provide exact details..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-1.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? 'Submitting...' : 'Submit to Support'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {tickets.length === 0 ? (
          <div className="py-6 text-center text-xs text-zinc-500">
            No support tickets open. Click &quot;Submit Ticket&quot; if you require platform assistance.
          </div>
        ) : (
          tickets.map((t) => {
            const isExpanded = expandedTicketId === t.id
            return (
              <div
                key={t.id}
                className={`rounded-xl border transition-colors ${
                  isExpanded ? 'border-zinc-700 bg-zinc-950' : 'border-zinc-800 bg-zinc-950/70 hover:border-zinc-700/80'
                } p-4 space-y-3 text-xs`}
              >
                <div
                  onClick={() => toggleExpand(t.id)}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2.5">
                    <button type="button" className="text-zinc-400 hover:text-white">
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                    <div>
                      <span className="font-semibold text-white text-sm hover:text-emerald-400 transition-colors">
                        {t.subject}
                      </span>
                      <p className="text-[10px] text-zinc-500">
                        Submitted: {t.created_at ? new Date(t.created_at).toLocaleString('en-GB') : 'Just now'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        t.status === 'ai_resolved'
                          ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                          : t.status === 'human_needed'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}
                    >
                      {t.status === 'ai_resolved'
                        ? 'Automated Triage'
                        : t.status === 'human_needed'
                        ? 'Specialist Review'
                        : 'Resolved'}
                    </span>
                  </div>
                </div>

                {!isExpanded && (
                  <p className="text-zinc-400 line-clamp-1 pl-6 cursor-pointer" onClick={() => toggleExpand(t.id)}>
                    {t.message}
                  </p>
                )}

                {isExpanded && (
                  <div className="pt-3 border-t border-zinc-800/80 space-y-4 pl-6">
                    <div>
                      <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1">
                        Original Message
                      </span>
                      <div className="rounded-lg bg-zinc-900/90 border border-zinc-800 p-3 text-zinc-200 leading-relaxed">
                        {t.message}
                      </div>
                    </div>
                    {t.ai_reply && (
                      <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3.5 space-y-2">
                        <div className="flex items-center gap-1.5 font-semibold text-sky-400 text-xs">
                          <ShieldCheck className="h-4 w-4" />
                          <span>System Resolution &amp; Triage Notes</span>
                        </div>
                        <p className="text-[11px] text-zinc-300 leading-relaxed">{t.ai_reply}</p>
                      </div>
                    )}

                    <div className="rounded-lg bg-zinc-900/50 border border-zinc-800 p-3 space-y-2">
                      <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                        Ticket Outcome History
                      </span>
                      <div className="space-y-1.5 text-[11px]">
                        <div className="flex items-center gap-2 text-zinc-400">
                          <Clock className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                          <span>Received: {t.created_at ? new Date(t.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : 'Now'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-zinc-300">
                          <CheckCircle2 className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                          <span>Automated triage diagnostic executed</span>
                        </div>
                        {t.status === 'human_needed' ? (
                          <div className="flex items-center gap-2 text-amber-400 font-medium">
                            <UserCheck className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                            <span>Escalated to Support Specialist</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-zinc-400">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                            <span>System notes dispatched</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {t.status === 'ai_resolved' && (
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => handleEscalate(t.id)}
                          className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-400 hover:bg-amber-500/20 transition-colors"
                        >
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>Escalate to Support Specialist</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

