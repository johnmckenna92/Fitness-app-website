import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MessageSquare, Lightbulb } from 'lucide-react'
import { SEO } from '../components/seo/SEO'
import { useAuth } from '../context/AuthContext'
import { SupportTicketList } from '../components/support/SupportTicketList'
import { IdeasHub } from '../components/support/IdeasHub'

export const SupportAndIdeasHub = () => {
  const { user, profile } = useAuth()
  const [activeTab, setActiveTab] = useState<'support' | 'ideas'>('support')
  const backPath = profile?.role === 'trainer' ? '/roster' : '/client-dashboard'

  return (
    <>
      <SEO
        title="Support Desk & Ideas Hub | MacroStack"
        description="Submit support tickets with automated resolution and vote on community roadmap feature requests."
      />

      <div className="min-h-screen bg-canvas text-ink">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-6">
            <div className="flex items-center space-x-4">
              <Link
                to={backPath}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-hairline bg-surface text-ink-secondary hover:text-ink hover:bg-surface-subtle transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-ink">Support & Community Hub</h1>
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-text border border-accent-border">
                    24/7 Platform Assistance
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">
                  Open support enquiries with automated platform assistance or upvote the platform development roadmap.
                </p>
              </div>
            </div>

            {/* Segmented Tab Bar */}
            <div className="flex rounded-xl bg-surface-subtle p-1 border border-hairline text-xs">
              <button
                onClick={() => setActiveTab('support')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors ${
                  activeTab === 'support' ? 'bg-surface text-ink font-semibold border border-hairline' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Support Tickets</span>
              </button>
              <button
                onClick={() => setActiveTab('ideas')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors ${
                  activeTab === 'ideas' ? 'bg-surface text-ink font-semibold border border-hairline' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" />
                <span>Ideas Hub</span>
              </button>
            </div>
          </div>

          {/* Active Tab Content */}
          {activeTab === 'support' ? (
            <SupportTicketList userId={user?.id} />
          ) : (
            <IdeasHub userId={user?.id} />
          )}
        </div>
      </div>
    </>
  )
}
