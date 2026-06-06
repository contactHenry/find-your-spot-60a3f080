# Pivot to Listoria Bookings

A Booking.com-inspired platform for **Stays, Flights, and Restaurants** — keeping the Listoria editorial palette and Bodoni typography. Full search → results → details → guest info → confirmation flow, backed by seeded data in Lovable Cloud.

## 1. Information architecture

```text
/                       Home — vertical tabs (Stays | Flights | Restaurants) + unified search hero
/stays/search           Map + results list, filters (price, stars, rating, amenities)
/stays/:id              Property page → room selection → Reserve
/flights/search         Outbound/return results, sort by price/duration/stops
/flights/:id            Fare details → Select
/restaurants/search     Time-slot grid, cuisine + party-size filters
/restaurants/:id        Restaurant page → pick time slot → Reserve
/checkout/:bookingId    Guest details + (mock) payment
/confirmation/:id       Booking summary + reference number
/bookings               "My trips" — auth-gated list
```

Persistent two-tier navy header (kept from current build), but the lower tier becomes vertical tabs that swap the search form.

## 2. Database (new schema)

Replace listings-centric tables with booking-domain tables. Old tables (`listings`, `categories`, `favorites`, `reviews`) will be dropped — the user confirmed seeded mock data, so no preservation needed.

- `hotels` — name, city, country, address, lat/lng, star_rating, review_score, review_count, image_url, gallery (jsonb), amenities (text[]), description
- `hotel_rooms` — hotel_id, name, bed_type, max_guests, price_per_night, refundable, breakfast_included
- `flights` — airline, flight_number, origin (IATA), destination, depart_at, arrive_at, duration_min, stops, cabin, price, seats_available
- `restaurants` — name, city, cuisine, price_range, image_url, review_score, review_count, description, lat/lng
- `restaurant_slots` — restaurant_id, slot_at, party_size_max, available
- `bookings` — user_id, type ('stay'|'flight'|'restaurant'), reference, status, total_price, currency, details (jsonb — captures room/fare/slot snapshot), guest_info (jsonb), created_at

RLS: all inventory tables publicly readable; `bookings` scoped to `auth.uid() = user_id`. GRANTs per Lovable Cloud rules.

## 3. Seed data

~24 hotels across 8 cities, ~40 flights on common routes (JFK↔LHR, LAX↔NRT, etc.), ~20 restaurants with 7 days × 6 time slots each. Realistic names, specific $ prices — no placeholders.

## 4. Components to build

- `VerticalTabs` — Stays / Flights / Restaurants switcher
- `SearchHero` with three search forms:
  - Stays: destination, check-in, check-out, guests/rooms
  - Flights: trip type, from, to, depart, return, passengers, cabin
  - Restaurants: location, date, time, party size
- Results: `HotelCard`, `FlightCard`, `RestaurantCard` + filter sidebar
- Detail pages with gallery, amenities, room/fare/slot picker
- `CheckoutForm` (guest info, mock payment fields) + `ConfirmationPage`
- `MyBookings` list (auth-gated)

## 5. Components to retire

`CategoryGrid`, `CategoryResults`, `MealSection`, `OffersStrip`, `ListingCard`, `Listings`, `ListingDetail` — replaced by vertical-specific equivalents.

## 6. Visual system

Keep: Bodoni Moda everywhere, warm white #FAF9F6, midnight #1A1A1A, terracotta accent #C17A5F, sage, deep navy header. Booking.com-style density (compact cards, clear price emphasis, prominent CTA), but CTAs use terracotta instead of Booking's signature blue/yellow.

## 7. Build order

1. Migration: drop old tables, create new schema with RLS + GRANTs
2. Seed mock inventory (hotels, rooms, flights, restaurants, slots)
3. Home: vertical tabs + three search forms + hero
4. Stays flow end-to-end (search → details → checkout → confirmation)
5. Flights flow end-to-end
6. Restaurants flow end-to-end
7. `/bookings` page + header link, auth-gate checkout
8. Polish: empty states, loading skeletons, responsive pass

## Technical notes

- Mock payment: a "Pay $X" button that writes a `bookings` row with status `confirmed` and a generated reference like `LST-7F3A2B`. No real Stripe.
- Flight search filters by origin/destination IATA + date; no live API.
- Restaurant time slots queried by date range; booking consumes one slot (`available = false`).
- Memory updates: replace listings-era memories with booking-era ones (search bar contents, card designs, homepage sections) after build.

## Out of scope (for this pass)

Real payments, real inventory APIs, multi-room/multi-passenger split pricing, loyalty program, reviews/ratings write flow, host/admin dashboards.

Approve and I'll start with the migration.