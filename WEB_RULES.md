# MacroStack Web Portal Living Rules & Architecture

## 1. Multi-Tenant B2B2C Architecture
- MacroStack acts as the core SaaS infrastructure provider.
- Coaches/Personal Trainers operate as tenants who manage and prescribe protocols to their athletes/clients.
- Clients inherit features, modules, and custom home screen tile layouts directly from their assigned coach's active license (`trainer_licenses`).

## 2. "Benefit Over Technology" Copywriting Guardrail
- Under NO circumstances should internal infrastructure, machine learning models, or tech stack terms be exposed to user-facing copy.
- **Strictly Banned Terms:** `AI`, `Gemini`, `OCR`, `Supabase`.
- **Approved Terminology Mappings:**
  - `KineticLab AI` / `AI` -> `MacroStack`
  - `AI PT Coach Chat` -> `Intelligent Coach Chat`
  - `OCR` / `Document Scanner` -> `Smart Recipe Scanner` / `Document Import`

## 3. Iconography Guidelines
- Playful / sci-fi / generative AI icons are strictly forbidden (e.g. ✨ Sparkles, 🤖 Robot).
- Use clinical utility icons exclusively from `lucide-react`:
  - ⚡ `Zap` (for instant actions, power-ups, intelligence)
  - ✅ `Check` (for inclusions, verification, confirmations)
  - 🛡️ `ShieldCheck` (for security, privacy, enterprise safeguards)
  - 📄 `FileText` (for documents, recipes, meal plans)

## 4. B2B Product-Led Growth (PLG) À La Carte Pricing
We reject rigid, high-barrier enterprise paywalls in favor of a modular growth model:
- **Base Platform (Free Forever):** 
  - 1 Trainer Account + 1 Client Seat.
  - Core telemetry, real-time logging monitoring, and basic Web-to-Mobile Tile Editor.
  - Direct access to the Add-ons Marketplace from day one.
- **Capacity Upgrades (Seats):**
  - Coaches expand as their business scales (+5 Client Seats, +10 Client Seats, Unlimited Roster).
- **Modular Feature Add-ons:**
  - Premium capabilities (Smart Recipe Scanner, Intelligent Coach Chat, Hands-Free Cooking Mode, Bespoke Tile Editor) can be purchased à la carte regardless of the coach's seat tier.
  - All enabled add-ons cascade to all rostered clients with zero paywalls for the athlete.

## 5. B2C (Personal) Pricing Architecture
The consumer membership model offers transparent, tiered athletic progression:
- **Standard (Free):** Basic macro tracking, standard barcode scanning, manual recipe entry.
- **Pro (£9.99/mo):** Advanced analytics, Intelligent Coach Chat, Ad-free experience.
- **Athlete (£19.99/mo):** Dynamic Meal Planner, Unlimited Multimodal usage (Smart Recipe Scanner, URL Recipe Extractor), Document Import for coach protocols.

## 6. Registration & Coach Linkage Standards
- **Coach Invite Code Format:** Athlete registrations optionally accept coach linkage codes adhering to the visual prefix `MS-[ALPHANUMERIC{12}]`. The UI locks `MS-` inside a badge container to prevent user entry errors.
- **Signup Compliance:** Mandatory Terms of Service and Privacy Policy checkbox with hard-disabled signup execution until consent is explicitly granted.


## 7. Routing & Role-Based Access Control
- **Signup Intent-Interception Architecture:**
  - Unauthenticated users attempting to register for paid tiers or add-ons must have their purchase intent safely passed via URL query parameters using internal semantic aliases (e.g. `?intent=pro`, `?intent=athlete`), strictly avoiding raw database UUIDs or Stripe `price_id` values.
  - The `SignupPage` extracts and validates the `intent` alias against a dedicated client-side mapping dictionary (`STRIPE_PRICE_MAP`).
  - Upon successful user creation, if a valid alias is verified, the system displays a clinical loading state and invokes the `stripe-checkout` Edge Function to forward the user to Stripe Checkout.
  - **Fail Secure Mandate:** If the parameter is missing, tampered with, or unmapped, the system silently fails secure by routing the user to the free `/portal` without disrupting registration or displaying raw infrastructure error messages.

