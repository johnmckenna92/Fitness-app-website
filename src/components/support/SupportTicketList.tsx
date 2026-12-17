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
  const [formError, setFormError] = useState<string | null>(null)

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
    if (!userId) return
    if (!subject.trim() || !message.trim()) {
      setFormError('Please enter both a subject and a description.')
      return
    }
    setFormError(null)
    setSubmitting(true)
    try {
      const autoReply =
        'Automated Triage Note: For recipe scanning and camera issues, please verify camera permissions in iOS settings and ensure the app is updated to version v2.4+.'

      const { data, error } = await supabase
        .from('support_tickets')
        .insert({
          user_id: userId,
          subject: subject.trim(),
          message: message.trim(),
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
      setFormError('Unable to submit ticket right now. Please try again.')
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
    <div className="rounded-xl border border-hairline bg-surface p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent-text border border-accent-border">
            <LifeBuoy className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink">Coach &amp; Client Support Desk</h3>
            <p className="text-xs text-ink-secondary">Direct technical assistance, automated triage notes, and specialist review</p>
          </div>
        </div>
        <button
          onClick={() => {
            setFormError(null)
            setIsModalOpen(true)
          }}
          className="flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Submit Ticket</span>
        </button>
      </div>

      {isModalOpen && (
        <form onSubmit={handleCreate} noValidate className="rounded-xl border border-hairline bg-surface-subtle p-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value)
                if (formError) setFormError(null)
              }}
              placeholder="e.g. Recipe camera scan needs calibration"
              className={`w-full rounded-lg border bg-input px-3 py-2 text-xs text-ink ${
                formError && !subject.trim() ? 'border-rose-500' : 'border-input-border'
              }`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Description</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value)
                if (formError) setFormError(null)
              }}
              placeholder="Provide exact details..."
              className={`w-full rounded-lg border bg-input px-3 py-2 text-xs text-ink ${
                formError && !message.trim() ? 'border-rose-500' : 'border-input-border'
              }`}
            />
          </div>
          {formError && <p className="text-xs text-rose-500">{formError}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-3 py-1.5 text-xs text-ink-secondary hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-1.5 rounded-lg bg-accent px-4 py-1.5 text-xs font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-50 transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? 'Submitting...' : 'Submit to Support'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {tickets.length === 0 ? (
          <div className="py-6 text-center text-xs text-ink-muted">
            No support tickets open. Click &quot;Submit Ticket&quot; if you require platform assistance.
          </div>
        ) : (
          tickets.map((t) => {
            const isExpanded = expandedTicketId === t.id
            return (
              <div
                key={t.id}
                className={`rounded-xl border transition-colors ${
                  isExpanded ? 'border-strong bg-surface-subtle' : 'border-hairline bg-surface-subtle hover:border-strong'
                } p-4 space-y-3 text-xs`}
              >
                <div
                  onClick={() => toggleExpand(t.id)}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2.5">
                    <button type="button" className="text-ink-secondary hover:text-ink">
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                    <div>
                      <span className="font-semibold text-ink text-sm hover:text-accent-text transition-colors">
                        {t.subject}
                      </span>
                      <p className="text-[10px] tabular-nums text-ink-muted">
                        Submitted: {t.created_at ? new Date(t.created_at).toLocaleString('en-GB') : 'Just now'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        t.status === 'ai_resolved'
                          ? 'bg-sky-500/10 text-sky-500 border border-sky-500/20'
                          : t.status === 'human_needed'
                          ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                          : 'bg-accent-soft text-accent-text border border-accent-border'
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
                  <p className="text-ink-secondary line-clamp-1 pl-6 cursor-pointer" onClick={() => toggleExpand(t.id)}>
                    {t.message}
                  </p>
                )}

                {isExpanded && (
                  <div className="pt-3 border-t border-hairline space-y-4 pl-6">
                    <div>
                      <span className="text-[11px] font-semibold text-ink-secondary uppercase tracking-wider block mb-1">
                        Original Message
                      </span>
                      <div className="rounded-lg bg-surface border border-hairline p-3 text-ink leading-relaxed">
                        {t.message}
                      </div>
                    </div>
                    {t.ai_reply && (
                      <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3.5 space-y-2">
                        <div className="flex items-center gap-1.5 font-semibold text-sky-500 text-xs">
                          <ShieldCheck className="h-4 w-4" />
                          <span>System Resolution &amp; Triage Notes</span>
                        </div>
                        <p className="text-[11px] text-ink-secondary leading-relaxed">{t.ai_reply}</p>
                      </div>
                    )}

                    <div className="rounded-lg bg-surface border border-hairline p-3 space-y-2">
                      <span className="text-[11px] font-semibold text-ink-secondary uppercase tracking-wider block">
                        Ticket Outcome History
                      </span>
                      <div className="space-y-1.5 text-[11px]">
                        <div className="flex items-center gap-2 text-ink-secondary">
                          <Clock className="h-3.5 w-3.5 text-ink-muted shrink-0" />
                          <span className="tabular-nums">Received: {t.created_at ? new Date(t.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : 'Now'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-ink">
                          <CheckCircle2 className="h-3.5 w-3.5 text-sky-500 shrink-0" />
                          <span>Automated triage diagnostic executed</span>
                        </div>
                        {t.status === 'human_needed' ? (
                          <div className="flex items-center gap-2 text-amber-500 font-medium">
                            <UserCheck className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                            <span>Escalated to Support Specialist</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-ink-secondary">
                            <ShieldCheck className="h-3.5 w-3.5 text-accent-text shrink-0" />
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
                          className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-500 hover:bg-amber-500/20 transition-colors"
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

