
DROP POLICY IF EXISTS "Anyone can claim a slot" ON public.restaurant_slots;
REVOKE UPDATE ON public.restaurant_slots FROM anon;
CREATE POLICY "Authenticated users can claim a slot"
  ON public.restaurant_slots
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);
