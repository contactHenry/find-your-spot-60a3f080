CREATE TABLE public.listing_info_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listing_info_requests_listing_id_idx ON public.listing_info_requests (listing_id);
CREATE INDEX listing_info_requests_user_created_idx ON public.listing_info_requests (user_id, created_at DESC);
CREATE INDEX listing_info_requests_email_created_idx ON public.listing_info_requests (email, created_at DESC);
CREATE INDEX listing_info_requests_created_idx ON public.listing_info_requests (created_at DESC);
GRANT SELECT ON public.listing_info_requests TO authenticated;
GRANT ALL ON public.listing_info_requests TO service_role;
ALTER TABLE public.listing_info_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read listing info requests" ON public.listing_info_requests
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.mcp_rate_counters (
  bucket text NOT NULL,
  window_start timestamptz NOT NULL,
  hits integer NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket, window_start)
);
GRANT ALL ON public.mcp_rate_counters TO service_role;
ALTER TABLE public.mcp_rate_counters ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.mcp_rate_limit_hit()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_window timestamptz := date_trunc('minute', now());
  v_hits integer;
BEGIN
  IF v_user IS NULL THEN
    RETURN false;
  END IF;
  IF random() < 0.05 THEN
    DELETE FROM public.mcp_rate_counters WHERE window_start < now() - interval '10 minutes';
  END IF;
  INSERT INTO public.mcp_rate_counters (bucket, window_start, hits)
  VALUES ('global', v_window, 1)
  ON CONFLICT (bucket, window_start) DO UPDATE SET hits = public.mcp_rate_counters.hits + 1
  RETURNING hits INTO v_hits;
  IF v_hits > 600 THEN
    RETURN false;
  END IF;
  INSERT INTO public.mcp_rate_counters (bucket, window_start, hits)
  VALUES ('user:' || v_user::text, v_window, 1)
  ON CONFLICT (bucket, window_start) DO UPDATE SET hits = public.mcp_rate_counters.hits + 1
  RETURNING hits INTO v_hits;
  RETURN v_hits <= 30;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.mcp_rate_limit_hit() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mcp_rate_limit_hit() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.submit_listing_info_request(p_listing_id uuid, p_name text, p_email text, p_message text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_name text := btrim(coalesce(p_name, ''));
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_message text := btrim(coalesce(p_message, ''));
  v_title text;
BEGIN
  IF v_user IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_signed_in');
  END IF;
  IF char_length(v_name) < 2 OR char_length(v_name) > 80 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_name');
  END IF;
  IF char_length(v_email) > 254 OR v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_email');
  END IF;
  IF char_length(v_message) < 10 OR char_length(v_message) > 500 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_message');
  END IF;
  SELECT title INTO v_title FROM public.listings WHERE id = p_listing_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'listing_not_found');
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('listing_info_requests'));
  IF EXISTS (
    SELECT 1 FROM public.listing_info_requests
    WHERE listing_id = p_listing_id AND (user_id = v_user OR email = v_email)
      AND created_at > now() - interval '24 hours'
  ) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'already_requested_today');
  END IF;
  IF (SELECT count(*) FROM public.listing_info_requests
      WHERE (user_id = v_user OR email = v_email) AND created_at > now() - interval '24 hours') >= 3 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'daily_limit_reached');
  END IF;
  IF (SELECT count(*) FROM public.listing_info_requests WHERE created_at > now() - interval '1 hour') >= 60 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'site_busy');
  END IF;
  INSERT INTO public.listing_info_requests (listing_id, user_id, name, email, message)
  VALUES (p_listing_id, v_user, v_name, v_email, v_message);
  RETURN jsonb_build_object('ok', true, 'listing_title', v_title);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.submit_listing_info_request(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_listing_info_request(uuid, text, text, text) TO authenticated, service_role;