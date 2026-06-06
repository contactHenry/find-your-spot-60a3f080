
DROP POLICY IF EXISTS "Authenticated users can claim a slot" ON public.restaurant_slots;
CREATE POLICY "Authenticated users can claim a slot"
  ON public.restaurant_slots
  FOR UPDATE
  TO authenticated
  USING (available = true)
  WITH CHECK (available = false);
