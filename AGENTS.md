# Project rules
- Hero background videos use CDN asset pointers and a local poster fallback; keep media out of the repository and preserve search-bar clearance.
- Hero video playback starts muted, offers explicit sound and pause controls, and respects reduced-motion preferences to preserve accessible browsing.- UI follows the Figma "Scenario 3" landing page: navy #002757 (primary), signal yellow #FCBA03 (accent/search frame), ink blue #2B3E9B (link/subtitles), rating chip #050426; Montserrat headings, Inter body, Roboto nav, Poppins footer. Tokens live in src/index.css; use them instead of hex values so every page stays on-brand.
- Search, filters, sort and view (grid/list/map) live in the /search URL so results are shareable; home sections link into it rather than filtering inline.
- Review counts come from the reviews table (reviews(count) embed); never hardcode social proof.
