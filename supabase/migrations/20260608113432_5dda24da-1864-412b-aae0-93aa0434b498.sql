
-- Categories
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  icon TEXT NOT NULL
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Categories are viewable by everyone" ON public.categories;
CREATE POLICY "Categories are viewable by everyone" ON public.categories FOR SELECT USING (true);

-- Listings
CREATE TABLE IF NOT EXISTS public.listings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category_id UUID NOT NULL REFERENCES public.categories(id),
  price_range TEXT NOT NULL DEFAULT '$',
  rating NUMERIC(3,1) NOT NULL DEFAULT 0,
  location TEXT NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
GRANT SELECT ON public.listings TO anon, authenticated;
GRANT ALL ON public.listings TO service_role;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Listings are viewable by everyone" ON public.listings;
CREATE POLICY "Listings are viewable by everyone" ON public.listings FOR SELECT USING (true);

-- Reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id),
  rating NUMERIC(2,1) NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
GRANT SELECT ON public.reviews TO anon, authenticated;
GRANT INSERT ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Reviews are viewable by everyone" ON public.reviews;
CREATE POLICY "Reviews are viewable by everyone" ON public.reviews FOR SELECT USING (true);
DROP POLICY IF EXISTS "Authenticated users can insert reviews" ON public.reviews;
CREATE POLICY "Authenticated users can insert reviews" ON public.reviews FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Favorites
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, listing_id)
);
GRANT SELECT, INSERT, DELETE ON public.favorites TO authenticated;
GRANT ALL ON public.favorites TO service_role;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own favorites" ON public.favorites;
CREATE POLICY "Users can view their own favorites" ON public.favorites FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert their own favorites" ON public.favorites;
CREATE POLICY "Users can insert their own favorites" ON public.favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete their own favorites" ON public.favorites;
CREATE POLICY "Users can delete their own favorites" ON public.favorites FOR DELETE USING (auth.uid() = user_id);

-- Seed categories with stable UUIDs (matching prior data)
INSERT INTO public.categories (id, name, icon) VALUES
  ('a1111111-1111-1111-1111-111111111111', 'Restaurants', 'utensils'),
  ('a2222222-2222-2222-2222-222222222222', 'Coffee & Cafés', 'coffee'),
  ('a3333333-3333-3333-3333-333333333333', 'Fitness & Wellness', 'dumbbell'),
  ('a4444444-4444-4444-4444-444444444444', 'Home Services', 'wrench'),
  ('a5555555-5555-5555-5555-555555555555', 'Beauty & Spa', 'sparkles')
ON CONFLICT (id) DO NOTHING;

