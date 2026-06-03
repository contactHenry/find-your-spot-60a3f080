-- Revoke column-level SELECT on email from anon/authenticated so other users cannot read emails
REVOKE SELECT (email) ON public.profiles FROM anon;
REVOKE SELECT (email) ON public.profiles FROM authenticated;

-- Re-grant explicit SELECT on non-sensitive columns only
GRANT SELECT (id, user_id, name, avatar_url, created_at) ON public.profiles TO anon, authenticated;

-- Service role retains full access for backend code
GRANT SELECT ON public.profiles TO service_role;