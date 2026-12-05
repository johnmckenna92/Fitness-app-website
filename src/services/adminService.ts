import { supabase } from '../lib/supabase'

export type AdminUserFilter =
  | 'all'
  | 'free'
  | 'pro'
  | 'athlete'
  | 'trainer'
  | 'trial'
  | 'suspended'

export interface AdminOverview {
  ai_enabled: boolean
  ai_updated_at: string | null
  total_users: number
  active_trials: number
  suspended_accounts: number
  todays_total_calls: number
}

export interface AdminUserRow {
  id: string
  email: string | null
  full_name: string | null
  role: string
  subscription_tier: string
  effective_tier: string
  trial_tier: 'pro' | 'athlete' | null
  trial_ends_at: string | null
  has_active_trial: boolean
  is_banned: boolean
  banned_reason: string | null
  is_super_admin: boolean
  last_active_at: string | null
  usage_30d: number
}

export interface ListUsersResponse {
  users: AdminUserRow[]
  total: number
  page: number
  page_size: number
}

export interface UsageLeaderboardRow {
  user_id: string
  full_name: string | null
  email: string | null
  role: string
  subscription_tier: string
  is_banned: boolean
  total_calls: number
  by_feature: Record<string, number>
}

export interface AuditLogEntry {
  id: string
  admin_id: string
  admin_name: string | null
  admin_email: string | null
  action: string
  target_user_id: string | null
  target_name: string | null
  target_email: string | null
  details: Record<string, unknown>
  created_at: string
}

async function invokeAdminAction<T>(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<T> {
  const { data, error } = await supabase.functions.invoke('admin-actions', {
    body: { action, payload },
  })

  if (error) {
    let message = error.message || 'Administrative request failed.'
    const context = (error as { context?: Response }).context
    if (context && typeof context.json === 'function') {
      try {
        const errBody = (await context.json()) as { error?: string }
        if (errBody?.error) message = errBody.error
      } catch {
        // Keep fallback error message
      }
    }
    throw new Error(message)
  }

  if (data && typeof data === 'object' && 'error' in data && data.error) {
    throw new Error(String((data as { error: unknown }).error))
  }

  return data as T
}

export const adminService = {
  getOverview: () => invokeAdminAction<AdminOverview>('get_overview'),

  listUsers: (params: {
    search?: string
    filter?: AdminUserFilter
    page?: number
    page_size?: number
  }) => invokeAdminAction<ListUsersResponse>('list_users', params),

  grantTrial: (params: {
    target_user_id: string
    mode: 'grant' | 'revoke'
    tier?: 'pro' | 'athlete'
    duration_days?: 7 | 30 | 3650
  }) =>
    invokeAdminAction<{
      success: boolean
      trial_tier: 'pro' | 'athlete' | null
      trial_ends_at: string | null
    }>('grant_trial', params),

  setBanStatus: (params: {
    target_user_id: string
    is_banned: boolean
    banned_reason?: string
  }) =>
    invokeAdminAction<{
      success: boolean
      is_banned: boolean
      banned_reason: string | null
    }>('set_ban_status', params),

  toggleSystemAssistant: (enabled: boolean) =>
    invokeAdminAction<{
      success: boolean
      ai_enabled: boolean
      updated_at: string
    }>('toggle_system_ai', { enabled }),

  getUsageLeaderboard: (period: 'daily' | 'monthly') =>
    invokeAdminAction<{
      period: 'daily' | 'monthly'
      leaderboard: UsageLeaderboardRow[]
    }>('get_usage_leaderboard', { period }),

  getAuditLogs: () =>
    invokeAdminAction<{
      logs: AuditLogEntry[]
    }>('get_audit_logs'),
}
