# Project Memory

## Core
Brand: Listoria — tagline "List Better. Live Better." Voice: editorial, sophisticated yet approachable.
**Product: Booking platform** (Booking.com-inspired) — Stays, Flights, Restaurants. Not a listings/discovery platform.
Lovable Cloud backend with RLS. Auth-gated checkout and My Trips.
Listoria editorial palette: warm cream bg, espresso primary, terracotta accent.
Fonts: Bodoni Moda used GLOBALLY for all text — matches the LISTORIA wordmark. Do not reintroduce Inter/Fraunces.
No placeholder text. Use realistic hotel/restaurant/airline names and specific dollar prices.
Mock payments only — bookings written to `bookings` table with generated `LST-XXXXXX` reference.

## Memories
- [Typography](mem://style/typography) — Bodoni Moda used everywhere per user request
- [Booking schema](mem://features/booking-schema) — Tables for hotels, hotel_rooms, flights, restaurants, restaurant_slots, bookings
- [Booking flow](mem://features/booking-flow) — Search → details → checkout → confirmation pattern via sessionStorage
- [Search hero](mem://features/search-hero) — Vertical tabs (Stays/Flights/Restaurants) swap three search forms
