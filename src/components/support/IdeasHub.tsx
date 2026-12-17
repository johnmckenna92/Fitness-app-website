import { useState, useEffect } from 'react'
import { Lightbulb, ThumbsUp, Plus, Zap } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tables } from '../../types/database'

type Idea = Tables<'ideas_hub'>

export const IdeasHub = ({ userId }: { userId?: string }) => {
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [filter, setFilter] = useState<string>('all')
  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<'feature' | 'ui' | 'recipe' | 'bug'>('feature')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const fetchIdeas = async () => {
    try {
      const { data } = await supabase
        .from('ideas_hub')
        .select('*')
        .order('upvotes_count', { ascending: false })

      if (data) setIdeas(data)
    } catch (err) {
      console.error('Fetch ideas error:', err)
    }
  }

  useEffect(() => {
    fetchIdeas()
  }, [])

  const handleVote = async (ideaId: string) => {
    if (!userId) return
    setIdeas((prev) =>
      prev.map((i) => (i.id === ideaId ? { ...i, upvotes_count: i.upvotes_count + 1 } : i))
    )
    try {
      await supabase.from('ideas_hub_votes').insert({ idea_id: ideaId, user_id: userId })
    } catch (err) {
      console.error('Vote error:', err)
    }
  }

  const handleCreateIdea = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return
    if (!title.trim()) {
      setFormError('Please enter a title for your suggestion.')
      return
    }
    setFormError(null)
    setSubmitting(true)
    try {
      const { data, error } = await supabase
        .from('ideas_hub')
        .insert({
          user_id: userId,
          title: title.trim(),
          description: description.trim(),
          category,
          upvotes_count: 1,
          status: 'submitted',
        })
        .select()
        .single()

      if (error) throw error
      if (data) setIdeas((prev) => [data, ...prev])
      setShowModal(false)
      setTitle('')
      setDescription('')
    } catch (err) {
      console.error('Idea error:', err)
      setFormError('Unable to submit suggestion right now. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const filteredIdeas = filter === 'all' ? ideas : ideas.filter((i) => i.category === filter)

  return (
    <div className="rounded-xl border border-hairline bg-surface p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink">Platform Ideas & Roadmap Hub</h3>
            <p className="text-xs text-ink-secondary">Crowdsourced feature requests with intelligent deduplication</p>
          </div>
        </div>
        <button
          onClick={() => {
            setFormError(null)
            setShowModal(true)
          }}
          className="flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Suggest Feature</span>
        </button>
      </div>

      <div className="flex gap-2 text-xs">
        {['all', 'feature', 'ui', 'recipe', 'bug'].map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`rounded-lg px-3 py-1 font-medium capitalize transition-colors ${
              filter === c ? 'bg-surface-subtle text-ink font-semibold border border-hairline' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {showModal && (
        <form onSubmit={handleCreateIdea} noValidate className="rounded-xl border border-hairline bg-surface-subtle p-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (formError) setFormError(null)
              }}
              placeholder="e.g. Offline kitchen timer in cooking mode"
              className={`w-full rounded-lg border bg-input px-3 py-2 text-xs text-ink ${
                formError && !title.trim() ? 'border-rose-500' : 'border-input-border'
              }`}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as 'feature' | 'ui' | 'recipe' | 'bug')}
                className="w-full rounded-lg border border-input-border bg-input px-3 py-2 text-xs text-ink"
              >
                <option value="feature">Feature Request</option>
                <option value="ui">UI Polish</option>
                <option value="recipe">UK Recipe Bank</option>
                <option value="bug">Bug Report</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">Details</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain benefit to clients..."
                className="w-full rounded-lg border border-input-border bg-input px-3 py-2 text-xs text-ink"
              />
            </div>
          </div>
          {formError && <p className="text-xs text-rose-500">{formError}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="px-3 py-1 text-xs text-ink-secondary hover:text-ink">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="rounded-lg bg-accent hover:bg-accent-hover px-4 py-1.5 text-xs font-semibold text-on-accent disabled:opacity-50 transition-colors">
              Post Idea
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {filteredIdeas.length === 0 ? (
          <div className="py-6 text-center text-xs text-ink-muted">No suggestions in this category.</div>
        ) : (
          filteredIdeas.map((idea) => (
            <div key={idea.id} className="flex items-center justify-between rounded-xl border border-hairline bg-surface-subtle p-3 text-xs">
              <div className="flex items-start space-x-3">
                <button
                  onClick={() => handleVote(idea.id)}
                  className="flex flex-col items-center justify-center rounded-lg border border-hairline bg-surface px-2.5 py-1 text-ink-secondary hover:border-accent-border hover:text-accent-text transition-colors"
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span className="font-mono tabular-nums text-[11px] font-bold mt-0.5">{idea.upvotes_count}</span>
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink">{idea.title}</span>
                    <span className="rounded bg-surface border border-hairline px-1.5 py-0.5 text-[9px] uppercase text-ink-secondary font-mono">
                      {idea.category}
                    </span>
                    {idea.dedup_group_id && (
                      <span className="flex items-center gap-1 rounded bg-sky-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-sky-500 border border-sky-500/20">
                        <Zap className="h-2.5 w-2.5" />
                        Merged
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-ink-secondary">{idea.description}</p>
                </div>
              </div>
              <span className="rounded-full bg-surface border border-hairline px-2 py-0.5 text-[10px] text-ink-secondary capitalize">
                {idea.status.replace('_', ' ')}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

