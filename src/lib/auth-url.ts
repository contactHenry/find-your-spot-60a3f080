/**
 * Supabase email links (confirm sign-up, reset password) land with details in the URL
 * hash, which the client clears as soon as it reads the session. Capture them first so
 * the app can react (welcome toast, recovery screen, expired-link message).
 * Imported at the very top of main.tsx so it runs before the Supabase client.
 */
export interface AuthUrlInfo {
  type: string | null;
  error: string | null;
}

const read = (): AuthUrlInfo => {
  if (typeof window === "undefined") return { type: null, error: null };
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const query = new URLSearchParams(window.location.search);
  const get = (key: string) => hash.get(key) ?? query.get(key);
  const code = get("error_code");
  const error = get("error_description") ?? get("error");
  return {
    type: get("type"),
    error: error
      ? code === "otp_expired"
        ? "That link has expired. Request a new one below."
        : error.replace(/\+/g, " ")
      : null,
  };
};

export const initialAuthUrl: AuthUrlInfo = read();
