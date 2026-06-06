
-- Drop old listings-era tables
DROP TABLE IF EXISTS public.favorites CASCADE;
DROP TABLE IF EXISTS public.reviews CASCADE;
DROP TABLE IF EXISTS public.listings CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;

-- ============ HOTELS ============
CREATE TABLE public.hotels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  city text NOT NULL,
  country text NOT NULL,
  address text NOT NULL,
  lat numeric NOT NULL DEFAULT 0,
  lng numeric NOT NULL DEFAULT 0,
  star_rating int NOT NULL DEFAULT 3,
  review_score numeric NOT NULL DEFAULT 0,
  review_count int NOT NULL DEFAULT 0,
  image_url text NOT NULL,
  gallery jsonb NOT NULL DEFAULT '[]'::jsonb,
  amenities text[] NOT NULL DEFAULT '{}',
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.hotels TO anon, authenticated;
GRANT ALL ON public.hotels TO service_role;
ALTER TABLE public.hotels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Hotels viewable by everyone" ON public.hotels FOR SELECT USING (true);

CREATE TABLE public.hotel_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id uuid NOT NULL REFERENCES public.hotels(id) ON DELETE CASCADE,
  name text NOT NULL,
  bed_type text NOT NULL,
  max_guests int NOT NULL DEFAULT 2,
  price_per_night numeric NOT NULL,
  refundable boolean NOT NULL DEFAULT true,
  breakfast_included boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.hotel_rooms TO anon, authenticated;
GRANT ALL ON public.hotel_rooms TO service_role;
ALTER TABLE public.hotel_rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Hotel rooms viewable by everyone" ON public.hotel_rooms FOR SELECT USING (true);

-- ============ FLIGHTS ============
CREATE TABLE public.flights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  airline text NOT NULL,
  flight_number text NOT NULL,
  origin text NOT NULL,
  origin_city text NOT NULL,
  destination text NOT NULL,
  destination_city text NOT NULL,
  depart_at timestamptz NOT NULL,
  arrive_at timestamptz NOT NULL,
  duration_min int NOT NULL,
  stops int NOT NULL DEFAULT 0,
  cabin text NOT NULL DEFAULT 'economy',
  price numeric NOT NULL,
  seats_available int NOT NULL DEFAULT 30,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.flights TO anon, authenticated;
GRANT ALL ON public.flights TO service_role;
ALTER TABLE public.flights ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Flights viewable by everyone" ON public.flights FOR SELECT USING (true);

-- ============ RESTAURANTS ============
CREATE TABLE public.restaurants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  city text NOT NULL,
  cuisine text NOT NULL,
  price_range text NOT NULL DEFAULT '$$',
  image_url text NOT NULL,
  review_score numeric NOT NULL DEFAULT 0,
  review_count int NOT NULL DEFAULT 0,
  description text NOT NULL,
  address text NOT NULL DEFAULT '',
  lat numeric NOT NULL DEFAULT 0,
  lng numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.restaurants TO anon, authenticated;
GRANT ALL ON public.restaurants TO service_role;
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Restaurants viewable by everyone" ON public.restaurants FOR SELECT USING (true);

CREATE TABLE public.restaurant_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  slot_at timestamptz NOT NULL,
  party_size_max int NOT NULL DEFAULT 8,
  available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.restaurant_slots TO anon, authenticated;
GRANT ALL ON public.restaurant_slots TO service_role;
ALTER TABLE public.restaurant_slots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Slots viewable by everyone" ON public.restaurant_slots FOR SELECT USING (true);
CREATE POLICY "Anyone can claim a slot" ON public.restaurant_slots FOR UPDATE USING (true) WITH CHECK (true);

-- ============ BOOKINGS ============
CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  type text NOT NULL CHECK (type IN ('stay','flight','restaurant')),
  reference text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'confirmed',
  total_price numeric NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  guest_info jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own bookings" ON public.bookings FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own bookings" ON public.bookings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own bookings" ON public.bookings FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
