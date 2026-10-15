-- Newsletter sign-ups, "List your property" submissions and contact messages, plus a fix for the
-- review insert policy that 20260608113432 re-opened to any authenticated user.
-- Written to be idempotent so it is safe to re-run.

-- 1) Newsletter subscribers: anyone may subscribe; nobody can read the list from the client.
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'footer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT newsletter_email_format CHECK (char_length(email) <= 254 AND email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  CONSTRAINT newsletter_source_length CHECK (char_length(source) <= 40)
);
CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscribers_email_key ON public.newsletter_subscribers (lower(email));
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can subscribe to the newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe to the newsletter"
  ON public.newsletter_subscribers FOR INSERT TO anon, authenticated
  WITH CHECK (true);
REVOKE SELECT, UPDATE, DELETE ON public.newsletter_subscribers FROM anon, authenticated;
GRANT INSERT ON public.newsletter_subscribers TO anon, authenticated;

-- 2) Property submissions: signed-in owners submit for review and can see their own.
CREATE TABLE IF NOT EXISTS public.property_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  category_id UUID REFERENCES public.categories(id),
  location TEXT NOT NULL,
  starting_price TEXT,
  website TEXT,
  phone TEXT,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT property_business_name_length CHECK (char_length(business_name) BETWEEN 2 AND 120),
  CONSTRAINT property_location_length CHECK (char_length(location) BETWEEN 2 AND 120),
  CONSTRAINT property_price_length CHECK (starting_price IS NULL OR char_length(starting_price) <= 20),
  CONSTRAINT property_website_length CHECK (website IS NULL OR char_length(website) <= 300),
  CONSTRAINT property_phone_length CHECK (phone IS NULL OR char_length(phone) <= 40),
  CONSTRAINT property_description_length CHECK (char_length(description) BETWEEN 20 AND 1000),
  CONSTRAINT property_status_values CHECK (status IN ('pending', 'approved', 'rejected'))
);
CREATE INDEX IF NOT EXISTS property_submissions_user_idx ON public.property_submissions (user_id, created_at DESC);
ALTER TABLE public.property_submissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owners submit their own properties" ON public.property_submissions;
CREATE POLICY "Owners submit their own properties"
  ON public.property_submissions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND status = 'pending');
DROP POLICY IF EXISTS "Owners view their own submissions" ON public.property_submissions;
CREATE POLICY "Owners view their own submissions"
  ON public.property_submissions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
REVOKE UPDATE, DELETE ON public.property_submissions FROM anon, authenticated;
REVOKE ALL ON public.property_submissions FROM anon;
GRANT SELECT, INSERT ON public.property_submissions TO authenticated;

-- 3) Contact messages (help, privacy requests, press, careers): write-only from the client.
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT 'general',
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT contact_name_length CHECK (char_length(name) BETWEEN 1 AND 120),
  CONSTRAINT contact_email_format CHECK (char_length(email) <= 254 AND email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  CONSTRAINT contact_topic_values CHECK (topic IN ('general', 'listing', 'privacy', 'press', 'careers', 'partnerships')),
  CONSTRAINT contact_message_length CHECK (char_length(message) BETWEEN 10 AND 2000)
);
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can send a contact message" ON public.contact_messages;
CREATE POLICY "Anyone can send a contact message"
  ON public.contact_messages FOR INSERT TO anon, authenticated
  WITH CHECK (user_id IS NULL OR user_id = auth.uid());
REVOKE SELECT, UPDATE, DELETE ON public.contact_messages FROM anon, authenticated;
GRANT INSERT ON public.contact_messages TO anon, authenticated;

-- 4) Reviews: only post as your own profile (restores the 20260518 fix).
DROP POLICY IF EXISTS "Authenticated users can insert reviews" ON public.reviews;
DROP POLICY IF EXISTS "Users insert own reviews" ON public.reviews;
CREATE POLICY "Users insert own reviews"
  ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (user_id IN (SELECT id FROM public.profiles WHERE profiles.user_id = auth.uid()));
