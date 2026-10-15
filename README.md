# LISTORIA

Build a modern directory/marketplace web app with a mobile-responsive layout.

Core requirements:

- Clean, premium SaaS-style UI

- Homepage with search and featured listings

- Authentication (optional but included)

Create the following database schema:

Users:

- id

- name

- email

- avatar_url

Listings:

- id

- title

- description

- category

- price_range (e.g. $, $$, $$$ or numeric)

- rating (number)

- location

- image_url

- created_at

Categories:

- id

- name

- icon

Reviews:

- id

- listing_id

- user_id

- rating

- comment

- created_at

Favorites:

- id

- user_id

- listing_id

UI requirements:

- Navbar with search bar

- Homepage sections:

  - Search hero section

  - Featured listings

  - Categories grid

- Listing cards should include:

  - Image

  - Title

  - Category

  - Rating

  - Location

  - Price range

Seed database with:

- 15–25 listings across 4–6 categories

- 5–10 users

- Each listing should have:

  - Ratings (3.5–5 range, varied)

  - 2–5 reviews

Use realistic names and data:

- Real business-style names

- Realistic locations, pricing, descriptions

Do not use placeholder text.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://find-your-spot.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/87f54d56-7b94-4a01-9a9c-ac6ebdb72da9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
