# Move the homepage assistant to TensorPass AI Connect

## What I read first
The SDK README and docs (version 0.1.24), the current chat function and widget, the location helpers, and the access rules on listings, categories and contact messages. Everything below follows the SDK's documented options; nothing is guessed.

## Things that do not fit as asked (please read)

1. **The React package cannot be used here.** `@tensorpass/aiconnect-react` requires React 19; this app runs React 18. Upgrading React for the whole site is a separate, risky job. The SDK's documented alternative is the `<aiconnect-chat variant="popup">` web component from `@tensorpass/aiconnect-elements`, which has no React requirement. The plan uses that, installed from npm and loaded only on the homepage (about 294 KB gzipped, loaded on demand through the SDK's small loader).
2. **Visitors need their own AI.** Today anyone can chat instantly. With AI Connect, a visitor without the AI Wallet sees an install step and an OpenRouter sign-in. The only way to let newcomers ask straight away is a TensorPass **site key**, which gives 3 free answers per visitor per day. See "What I need from you".
3. **The MCP server does not need Node.js.** It runs as a Lovable Cloud function, built with Lovable's own MCP toolkit, which generates the function. Two consequences:
   - It only goes live when the app is published. Preview and the published site share one backend, so testing needs one publish.
   - Its tools may only use the public key, never the admin key. That is fine: listings and categories are already publicly readable.
4. **Rate limiting is home-made.** Lovable Cloud has no built-in rate limiter. The plan adds a simple counter in the database. It slows abuse but is not a hardened limiter, and it costs one small database write per tool call.
5. **Confirmation happens in the visitor's browser.** The SDK's approval card is shown by the page, so someone calling the endpoint directly can skip it. The server-side limits below are the real protection for the write tool.
6. **The chat's look is the SDK's.** Colours, font and corners can be themed; the layout, launcher shape and header are the SDK's own, so the recent navy-and-teal custom layout will not carry over exactly.
7. **Conversations are kept for the tab's visit.** The SDK stores the conversation in the browser tab until it closes or "New chat" is pressed. The current chat forgets on reload. Nothing is stored on our side either way.
8. **No "Find near me" button.** As you specified, nearby search takes a city or neighbourhood name, so the browser location prompt goes away in the new chat.

## 1. Front end

- Add `@tensorpass/aiconnect-elements` and a new `ListoriaAiConnectChat` component that renders `<aiconnect-chat variant="popup">` with:
  - `mcp` set to our MCP address (derived from the backend address, not hardcoded),
  - `system` built from the current SAFE_INSTRUCTIONS, moved to a shared file, with the coordinate wording replaced by "ask for a city or neighbourhood",
  - title "Listoria", a short intro, three suggestions, and plain tool labels ("Searching listings", "Finding places nearby", "Opening listing", "Sending your request"),
  - the approval policy from section 2, set through the element's `approval` property.
- Theme with the SDK's `--aic-*` tokens in `src/index.css`, mapped to the existing Listoria tokens: Bodoni Moda font, existing ink, surface, border and accent colours, 4px corners. Exact token names come from the SDK's theming guide during the build.
- One launcher only: `Index.tsx` shows either the new chat or the existing `HomepageAssistant`, chosen by a single switch. `HomepageAssistant.tsx` and the `chat` function stay in the repo untouched for rollback.
- Safe rollout: the switch first shows the new chat in preview only, so the published site keeps the current chat until you say go.

## 2. MCP server

Built in `src/lib/mcp/` (one file per tool), generated into a Cloud function named `mcp`. Server name `listoria`, title `LISTORIA`.

| Tool | Input | Returns | Type |
| --- | --- | --- | --- |
| `search_listings` | query (max 100), category (max 80, optional), location (max 100, optional) | up to 6 public listings | read only |
| `find_listings_near` | place name (max 100), category (optional) | up to 6 listings within about 100 km of that place's centre, with rough distances | read only |
| `get_listing_details` | listing id (UUID) | title, category, description, price range, rating, location | read only |
| `request_listing_info` | listing id, name, email, message (10 to 500 characters) | confirmation that the request was saved | write, confirmed |

- The query logic, text cleaning, category inference and location helpers move into a shared module used by both the old chat function and the new tools, so behaviour stays identical. `find_listings_near` resolves the name with the existing centroid table; an unknown place returns "not found" rather than a guess. No coordinates are accepted.
- Tool descriptions state that results are the only source of truth and that Listoria has no booking or payment flow.

