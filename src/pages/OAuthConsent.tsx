import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import SEO from "@/components/SEO";
import { supabase } from "@/integrations/supabase/client";

interface AuthorizationDetails {
  client?: { name?: string };
  redirect_url?: string;
  redirect_to?: string;
}
type OAuthResult = Promise<{ data: AuthorizationDetails | null; error: { message: string } | null }>;
interface OAuthApi {
  getAuthorizationDetails(id: string): OAuthResult;
  approveAuthorization(id: string): OAuthResult;
  denyAuthorization(id: string): OAuthResult;
}
// The oauth namespace is newer than the client's bundled types.
const oauth = (supabase.auth as unknown as { oauth: OAuthApi }).oauth;

/** Asks the signed-in visitor whether an assistant may use Listoria as them. */
const OAuthConsent = () => {
  const [params] = useSearchParams();
  const authorizationId = params.get("authorization_id") ?? "";
  const [details, setDetails] = useState<AuthorizationDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!authorizationId) return setError("This connection request is incomplete. Please start again from the assistant.");
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        const next = window.location.pathname + window.location.search;
        window.location.href = `/auth?mode=signin&redirect=${encodeURIComponent(next)}`;
        return;
      }
      const { data, error: loadError } = await oauth.getAuthorizationDetails(authorizationId);
      if (!active) return;
      if (loadError) return setError("This connection request has expired or is no longer valid. Please start again from the assistant.");
      const immediate = data?.redirect_url ?? data?.redirect_to;
      if (immediate && !data?.client) {
        window.location.href = immediate;
        return;
      }
      setDetails(data);
    })();
    return () => { active = false; };
  }, [authorizationId]);

  const decide = async (approve: boolean) => {
    setBusy(true);
    const { data, error: decideError } = approve
      ? await oauth.approveAuthorization(authorizationId)
      : await oauth.denyAuthorization(authorizationId);
    const target = data?.redirect_url ?? data?.redirect_to;
    if (decideError || !target) {
      setBusy(false);
      return setError("Your choice could not be saved. Please start again from the assistant.");
    }
    window.location.href = target;
  };

  const clientName = details?.client?.name ?? "This assistant";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <SEO title="Connect an assistant — Listoria" description="Approve or deny an assistant's access to your Listoria account." canonical="/.lovable/oauth/consent" />
      <div className="surface w-full max-w-md p-8">
        {error ? (
          <>
            <h1 className="font-display text-2xl font-semibold">Connection not completed</h1>
            <p role="alert" className="mt-3 leading-relaxed text-muted-foreground">{error}</p>
            <Link to="/" className="btn-primary mt-6 inline-flex">Back to Listoria</Link>
          </>
        ) : !details ? (
          <p role="status" className="flex items-center gap-3 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading…
          </p>
        ) : (
          <>
            <h1 className="font-display text-2xl font-semibold">Connect {clientName} to your Listoria account</h1>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              {clientName} will be able to search listings and, when you confirm each one, send information requests as you. You can stop this at any time by disconnecting in the chat.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button type="button" className="btn-primary flex-1" disabled={busy} onClick={() => decide(true)}>
                {busy && <Loader2 className="h-4 w-4 animate-spin" />} Approve
              </button>
              <button type="button" className="btn-outline flex-1" disabled={busy} onClick={() => decide(false)}>Deny</button>
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default OAuthConsent;
