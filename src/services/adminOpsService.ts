import { supabase } from '../lib/supabase'

export type OpsTestTier = 'free' | 'pro' | 'athlete'
export type OpsPushRoute =
  | '/weekly-report'
  | '/daily-blueprint'
  | '/subscription'
  | '/(tabs)'

export interface OpsTargetUser {
  id: string
  email: string | null
  full_name: string | null
  role: string
  subscription_tier: string
  effective_tier: OpsTestTier
  trial_tier: string | null
  trial_ends_at: string | null
  push_token_count: number
}

export interface GenerateWeeklyReportResult {
  success: boolean
  target_user_id: string
  week_start_date: string
  send_push: boolean
  report: Record<string, unknown>
}

export interface SendTestPushResult {
  success: boolean
  token_count: number
  expo_response: unknown
}

export interface SetUserTierResult {
  success: boolean
  target_user_id: string
  subscription_tier: string
  effective_tier: OpsTestTier
}

async function invokeAdminOps<T>(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<T> {
  const { data, error } = await supabase.functions.invoke('admin-ops-trigger', {
    body: { action, payload },
  })

  if (error) {
    let message = error.message || 'Operational trigger request failed.'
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

export const adminOpsService = {
  lookupUsers: (query: string, limit = 12) =>
    invokeAdminOps<{ users: OpsTargetUser[] }>('lookup_users', { query, limit }),

  getUserOpsInfo: (target_user_id: string) =>
    invokeAdminOps<{ user: OpsTargetUser }>('get_user_ops_info', { target_user_id }),

  generateWeeklyReport: (params: {
    target_user_id: string
    week_start_date: string
    send_push: boolean
  }) => invokeAdminOps<GenerateWeeklyReportResult>('generate_weekly_report', params),

  sendTestPush: (params: {
    target_user_id: string
    title: string
    body: string
    route: OpsPushRoute
  }) => invokeAdminOps<SendTestPushResult>('send_test_push', params),

  setUserTier: (params: { target_user_id: string; tier: OpsTestTier }) =>
    invokeAdminOps<SetUserTierResult>('set_user_tier', params),
}
