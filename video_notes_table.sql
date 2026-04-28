-- Video Notes Table for SumoAI Platform
-- Run this in your Supabase SQL editor

CREATE TABLE IF NOT EXISTS public.video_notes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  title text NOT NULL DEFAULT 'Bez názvu',
  url text DEFAULT '',
  summary text DEFAULT '',
  key_points jsonb DEFAULT '[]'::jsonb,
  tags jsonb DEFAULT '[]'::jsonb,
  full_analysis text DEFAULT '',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security
ALTER TABLE public.video_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notes" ON public.video_notes
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notes" ON public.video_notes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notes" ON public.video_notes
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notes" ON public.video_notes
  FOR DELETE USING (auth.uid() = user_id);

-- Index for fast user-based lookup
CREATE INDEX IF NOT EXISTS video_notes_user_id_idx ON public.video_notes(user_id);
CREATE INDEX IF NOT EXISTS video_notes_created_at_idx ON public.video_notes(created_at DESC);
