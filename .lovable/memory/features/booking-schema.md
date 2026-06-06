---
name: Booking schema
description: Database tables backing the booking platform
type: feature
---
Tables (all in public):
- `hotels` — name, city, country, address, lat/lng, star_rating, review_score, review_count, image_url, gallery (jsonb), amenities (text[]), description
- `hotel_rooms` — hotel_id FK, name, bed_type, max_guests, price_per_night, refundable, breakfast_included
- `flights` — airline, flight_number, origin/destination IATA + city, depart_at, arrive_at, duration_min, stops, cabin, price, seats_available
- `restaurants` — name, city, cuisine, price_range, image_url, review_score, review_count, description, address, lat/lng
- `restaurant_slots` — restaurant_id FK, slot_at, party_size_max, available (booking flips to false)
- `bookings` — user_id, type ('stay'|'flight'|'restaurant'), reference (LST-XXXXXX), status, total_price, currency, details (jsonb snapshot), guest_info (jsonb)

RLS: inventory tables are publicly readable. `bookings` scoped to `auth.uid() = user_id`. `restaurant_slots` UPDATE allowed only by authenticated users transitioning `available true → false`.
