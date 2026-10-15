# Project rules
- Hero background videos use CDN asset pointers and a local poster fallback; keep media out of the repository and preserve search-bar clearance.
- Hero video playback starts muted, offers explicit sound and pause controls, and respects reduced-motion preferences to preserve accessible browsing.
- UI is a modern take on the Figma "Scenario 3" design: navy #002757 (primary), signal yellow #FCBA03 (accent/CTAs), ink blue #2B3E9B (link/eyebrows), rating chip #050426. Bricolage Grotesque for headings, Plus Jakarta Sans for everything else; no other fonts. Tokens live in src/index.css; use them instead of hex values so every page stays on-brand.
- Spacing and shape: wrap pages in `.page-container`, give home sections `.section` (py-14/md:py-20), start inner pages with <PageHeader>, and use <SectionHeading> (eyebrow + title + subtitle). Cards and panels are rounded-3xl (`.surface`), buttons are pill-shaped (`.btn-primary`, `.btn-accent`, `.btn-outline`), inputs use `.field`/`.field-label`.
- Forms write to real tables (newsletter_subscribers, contact_messages, property_submissions, reviews) behind row-level security; never simulate a send or promise response times the team hasn't committed to.
- Search, filters, sort and view (grid/list/map) live in the /search URL so results are shareable; home sections link into it rather than filtering inline.
- Review counts come from the reviews table (reviews(count) embed); never hardcode social proof.
