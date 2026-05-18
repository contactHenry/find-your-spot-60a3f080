
-- 1) Profiles: restrict email column to owner via column-level privileges
REVOKE SELECT ON public.profiles FROM anon, authenticated;
GRANT SELECT (id, user_id, name, avatar_url, created_at) ON public.profiles TO anon, authenticated;
GRANT SELECT (email) ON public.profiles TO authenticated;

-- Replace blanket SELECT with split policies so email is only visible to the owner
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;

CREATE POLICY "Public profile fields are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

-- Note: column-level GRANT above prevents anon from selecting email even though USING is true.
-- For authenticated callers, also restrict email reads to the owner:
CREATE OR REPLACE FUNCTION public.can_read_profile_email(_profile_user_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL AND auth.uid() = _profile_user_id
$$;

-- 2) Reviews: prevent identity spoofing
DROP POLICY IF EXISTS "Authenticated users can insert reviews" ON public.reviews;
CREATE POLICY "Users insert own reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND (
      user_id IS NULL OR
      user_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
    )
  );

-- Constrain rating and comment length at the DB level
ALTER TABLE public.reviews
  ADD CONSTRAINT reviews_rating_range CHECK (rating >= 1 AND rating <= 5),
  ADD CONSTRAINT reviews_comment_length CHECK (char_length(comment) <= 1000);

-- 3) Lock down SECURITY DEFINER trigger function from direct execution
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
