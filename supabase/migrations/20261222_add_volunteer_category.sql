-- Add category column to volunteer_activities for multi-organization filtering
ALTER TABLE public.volunteer_activities
ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Other'
CHECK (category IN ('IEEE', 'ZeroPlastic', 'University', 'Other'));
