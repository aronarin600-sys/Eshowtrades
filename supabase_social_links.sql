-- Eshow Trades: social media links on/off (safe to run more than once)
-- Admin Portal → Settings & SQL Guide → "Social Media Links": tick a platform to show it on the website.
-- Unticked platforms are hidden from visitors. Starts with everything hidden.
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS social_links JSONB NOT NULL DEFAULT '{}'::jsonb;
NOTIFY pgrst, 'reload schema';
SELECT 'Social media links switch ready (all hidden until you tick them)' AS result;
