-- Migration: Update profiles_account_status_check constraint & add deleted_at column
-- Allows CRM account statuses: active, pending, inactive, deleted, locked_trainer_revoked, pending_deletion

ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS deleted_at timestamp with time zone;

ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS profiles_account_status_check;

ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_account_status_check 
CHECK (account_status = ANY (ARRAY['active'::text, 'pending'::text, 'inactive'::text, 'deleted'::text, 'locked_trainer_revoked'::text, 'pending_deletion'::text]));
