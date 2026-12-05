# MacroStack Security Rules & Protocols

## 1. URL Parameter Security
Never expose raw Stripe price_ids or database UUIDs in frontend URL parameters. Always use semantic aliases (e.g., `?intent=pro`) and map them strictly on the client or server. Unrecognized aliases must fail secure.

## 2. Subscription Provisioning & Stripe Webhook Architecture
- **Strict Single Source of Truth:** Stripe Webhooks (via the `stripe-webhook` Supabase Edge Function) are the strict, exclusive source of truth for all subscription lifecycle and entitlement state changes (`subscription_tier`, `subscription_status`, `stripe_subscription_id`).
- **Frontend Provisioning Forbidden:** The frontend is absolutely forbidden from provisioning subscriptions or relying on a Stripe `success_url` query parameter to grant access, alter permissions, or directly manipulate tier statuses. 
- **Database Schema Deprecation:** The binary `is_pro` boolean is strictly deprecated and removed. Entitlements are governed entirely by the `subscription_tier` matrix (`'standard'`, `'pro'`, `'athlete'`).
- **Bypassing RLS Securely:** The `stripe-webhook` Edge Function exclusively utilizes the Supabase Service Role Key (`SUPABASE_SERVICE_ROLE_KEY`) to bypass Row-Level Security (RLS) and securely update user profile records upon verified Stripe webhook events (`checkout.session.completed`, `customer.subscription.deleted`).
- **Cryptographic Signature Verification:** Every incoming webhook invocation MUST undergo strict cryptographic signature validation (`stripe.webhooks.constructEventAsync`) against `STRIPE_WEBHOOK_SECRET` before processing.

