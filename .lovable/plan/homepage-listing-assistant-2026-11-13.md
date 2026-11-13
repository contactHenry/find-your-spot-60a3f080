# Homepage listing assistant

## What to build
- Add one temporary, streaming chat to the homepage. Messages exist only in the current page session and clear with “New chat”; no conversation history is saved or tied to an account.
- Let visitors ask platform questions, browse categories, and search public listings by service, category, keyword, and named location. Return real matches with links to their listing pages and shareable search results.
- Offer “Find near me” as an explicit action. Use browser location only after the visitor requests it, only for that search, and describe results as approximate because the platform’s map coordinates are city/neighborhood centroids.
- Explain listing eligibility and application requirements based on the existing listing flow. Be clear that Listoria currently helps people discover places; do not promise in-app reservations, checkout, payment collection, or availability.
- Place the assistant visibly on the homepage below the hero, styled with the existing Listoria palette, typography, flat editorial direction, and accessible controls.

## Technical approach
- Use a Supabase Edge Function as the server boundary for model calls and listing-search tools. Use the existing Lovable AI Gateway key and default Responses model; keep credentials and prompt server-side, stream responses, and query only publicly readable listing/category fields.
- Use AI Elements for the transcript, markdown messages, loading state, and prompt composer. Keep the message array in component memory only; do not add database tables, browser storage, or account history.
- Add small tests for nearby ordering and search-input validation, then verify the rendered homepage and a real chat request if the gateway permits it.

## Acceptance checks
- A user can ask for listings by category/location and receive current database results with working detail/search links.
- A user can explicitly request nearby results without an unsolicited location prompt; location data is not persisted.
- The assistant answers listing-application requirements and accurately distinguishes listing discovery from booking/payment functionality.
- Reloading or starting a new chat does not restore the previous transcript.
