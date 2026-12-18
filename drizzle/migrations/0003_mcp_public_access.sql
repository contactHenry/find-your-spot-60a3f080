ALTER TABLE public.listing_info_requests ALTER COLUMN user_id DROP NOT NULL;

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
  IF v_user IS NULL THEN
    RETURN true;
  END IF;
  INSERT INTO public.mcp_rate_counters (bucket, window_start, hits)
  VALUES ('user:' || v_user::text, v_window, 1)
  ON CONFLICT (bucket, window_start) DO UPDATE SET hits = public.mcp_rate_counters.hits + 1
  RETURNING hits INTO v_hits;
  RETURN v_hits <= 30;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.mcp_rate_limit_hit() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.mcp_rate_limit_hit() TO anon, authenticated, service_role;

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
    WHERE listing_id = p_listing_id AND (email = v_email OR (v_user IS NOT NULL AND user_id = v_user))
      AND created_at > now() - interval '24 hours'
  ) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'already_requested_today');
  END IF;
  IF (SELECT count(*) FROM public.listing_info_requests
      WHERE (email = v_email OR (v_user IS NOT NULL AND user_id = v_user))
        AND created_at > now() - interval '24 hours') >= 3 THEN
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
REVOKE EXECUTE ON FUNCTION public.submit_listing_info_request(uuid, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_listing_info_request(uuid, text, text, text) TO anon, authenticated, service_role;