-- Switch get_my_email to SECURITY INVOKER and lock down EXECUTE
CREATE OR REPLACE FUNCTION public.get_my_email()
 RETURNS text
 LANGUAGE sql
 STABLE
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
  SELECT email FROM public.profiles WHERE user_id = auth.uid() LIMIT 1
$function$;

REVOKE EXECUTE ON FUNCTION public.get_my_email() FROM PUBLIC, anon, authenticated;