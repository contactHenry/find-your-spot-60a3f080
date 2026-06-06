---
name: Booking flow
description: How a booking is created and confirmed end-to-end
type: feature
---
Pattern across all three verticals (Stays, Flights, Restaurants):

1. Search form on home or `/<vertical>/search` posts query params to the search page.
2. Search page queries Supabase, filters/sorts client-side.
3. Detail page (`/stays/:id`, `/flights/:id`, `/restaurants/:id`) shows full info + a selection (room / fare / time slot).
4. "Reserve" / "Continue" writes a `pending_booking` payload to `sessionStorage` with shape `{ type, label, sub, total, details }`, then navigates to `/checkout`.
5. `/checkout` auth-gates via `useAuth` (redirects to `/auth?redirect=/checkout`). Collects guest info + demo card, generates `LST-XXXXXX` reference, inserts row into `bookings`. For restaurants, also flips the slot to `available=false`.
6. Navigates to `/confirmation/:id`, which renders the saved row.
7. `/bookings` lists the signed-in user's bookings (RLS-scoped).

Mock payments only — no Stripe.