-- Seed listings
INSERT INTO public.listings (category_id, title, description, location, price_range, rating, image_url) VALUES
('a1111111-1111-1111-1111-111111111111', 'Maison Laurent', 'Refined French bistro with seasonal tasting menus and a deep cellar.', 'West Village, NY', '$180', 4.8, 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600&h=400&fit=crop'),
('a1111111-1111-1111-1111-111111111111', 'Tavola Rustica', 'Wood-fired Neapolitan pizza and house-made pasta in a candlelit room.', 'North End, Boston', '$65', 4.6, 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600&h=400&fit=crop'),
('a1111111-1111-1111-1111-111111111111', 'Blue Harbor Oyster Bar', 'East-coast oysters, crudo and chilled seafood towers by the water.', 'Charleston, SC', '$95', 4.7, 'https://images.unsplash.com/photo-1592861956120-e524fc739696?w=600&h=400&fit=crop'),
('a2222222-2222-2222-2222-222222222222', 'Foundry Coffee Works', 'Single-origin pour-overs in a converted print foundry.', 'Greenpoint, Brooklyn', '$9', 4.5, 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=600&h=400&fit=crop'),
('a2222222-2222-2222-2222-222222222222', 'Cedar & Crema', 'Slow bar specialty coffee with house pastries and oat lattes.', 'Pearl District, Portland', '$11', 4.6, 'https://images.unsplash.com/photo-1525610553991-2bede1a236e2?w=600&h=400&fit=crop'),
('a2222222-2222-2222-2222-222222222222', 'Atelier Espresso', 'Minimalist Scandinavian café with naturally processed beans.', 'Wicker Park, Chicago', '$10', 4.4, 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=600&h=400&fit=crop'),
('a2222222-2222-2222-2222-222222222222', 'Marble & Bean', 'Marble counters, flat whites, and seasonal cortados.', 'South Beach, Miami', '$13', 4.5, 'https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?w=600&h=400&fit=crop'),
('a3333333-3333-3333-3333-333333333333', 'Lumen Pilates Studio', 'Boutique reformer pilates with small-group classical sessions.', 'Tribeca, Manhattan', '$55', 4.7, 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&h=400&fit=crop'),
('a3333333-3333-3333-3333-333333333333', 'Rivet Climbing Gym', 'Bouldering and lead climbing with coached technique nights.', 'Boulder, CO', '$32', 4.6, 'https://images.unsplash.com/photo-1522163182402-834f871fd851?w=600&h=400&fit=crop'),
('a3333333-3333-3333-3333-333333333333', 'Stride Run Club', 'Coach-led tempo and trail runs leaving from a community café.', 'Highlands, Denver', '$20', 4.5, 'https://images.unsplash.com/photo-1486218119243-13883505764c?w=600&h=400&fit=crop'),
('a3333333-3333-3333-3333-333333333333', 'Cascade Float & Sauna', 'Infrared saunas, float tanks and contrast cold plunges.', 'Bend, OR', '$80', 4.6, 'https://images.unsplash.com/photo-1583416750470-965b2707b355?w=600&h=400&fit=crop'),
('a4444444-4444-4444-4444-444444444444', 'Heritage Painting Co.', 'Interior and exterior repaints with low-VOC finishes.', 'Minneapolis, MN', '$85', 4.5, 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=600&h=400&fit=crop'),
('a4444444-4444-4444-4444-444444444444', 'Northside HVAC Experts', 'Heating, cooling and indoor air quality, same-day service.', 'Columbus, OH', '$110', 4.4, 'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=600&h=400&fit=crop'),
('a4444444-4444-4444-4444-444444444444', 'Hearth Roofing & Gutters', 'Asphalt, metal and tile roof replacement with 25-year warranty.', 'Raleigh, NC', '$240', 4.6, 'https://images.unsplash.com/photo-1632759145355-8b8f3ab1c5e2?w=600&h=400&fit=crop'),
('a4444444-4444-4444-4444-444444444444', 'Oakline Carpentry', 'Custom built-ins, trim and finish carpentry by master craftsmen.', 'Burlington, VT', '$130', 4.7, 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600&h=400&fit=crop'),
('a5555555-5555-5555-5555-555555555555', 'Velvet Brow Studio', 'Custom brow shaping, lamination and tinting.', 'Buckhead, Atlanta', '$60', 4.6, 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=400&fit=crop'),
('a5555555-5555-5555-5555-555555555555', 'Maison Coiffure', 'Editorial cuts and balayage by senior stylists.', 'River North, Chicago', '$140', 4.7, 'https://images.unsplash.com/photo-1560869713-7d0a29430803?w=600&h=400&fit=crop'),
('a5555555-5555-5555-5555-555555555555', 'Aura Skin Clinic', 'Medical-grade facials, peels and microneedling.', 'Pacific Heights, SF', '$210', 4.8, 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=400&fit=crop'),
('a5555555-5555-5555-5555-555555555555', 'Onsen Bathhouse', 'Japanese-style soaking baths, steam and silk-glove scrubs.', 'Pearl District, Portland', '$120', 4.7, 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&h=400&fit=crop'),
('a5555555-5555-5555-5555-555555555555', 'Glow Lash Lounge', 'Classic, hybrid and volume lash extensions in a calm setting.', 'South Congress, Austin', '$95', 4.5, 'https://images.unsplash.com/photo-1583001931096-959e9a1a6223?w=600&h=400&fit=crop');
