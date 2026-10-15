DROP POLICY IF EXISTS "Public profile fields are viewable by everyone" ON public.profiles;
CREATE POLICY "Users read their own profile" ON public.profiles FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
REVOKE SELECT ON public.profiles FROM anon, authenticated;
REVOKE SELECT (id, user_id, name, email, avatar_url, created_at) ON public.profiles FROM anon, authenticated;
GRANT SELECT (id, user_id, name, avatar_url, created_at) ON public.profiles TO authenticated;

-- Expose display fields only for identities already attached to public reviews.
CREATE OR REPLACE FUNCTION public.get_listing_reviewers(_listing_id uuid)
RETURNS TABLE (review_id uuid, name text, avatar_url text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT r.id, p.name, p.avatar_url
  FROM public.reviews r JOIN public.profiles p ON p.id = r.user_id
  WHERE r.listing_id = _listing_id;
$$;
REVOKE ALL ON FUNCTION public.get_listing_reviewers(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_listing_reviewers(uuid) TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Anyone can subscribe to the newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Valid newsletter subscriptions" ON public.newsletter_subscribers FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(email) BETWEEN 3 AND 254
  AND email = lower(btrim(email))
  AND email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  AND char_length(source) BETWEEN 1 AND 40
  AND source ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
);
REVOKE INSERT ON public.newsletter_subscribers FROM anon, authenticated;
GRANT INSERT (email, source) ON public.newsletter_subscribers TO anon, authenticated;
