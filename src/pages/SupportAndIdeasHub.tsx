import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MessageSquare, Lightbulb } from 'lucide-react'
import { SEO } from '../components/seo/SEO'
import { useAuth } from '../context/AuthContext'
import { SupportTicketList } from '../components/support/SupportTicketList'
import { IdeasHub } from '../components/support/IdeasHub'

export const SupportAndIdeasHub = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<'support' | 'ideas'>('support')

  return (
    <>
      <SEO
        title="Support Desk & Ideas Hub | MacroStack"
        description="Submit support tickets with automated resolution and vote on community roadmap feature requests."
      />

      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
            <div className="flex items-center space-x-4">
              <Link
                to="/roster"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-white">Support & Community Hub</h1>
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
                    24/7 Platform Assistance
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  Open support inquiries with automated platform assistance or upvote the platform development roadmap.
                </p>
              </div>
            </div>

            {/* Segmented Tab Bar */}
            <div className="flex rounded-xl bg-zinc-900 p-1 border border-zinc-800 text-xs">
              <button
                onClick={() => setActiveTab('support')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-all ${
                  activeTab === 'support' ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Support Tickets</span>
              </button>
              <button
                onClick={() => setActiveTab('ideas')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-all ${
                  activeTab === 'ideas' ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-400 hover:text-white'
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
