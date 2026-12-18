import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { MessageCircle } from "lucide-react";
import { McpToolSource } from "@tensorpass/aiconnect";
import type { ApprovalPolicy } from "@tensorpass/aiconnect/approval";
import { supabase } from "@/integrations/supabase/client";
import { AICONNECT_SYSTEM_PROMPT, mcpServerUrl, TENSORPASS_SITE_KEY } from "@/lib/assistant-config";
import { disconnectMcp, isMcpConnected, mcpAuthFetch, REOPEN_KEY, startMcpConnect, subscribeMcpAuth } from "@/lib/mcp-oauth";

const SUGGESTIONS = ["Find a yoga studio in Asheville", "What's near Brooklyn?", "How do I list my business?"];
const TOOL_LABELS = {
  search_listings: "Searching listings",
  find_listings_near: "Finding places nearby",
  get_listing_details: "Opening listing",
  request_listing_info: "Sending your request",
};

/** The only tool that changes data always waits for the visitor's Approve; read-only tools run directly. */
export const ASSISTANT_APPROVAL: ApprovalPolicy = {
  mode: "ask",
  rules: [{ tool: "request_listing_info", effect: "ask" }],
};

type ChatElement = HTMLElement & { tools?: unknown; approval?: unknown; show?: () => void };

/**
 * TensorPass AI Connect popup chat. Answers run on the visitor's own AI account;
 * tools come from Listoria's MCP server once the visitor has signed in to Listoria.
 */
const ListoriaAiConnectChat = () => {
  const ref = useRef<ChatElement>(null);
  const connected = useSyncExternalStore(subscribeMcpAuth, isMcpConnected);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const tools = useMemo(() => {
    const source = new McpToolSource(mcpServerUrl(), "Listoria", { fetch: mcpAuthFetch });
    return {
      // Signed-out visitors get no tools; the prompt then points them to the sign-in button.
      listTools: (options?: Parameters<McpToolSource["listTools"]>[0]) => (isMcpConnected() ? source.listTools(options) : Promise.resolve([])),
      callTool: (...args: Parameters<McpToolSource["callTool"]>) => source.callTool(...args),
      authorizationChanged: () => source.authorizationChanged(),
    };
  }, []);

  useEffect(() => {
    void import("@tensorpass/aiconnect-elements/aiconnect-elements.js");
    let active = true;
    const element = ref.current;
    // The element keeps its `open` attribute in step with the popup, however it was opened or closed.
    const observer = new MutationObserver(() => setOpen(Boolean(element?.hasAttribute("open"))));
    if (element) observer.observe(element, { attributes: true, attributeFilter: ["open"] });
    void customElements.whenDefined("aiconnect-chat").then(() => {
      const element = ref.current;
      if (!active || !element) return;
      element.tools = tools;
      element.approval = ASSISTANT_APPROVAL;
      if (sessionStorage.getItem(REOPEN_KEY)) {
        sessionStorage.removeItem(REOPEN_KEY);
        element.setAttribute("open", "");
      }
      setOpen(element.hasAttribute("open"));
    });
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [tools]);

  // The tool list depends on who is signed in; ask the server again when that changes.
  useEffect(() => { tools.authorizationChanged(); }, [connected, tools]);

  // Signing out of Listoria also disconnects the chat's tools.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") disconnectMcp();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const connect = async () => {
    setStarting(true);
    setError(null);
    try {
      await startMcpConnect(window.location.pathname + window.location.search);
    } catch {
      setStarting(false);
      setError("Sign-in could not start. Please try again.");
    }
  };

  return (
    <>
    {!open && (
      <button type="button" className="aiconnect-launcher" aria-label="Open Listoria chat" title="Chat with Listoria" onClick={() => ref.current?.show?.()}>
        <MessageCircle aria-hidden="true" className="size-7" />
      </button>
    )}
    <aiconnect-chat
      ref={ref}
      variant="popup"
      system={AICONNECT_SYSTEM_PROMPT}
      heading="Listoria"
      intro="How can I help you find a place?"
      placeholder="Ask about places or listing"
      hide-launcher=""
      suggestions={JSON.stringify(SUGGESTIONS)}
      tool-labels={JSON.stringify(TOOL_LABELS)}
      approval="ask"
      {...(TENSORPASS_SITE_KEY ? { "site-key": TENSORPASS_SITE_KEY } : {})}
    >
      <div slot="footer" className="aiconnect-footer">
        {connected ? (
          <>
            <span>Connected to your Listoria account. Answers run on your own AI.</span>
            <button type="button" onClick={disconnectMcp}>Disconnect</button>
          </>
        ) : (
          <>
            <span role={error ? "alert" : undefined}>{error ?? "Sign in to Listoria so the assistant can search listings."}</span>
            <button type="button" data-primary onClick={connect} disabled={starting}>
              {starting ? "Opening…" : "Sign in to Listoria"}
            </button>
          </>
        )}
      </div>
    </aiconnect-chat>
    </>
  );
};

export default ListoriaAiConnectChat;
