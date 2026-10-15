-- Admin moderation for business applications, plus photo uploads for them.
-- Idempotent so it is safe to re-run.

-- 1) Roles. Kept in their own table so a user can never grant themselves a role.
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read their own roles" ON public.user_roles;
CREATE POLICY "Users read their own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid());
REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM anon, authenticated;
GRANT SELECT ON public.user_roles TO authenticated;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated;

-- 2) Applications: photo, review metadata, link to the published listing.
ALTER TABLE public.property_submissions
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
DO $$ BEGIN
  ALTER TABLE public.property_submissions
    ADD CONSTRAINT property_image_url_length CHECK (image_url IS NULL OR char_length(image_url) <= 500);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 3) Admins can read everything submitted through the site.
DROP POLICY IF EXISTS "Admins view all submissions" ON public.property_submissions;
CREATE POLICY "Admins view all submissions"
  ON public.property_submissions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins read contact messages" ON public.contact_messages;
CREATE POLICY "Admins read contact messages"
  ON public.contact_messages FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
GRANT SELECT ON public.contact_messages TO authenticated;

DROP POLICY IF EXISTS "Admins read newsletter subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Admins read newsletter subscribers"
  ON public.newsletter_subscribers FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
GRANT SELECT ON public.newsletter_subscribers TO authenticated;

-- 4) Moderation actions run server-side so publishing a listing and marking the
--    application approved happen together, and only for admins.
CREATE OR REPLACE FUNCTION public.approve_submission(_submission_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  sub public.property_submissions%ROWTYPE;
  new_listing_id UUID;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can approve applications' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO sub FROM public.property_submissions WHERE id = _submission_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found' USING ERRCODE = 'P0002';
  END IF;
  IF sub.status <> 'pending' THEN
    RAISE EXCEPTION 'Application has already been reviewed' USING ERRCODE = '22023';
  END IF;
  IF sub.category_id IS NULL OR sub.image_url IS NULL THEN
    RAISE EXCEPTION 'Application needs a category and a photo before it can be published' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.listings (title, description, category_id, price_range, rating, location, image_url)
  VALUES (sub.business_name, sub.description, sub.category_id, COALESCE(NULLIF(sub.starting_price, ''), '$'), 0, sub.location, sub.image_url)
  RETURNING id INTO new_listing_id;

  UPDATE public.property_submissions
    SET status = 'approved', listing_id = new_listing_id, reviewed_at = now()
    WHERE id = _submission_id;

  RETURN new_listing_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.reject_submission(_submission_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can reject applications' USING ERRCODE = '42501';
  END IF;
  UPDATE public.property_submissions
    SET status = 'rejected', reviewed_at = now()
    WHERE id = _submission_id AND status = 'pending';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found or already reviewed' USING ERRCODE = 'P0002';
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.approve_submission(UUID) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.reject_submission(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_submission(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reject_submission(UUID) TO authenticated;

-- 5) Photo storage: public read via URL, owners upload/delete inside their own folder.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('listing-photos', 'listing-photos', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE
  SET public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Owners upload listing photos" ON storage.objects;
CREATE POLICY "Owners upload listing photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'listing-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Owners delete listing photos" ON storage.objects;
CREATE POLICY "Owners delete listing photos"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'listing-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
