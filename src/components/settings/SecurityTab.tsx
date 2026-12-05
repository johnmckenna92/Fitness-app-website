import React from 'react'
import { useAuth } from '../../context/AuthContext'
import { DangerZone } from '../auth/DangerZone'
import { Shield, KeyRound, Clock } from 'lucide-react'

export const SecurityTab: React.FC = () => {
  const { user, profile } = useAuth()

  return (
    <div className="p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-6">
      <div>
        <h2 className="text-base font-bold text-zinc-900 dark:text-white">Account & Workspace Security</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          Manage authentication credentials, subscription status, and workspace lifecycle safety guardrails.
        </p>
      </div>

      {/* Account Info Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 mb-1">
            <KeyRound className="w-3.5 h-3.5" />
            <span className="text-[10px] uppercase font-mono">Authenticated Email</span>
          </div>
          <p className="text-xs font-bold text-zinc-900 dark:text-white font-mono truncate">
            {user?.email || 'N/A'}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 mb-1">
            <Shield className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[10px] uppercase font-mono">Workspace Role</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 uppercase">
              Trainer
            </span>
            <span className="text-xs text-zinc-600 dark:text-zinc-400 capitalize">
              {profile?.subscription_tier || 'Independent Coach'}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 mb-1">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-[10px] uppercase font-mono">Account Status</span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Active Workspace
          </span>
        </div>
      </div>

      {/* Danger Zone: Account Deletion Guardrail */}
      <div className="pt-2">
        <DangerZone />
      </div>
    </div>
  )
}
