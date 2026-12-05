-- Migration: Add protocol_notes column to profiles table
-- Fixes error when saving qualitative protocol guidelines during macro target assignment

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS protocol_notes TEXT;