**The write tool, and why this one.** `request_listing_info` saves a "please send me more information about this place" request. It is the safest useful write for this app: it creates one new row, changes nothing existing, spends no money, needs no account, and sends no email to anyone. It gets its own table rather than reusing contact messages, so chat-originated requests are separate, tied to a listing, and easy to switch off.

- New table `listing_info_requests`: listing, name, email, message, created time. Row-level security on. Admins can read; nobody else can read, edit or delete. Visitors cannot insert directly.
- Inserts go only through one database function that re-validates every field, checks the listing exists, and enforces limits: one request per email per listing per day, three per email per day, and a site-wide cap of 60 per hour.
- Confirmation: the chat is given `approval` with mode `ask` and the rule `{ tool: 'request_listing_info', effect: 'ask' }`. This is the SDK's documented mechanism: the visitor sees a card with Approve and Decline showing the listing, name, email and message, and the tool runs only on Approve. The three read tools are marked read only and run without a card.
- Not proposed now: the SDK's signed one-time approval tokens (`verify`). They need a second factor and a visitor identity, which is too heavy for an anonymous enquiry.

**Limits and origins**
- Rate limit: a small counter table and database function, called at the start of every tool, allowing 30 tool calls per minute per caller and a site-wide ceiling. The caller is identified by a hashed network address if the toolkit exposes it; otherwise only the site-wide ceiling applies. I will confirm which during the build and tell you.
- Cross-origin access: allowed only for `https://find-your-spot.lovable.app` and the project's preview address (plus a custom domain if you add one). Other websites get 403. Non-browser clients are not blocked by this, which is how MCP works; the tools expose only public data.
- First build step is a compatibility check: the SDK's browser client sends `mcp-method` and `mcp-name` headers and reads `mcp-session-id`. If Lovable's generated function does not accept these, the fallback is a small hand-written Cloud function using the standard MCP library with the same tools. I will report which path was needed.

## 3. Docs
Replace the outdated README body with a section covering: how a question flows (visitor's AI, the page, our MCP server), the tool list with inputs and limits, the confirmation step, how to run locally, that the MCP server deploys on publish, how to theme, how to switch back to the old chat, and what visitors need (AI Wallet or the TensorPass app).

## 4. Testing

What I can verify myself:
- Unit tests for each tool's rules: length limits, unknown place, invalid listing id, 100 km cut-off, request limits.
- The live MCP endpoint directly: tool list, each tool with real data, rejection of over-long input, 403 from a foreign origin, the rate limit triggering, and that a saved request is readable by admins only.
- In the browser at desktop and phone size (390 wide): exactly one launcher, popup opens and closes, theme applied, the connect step shows for a visitor without a wallet, phone full-screen layout.

What needs you, or a site key: a real conversation. I cannot install the wallet with a real AI account in my test browser. With a site key I can use the 3 free daily answers to run a real conversation, including the confirmation card. Otherwise you run this checklist on desktop and phone, and I check the results in the database:
1. "Find yoga in Asheville" uses search and links real listings.
2. "What's near Brooklyn?" uses nearby search with rough distances.
3. "Tell me more about the first one" uses listing details.
4. "Ask them for more info, my name is ..., email ..." shows the card; Decline saves nothing; Approve saves exactly one row.
5. Repeating step 4 is refused by the daily limit.
6. "Can I book and pay here?" answers that Listoria is discovery only.

## What I need from you
1. **Who may call the MCP server?** Recommended: **Public, no login**. Visitors chat without a Listoria account, and the tools expose only already-public listings plus the limited request form. The alternative, sign-in required, would block anonymous visitors. I will only build public access on your explicit choice.
2. **TensorPass site key (optional, not a secret).** Without it, visitors with no wallet cannot ask anything until they install it or sign in to OpenRouter. To get one you create a TensorPass account and a key for `find-your-spot.lovable.app`; I then add it to the chat and publish the small proof file the docs describe. Note that with a key the SDK sends TensorPass three small usage signals per page load (load, connect, MCP address).
3. **One publish** when the build is ready, so the MCP server goes live. The published site keeps the current chat until you approve the switch.

No private keys or passwords are needed.

## Build order
1. Shared search module; old chat function switched to it with no behaviour change.
2. Table, request function, rate counter.
3. MCP tools, compatibility check, manifest.
4. Web component chat, theme, preview-only switch.
5. Tests, README, your publish, live checks, then the switch on your word.
