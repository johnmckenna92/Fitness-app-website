-- Migration: Add credentials and certification_links columns to profiles table
-- Independent coaches can manage their public-facing bio, credentials, and certification links

ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS credentials TEXT[] DEFAULT '{}'::TEXT[],
ADD COLUMN IF NOT EXISTS certification_links JSONB DEFAULT '[]'::JSONB;
