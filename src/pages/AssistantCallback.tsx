import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import SEO from "@/components/SEO";
import { finishMcpConnect } from "@/lib/mcp-oauth";
import { oauthReturnPath } from "@/lib/oauth-return-path";

/** Where sign-in for the chat returns; it stores the connection and goes back to the page the visitor left. */
const AssistantCallback = () => {
  const navigate = useNavigate();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    finishMcpConnect(window.location.search)
      .then((returnTo) => navigate(oauthReturnPath(returnTo), { replace: true }))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Sign-in for the assistant did not complete."));
  }, [navigate]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <SEO title="Connecting the assistant — Listoria" description="Finishing sign-in for the Listoria assistant." canonical="/assistant/callback" />
      {error ? (
        <div className="surface max-w-md p-8 text-center">
          <h1 className="font-display text-2xl font-semibold">The assistant isn't connected</h1>
          <p role="alert" className="mt-3 text-muted-foreground">{error}</p>
          <Link to="/" className="btn-primary mt-6 inline-flex">Back to Listoria</Link>
        </div>
      ) : (
        <p role="status" className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" /> Connecting the assistant…
        </p>
      )}
    </main>
  );
};

export default AssistantCallback;
