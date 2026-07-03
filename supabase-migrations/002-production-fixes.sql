-- Migration: 002-production-fixes.sql
-- Safely add missing columns to generation_jobs table for step-by-step Netlify processing

ALTER TABLE public.generation_jobs ADD COLUMN IF NOT EXISTS job_step text;
ALTER TABLE public.generation_jobs ADD COLUMN IF NOT EXISTS progress_percent integer DEFAULT 0;
ALTER TABLE public.generation_jobs ADD COLUMN IF NOT EXISTS current_page_number integer;
ALTER TABLE public.generation_jobs ADD COLUMN IF NOT EXISTS retry_count integer DEFAULT 0;
