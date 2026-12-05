# MacroStack Database Schema Documentation

This document describes the database schema, table structures, and relationships for the Supabase backend (`mdhacslestacihqwohop.supabase.co`).

---

## 1. `public.profiles`

The central user profile table storing athlete and independent coach configurations, targets, roles, and credential metadata.

### Columns

| Column | Type | Constraints / Defaults | Description |
|---|---|---|---|
| `id` | `uuid` | Primary Key, references `auth.users(id)` | Unique user identifier matching Supabase Auth. |
| `role` | `text` | Default `'client'` | Workspace role (`'client'` or `'trainer'`). |
| `full_name` | `text` | Nullable | Public display name (e.g., coach name or athlete name). |
| `avatar_url` | `text` | Nullable | Public storage URL for user profile picture or coach brand logo. |
| `trainer_bio` | `text` | Nullable | Coach biography, coaching philosophy, and athletic background. |
| `credentials` | `text[]` | Default `'{}'::text[]` | Array of coach credentials, degrees, and qualifications (e.g. `["BSc Sports Science", "Level 3 PT"]`). |
| `certification_links` | `jsonb` | Default `'[]'::jsonb` | Array of external certification/credential objects with format `[{"title": "NASM Cert", "url": "https://..."}]`. |
| `account_status` | `text` | Default `'active'` | CRM status (`'active'`, `'pending'`, `'inactive'`, `'deleted'`, `'locked_trainer_revoked'`, `'pending_deletion'`). |
| `deleted_at` | `timestamptz` | Nullable | Scheduled timestamp for account deletion (3-day grace period). |
| `trainer_id` | `uuid` | Nullable, FK to `profiles(id)` | Assigned personal trainer ID for client profiles. |
| `target_calories` | `numeric` | Nullable | Daily target energy intake in kcal. |
| `target_protein` | `numeric` | Nullable | Daily target protein in grams. |
| `target_carbs` | `numeric` | Nullable | Daily target carbohydrates in grams. |
| `target_fats` | `numeric` | Nullable | Daily target fats in grams. |
| `macro_variance` | `numeric` | Nullable | Maximum tolerated macro variance threshold. |
| `protocol_notes` | `text` | Nullable | Specific guidelines and notes for the prescribed macro protocol. |
| `pt_notes` | `text` | Nullable | Qualitative trainer feedback visible to the assigned athlete. |
| `age` | `smallint` | Nullable | Athlete age. |
| `sex` | `text` | Nullable | Athlete sex. |
| `height` | `numeric` | Nullable | Athlete height in cm. |
| `weight` | `numeric` | Nullable | Athlete weight in kg. |
| `activity_level` | `text` | Nullable | Physical activity category (e.g. `'sedentary'`, `'moderate'`, `'active'`). |
| `meals_per_day` | `smallint` | Nullable | Target number of daily meals. |
| `goals` | `text[]` | Nullable | Athlete health & body composition goals. |
| `subscription_tier`  | `text` | Default `'standard'` | Subscription tier level (`'standard'`, `'pro'`, `'athlete'`). |
| `subscription_status`| `text` | Nullable | Stripe subscription state. |
| `stripe_customer_id` | `text` | Nullable | Stripe Customer identifier. |
| `stripe_subscription_id` | `text` | Nullable | Stripe Subscription identifier. |
| `training_days` | `smallint[]` | Not Null, Default `'{1,3,5}'` | Prescribed weekly training days (`1=Mon..7=Sun`). |
| `training_day_mode` | `text` | Not Null, Default `'manual'` | Training day detection mode (`'manual'` or `'adaptive'`). |
| `dynamic_activity_enabled` | `boolean` | Not Null, Default `false` | Enables on-device 7-day rolling activity scaling for daily calorie/carb targets. |
| `updated_at` | `timestamptz` | Default `now()` | Last profile update timestamp. |

---

## 2. Credentials & Certification Links Specification

Independent coaches can manage their credentials and external links via the Trainer Settings profile tab:

- **`credentials` (`TEXT[]`)**:
  - Example: `ARRAY['BSc Sports Science', 'Level 3 Personal Trainer', 'NASM-CPT']`
  - Rendered dynamically in mobile and web companion athlete views.
- **`certification_links` (`JSONB`)**:
  - Example:
    ```json
    [
      {
        "title": "CIMSPA Practitioner Directory",
        "url": "https://www.cimspa.co.uk/directory"
      },
      {
        "title": "NASM Credential Verification",
        "url": "https://www.nasm.org/verify"
      }
    ]
    ```

---

## 3. Liability & Verification Policy

To avoid liability:
- Platform UI **must never** render "Verified", "UK Verified", or verified status badges for coaches or credentials.
- External certification links must direct clients to third-party registries directly rather than indicating platform endorsement.

---

## 4. Other Public Tables

- **`daily_logs`**: Athlete food item logs with macros (`calories`, `protein`, `carbs`, `fats`, `barcode`, `meal_type`, `logged_at`).
- **`recipes`**: Saved recipe library items and macro distributions.
- **`user_preferences`**: User preferences (macro split, theme, units).
- **`shopping_lists` / `shopping_list_history`**: Generated and tracked shopping lists.
- **`chat_sessions` / `chat_messages`**: MacroStack meal assistant conversation history.


---

## 5. `public.trainer_licenses`

Manages trainer subscription tiers, client roster capacity (seats), and active à la carte modular add-ons that cascade to rostered athletes.

### Columns

| Column | Type | Constraints / Defaults | Description |
|---|---|---|---|
| `id` | `uuid` | Primary Key, `default gen_random_uuid()` | Unique license identifier. |
| `trainer_id` | `uuid` | Unique, FK to `profiles(id)` | Trainer profile owner identifier. |
| `tier` | `text` | Default `'free'` | Licensing tier (`'free'`, `'pro'`, `'enterprise'`). |
| `max_clients` | `integer` | Default `1` | Capacity limit for active rostered clients (e.g. 1 on Base Platform, or upgraded to 5, 10, unlimited). |
| `add_ons` | `jsonb` | Default `'[]'::jsonb` | Array of active module keys enabled for the trainer (e.g. `["smart_label_scanner", "intelligent_coach_chat"]`). Cascades to athletes. |
| `billing_cycle` | `text` | Nullable | Frequency of billing (`'monthly'`, `'yearly'`). |
| `is_active` | `boolean` | Default `true` | Status of the license. |
| `expires_at` | `timestamptz` | Nullable | Subscription expiry timestamp. |
| `created_at` | `timestamptz` | Default `now()` | Record creation timestamp. |
| `updated_at` | `timestamptz` | Default `now()` | Last license update timestamp. |
