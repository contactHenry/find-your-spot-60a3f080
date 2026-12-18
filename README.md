# LISTORIA

Listoria is a discovery directory of local places: search, categories, a map, favorites, reviews and business applications.

## Homepage assistant (TensorPass AI Connect)

The homepage chat runs on the visitor's own AI account (ChatGPT, Claude, Gemini and others) through the open source [TensorPass AI Connect SDK](https://github.com/tensorpass/aiconnect). Listoria pays nothing per answer and holds no AI provider key for this chat.

### How a question flows

1. The visitor opens the chat (`src/components/ListoriaAiConnectChat.tsx`, the SDK's `<aiconnect-chat variant="popup">` web component). The React package is not used because it needs React 19 and this app runs React 18.
2. The visitor connects their AI with the AI Wallet browser extension or the TensorPass app (or signs in to OpenRouter).
3. The visitor's AI model reads the tool list from the MCP server and calls tools from the page. Results go back to the model until it answers. No Listoria sign-in is involved.

### MCP server

- Source: `src/lib/mcp/` (one file per tool). The build generates `supabase/functions/mcp/index.ts`; never edit that file by hand.
- Address: `<backend address>/functions/v1/mcp` (see `mcpServerUrl()` in `src/lib/assistant-config.ts`).
- Access: public, no sign-in. Anyone on the internet can call the four tools. The three lookup tools return only data that is already public on the site. The server uses the public key only, so row-level security applies exactly as it does for an anonymous visitor; no admin key is used.
- Why the whole server is public: the MCP toolkit (`@lovable.dev/mcp-js`) applies sign-in to the entire server or not at all. Requiring sign-in for `request_listing_info` alone is not possible, and keeping sign-in for everything would block anonymous search. So `request_listing_info` is protected by the Approve card and the server-side limits below instead of an account. A saved request carries an account id only when one is known, which through this server is never.
- Browser access is limited to the published site and the project preview (`allowedOrigins` in `src/lib/mcp/index.ts`). Add a custom domain there if one is connected.
- Limits: 600 tool calls per minute site-wide (a simple database counter, not a hardened limiter; callers are anonymous, so there is no per-person call limit).

| Tool | Input | Result |
| --- | --- | --- |
| `search_listings` | `query` (max 100), `category` (max 80, optional), `location` (max 100, optional) | Up to 6 public listings, best rated first |
| `find_listings_near` | `place` name (3 to 100), `category` (optional). No coordinates. | Up to 6 listings within about 100 km of that place's centre, with rough distances |
| `get_listing_details` | `listing_id` (UUID) | Title, category, description, price range, rating, location |
| `request_listing_info` | `listing_id`, `name` (2 to 80), `email`, `message` (10 to 500) | Saves a request for the Listoria team. Writes data. |

`request_listing_info` is the only tool that changes data. The chat always shows a confirmation card (Approve or Decline) before it runs, using the SDK's approval policy (`ASSISTANT_APPROVAL`). The card is drawn by the page, so the server enforces its own limits too: one request per email address per listing per day, three per email address per day, and 60 site-wide per hour. Because callers are anonymous, the per-email limits can be sidestepped with a different address; the 60 per hour site-wide cap is the hard stop. Requests are stored in `listing_info_requests`, readable by admins only.

Search rules are shared with the original chat in `supabase/functions/_shared/listing-search.ts`.

### Run, deploy, switch

- Run locally with `npm run dev`. Tests: `npm test`.
- The MCP server goes live only when the app is published. Republish after every change in `src/lib/mcp/`.
- `ASSISTANT_MODE` in `src/lib/assistant-config.ts` chooses the chat: `"preview"` (new chat in previews, original chat on the published site), `"aiconnect"` (new chat everywhere) or `"legacy"` (original chat everywhere, the rollback). In a preview, `?assistant=legacy` or `?assistant=aiconnect` overrides it for testing.
- The original chat (`src/components/HomepageAssistant.tsx` and the `chat` function) is kept untouched for rollback.
- Theme: the `--aic-*` tokens on `aiconnect-chat` in `src/index.css`.
- Optional: put a TensorPass site key in `TENSORPASS_SITE_KEY` so visitors without the wallet get free answers.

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
