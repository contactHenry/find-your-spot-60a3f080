// The chat signs in to Listoria's MCP server as a standard OAuth client:
// dynamic registration, authorization code with PKCE, and token refresh.
// Tokens live in this browser only; they are never sent anywhere but the MCP server.
const AUTH_BASE = `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/auth/v1`;
const CALLBACK_PATH = "/assistant/callback";
const TOKENS_KEY = "listoria.assistant.tokens";
const CLIENT_KEY = "listoria.assistant.client";
const PENDING_KEY = "listoria.assistant.pending";
export const REOPEN_KEY = "listoria.assistant.reopen";
const REFRESH_MARGIN_MS = 60_000;

interface StoredTokens { access_token: string; refresh_token?: string; expires_at: number; client_id: string }
interface Pending { state: string; verifier: string; returnTo: string; client_id: string }

const listeners = new Set<() => void>();
let refreshing: Promise<string | null> | null = null;

const redirectUri = () => `${window.location.origin}${CALLBACK_PATH}`;

function read<T>(storage: Storage, key: string): T | null {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribeMcpAuth(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => { if (event.key === TOKENS_KEY) listener(); };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function isMcpConnected(): boolean {
  return read<StoredTokens>(localStorage, TOKENS_KEY) !== null;
}

export function disconnectMcp(): void {
  localStorage.removeItem(TOKENS_KEY);
  notify();
}

function base64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function randomToken(): string {
  return base64Url(crypto.getRandomValues(new Uint8Array(32)));
}

async function registeredClientId(): Promise<string> {
  const saved = read<{ client_id: string; redirect_uri: string }>(localStorage, CLIENT_KEY);
  if (saved?.client_id && saved.redirect_uri === redirectUri()) return saved.client_id;
  const response = await fetch(`${AUTH_BASE}/oauth/clients/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_name: "Listoria assistant",
      redirect_uris: [redirectUri()],
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
    }),
  });
  if (!response.ok) throw new Error("The assistant could not be registered for sign-in.");
  const { client_id } = (await response.json()) as { client_id: string };
  localStorage.setItem(CLIENT_KEY, JSON.stringify({ client_id, redirect_uri: redirectUri() }));
  return client_id;
}

/** Send the visitor to Listoria's sign-in and approval page; they return to `returnTo`. */
export async function startMcpConnect(returnTo: string): Promise<void> {
  const client_id = await registeredClientId();
  const verifier = randomToken();
  const state = randomToken();
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ state, verifier, returnTo, client_id } satisfies Pending));
  const params = new URLSearchParams({
    response_type: "code",
    client_id,
    redirect_uri: redirectUri(),
    code_challenge: base64Url(new Uint8Array(digest)),
    code_challenge_method: "S256",
    state,
  });
  window.location.assign(`${AUTH_BASE}/oauth/authorize?${params}`);
}

async function requestTokens(body: Record<string, string>, client_id: string): Promise<StoredTokens> {
  const response = await fetch(`${AUTH_BASE}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ ...body, client_id }),
  });
  if (!response.ok) throw new Error("Sign-in for the assistant did not complete.");
  const data = (await response.json()) as { access_token: string; refresh_token?: string; expires_in?: number };
  if (!data.access_token) throw new Error("Sign-in for the assistant did not complete.");
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + (data.expires_in ?? 3600) * 1000,
    client_id,
  };
}

/** Finish the redirect back from sign-in. Returns the page to go back to. */
export async function finishMcpConnect(search: string): Promise<string> {
  const params = new URLSearchParams(search);
  const pending = read<Pending>(sessionStorage, PENDING_KEY);
  sessionStorage.removeItem(PENDING_KEY);
  if (!pending || params.get("state") !== pending.state) throw new Error("This sign-in link is no longer valid. Please try again.");
  if (params.get("error")) throw new Error(params.get("error") === "access_denied" ? "You chose not to connect the assistant." : "Sign-in for the assistant did not complete.");
  const code = params.get("code");
  if (!code) throw new Error("Sign-in for the assistant did not complete.");
  const tokens = await requestTokens(
    { grant_type: "authorization_code", code, redirect_uri: redirectUri(), code_verifier: pending.verifier },
    pending.client_id,
  );
  localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
  sessionStorage.setItem(REOPEN_KEY, "1");
  notify();
  return pending.returnTo;
}

/** A valid access token, refreshed when close to expiry; null when the visitor must sign in again. */
export async function mcpAccessToken(): Promise<string | null> {
  const tokens = read<StoredTokens>(localStorage, TOKENS_KEY);
  if (!tokens) return null;
  if (tokens.expires_at - Date.now() > REFRESH_MARGIN_MS) return tokens.access_token;
  if (!tokens.refresh_token) {
    disconnectMcp();
    return null;
  }
  refreshing ??= requestTokens({ grant_type: "refresh_token", refresh_token: tokens.refresh_token }, tokens.client_id)
    .then((next) => {
      localStorage.setItem(TOKENS_KEY, JSON.stringify({ ...next, refresh_token: next.refresh_token ?? tokens.refresh_token }));
      return next.access_token;
    })
    .catch(() => {
      disconnectMcp();
      return null;
    })
    .finally(() => { refreshing = null; });
  return refreshing;
}

/** fetch for the MCP client: adds the visitor's token, and signs out of the tools on a 401. */
export async function mcpAuthFetch(url: string | URL, init?: RequestInit): Promise<Response> {
  const token = await mcpAccessToken();
  const headers = new Headers(init?.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(url, { ...init, headers });
  if (response.status === 401 && token) disconnectMcp();
  return response;
}
