---
name: Search hero
description: Vertical tabs and search forms on the hero
type: design
---
Hero is dark `bg-primary` (espresso). Pill tabs row above the search form:
- `SearchTabs` component with Stays / Flights / Restaurants.
- Active tab = `bg-primary-foreground text-primary`; inactive = outlined.
- Below tabs renders one of three forms from `src/components/search/`:
  - `StaysSearch`: destination (datalist of CITIES), check-in, check-out, guests
  - `FlightsSearch`: cabin selector + from/to (AIRPORTS), depart/return, pax
  - `RestaurantsSearch`: city, date, time, party size

All three forms share the same visual style: white card, border-2 border-accent, segmented columns separated by `border-r`, accent-coloured Search button on the right.

Same `SearchTabs` + forms reused at the top of each search results page (without the tabs row, just the relevant form) for re-querying.