## 8. Subscription Lifecycle & Event-Driven Webhook Standard
- **Subscription Tier Matrix:** The legacy binary `is_pro` boolean is strictly deprecated and removed from the database schema. Entitlements are resolved dynamically using `public.profiles.subscription_tier` ('standard', 'pro', 'athlete'). Free-tier fallback gracefully displays standard interface elements when `subscription_tier` is `'standard'` or `null`.
- **Exclusive Source of Truth:** Stripe Webhooks (via the `supabase/functions/stripe-webhook` Edge Function) are the strict and exclusive source of truth for all subscription status transitions. 
- **Frontend Security Boundary:** The frontend is strictly forbidden from provisioning subscription access or trusting client-side redirects / Stripe `success_url` query parameters for authorization. Checkout flows safely hand off back to `/client-dashboard?payment=success`, where the frontend consumes verified profile state freshly synchronized by the webhook handler.
- **Service Role RLS Bypass:** Profile updates triggered by Stripe lifecycle events (`checkout.session.completed`, `customer.subscription.deleted`) are executed exclusively using the Supabase Service Role Key (`SUPABASE_SERVICE_ROLE_KEY`) to bypass Row-Level Security safely.

## 9. Strict Manual Database Rule (Non-Negotiable)
- Never execute supabase db push, supabase migration up, or direct remote DB writes. Always output reviewable SQL for manual execution in the Supabase SQL Editor; DATABASE_SCHEMA.md is context documentation only.

## 10. Super-Admin Control Plane (`/admin`) & Protected Admin Actions
- **Route Guard (`src/components/auth/AdminRoute.tsx`):**
  - All `/admin/*` routes are guarded exclusively by `profile.is_super_admin === true`.
  - Unauthenticated or non-super-admin users are immediately redirected to `/`. Navigation links to `/admin` in `DashboardLayout.tsx` are rendered only when `profile?.is_super_admin === true`.
  - **MFA Gate (`VITE_REQUIRE_ADMIN_MFA` / `REQUIRE_ADMIN_MFA`):** Defaults to `false` for local development and `true` in production. When enabled, `AdminRoute` checks `aal === 'aal2'` via `supabase.auth.mfa.getAuthenticatorAssuranceLevel()`, and the `admin-actions` Edge Function enforces `jwt.aal === 'aal2'` server-side.
- **Zero Direct Client Mutations:**
  - The web client must never directly `UPDATE` other users' `profiles` rows or `system_config`. All administrative reads and mutations route through `src/services/adminService.ts` -> `supabase/functions/admin-actions` using `SUPABASE_SERVICE_ROLE_KEY`.
- **`admin-actions` Edge Function Contract (`POST` `{ action, payload }`):**
  - Supported actions: `get_overview`, `list_users`, `grant_trial` (`pro | athlete`, `7 | 30 | 3650` days, or `revoke`), `set_ban_status` (blocks self-suspension, requires `banned_reason`), `toggle_system_ai` (`public.system_config` `ai_enabled`), `get_usage_leaderboard` (`daily | monthly` from `public.ai_usage_daily`), `get_audit_logs` (latest 50).
  - **Blast-Radius Guardrail:** Hard cap of **5 account suspensions (`ban_user`) per hour** per administrator, verified against `public.admin_audit_logs` prior to executing a suspension.
  - **Immutable Audit Logging:** Every mutation (`grant_trial`, `revoke_trial`, `ban_user`, `unban_user`, `toggle_system_ai`) writes an immutable record to `public.admin_audit_logs`.
- **Test & Ops Triggers Panel (`src/components/admin/TestOpsTriggersTab.tsx` -> `src/services/adminOpsService.ts` -> `supabase/functions/admin-ops-trigger`):**
  - Strictly gated by `AdminRoute` (`profile.is_super_admin === true`) and server-verified via `admin-ops-trigger` (`SUPABASE_SERVICE_ROLE_KEY`, `profiles.is_super_admin === true`, and optional `REQUIRE_ADMIN_MFA` `aal2` check).
  - Supported `admin-ops-trigger` actions (`POST` `{ action, payload }`):
    - `lookup_users` / `get_user_ops_info`: Searches accounts by email, name, or UUID and returns effective subscription tier and registered `public.push_tokens` device count.
    - `generate_weekly_report`: Invokes `generate-weekly-report` for a target `user_id`, `week_start_date` (`YYYY-MM-DD`), and `send_push` flag, returning the summary metrics payload inline.
    - `send_test_push`: Reads `public.push_tokens` for the target user, dispatches a notification with `{ route }` (`/weekly-report`, `/daily-blueprint`, `/subscription`, `/(tabs)`) to the Expo Push API, and returns raw ticket responses inline.
    - `set_user_tier`: Switches a test account between `free` (`standard`), `pro`, and `athlete` (clearing active comp trials) for on-device paywall verification.
  - All operational mutations (`generate_weekly_report`, `send_test_push`, `set_user_tier`) write immutable records to `public.admin_audit_logs`.

