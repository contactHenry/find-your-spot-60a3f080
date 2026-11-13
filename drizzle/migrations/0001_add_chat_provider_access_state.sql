CREATE TABLE public.ai_provider_access_state (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  blocked boolean NOT NULL DEFAULT false,
  http_status integer,
  reason text,
  blocked_at timestamptz,
  CONSTRAINT ai_provider_access_state_status_valid CHECK (http_status IS NULL OR http_status BETWEEN 400 AND 599)
);
GRANT ALL ON public.ai_provider_access_state TO service_role;
ALTER TABLE public.ai_provider_access_state ENABLE ROW LEVEL SECURITY;