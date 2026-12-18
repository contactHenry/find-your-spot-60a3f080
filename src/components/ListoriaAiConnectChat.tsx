import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { McpToolSource } from "@tensorpass/aiconnect";
import type { ApprovalPolicy } from "@tensorpass/aiconnect/approval";
import { AICONNECT_SYSTEM_PROMPT, mcpServerUrl, TENSORPASS_SITE_KEY } from "@/lib/assistant-config";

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
 * tools come from Listoria's public MCP server, with no Listoria sign-in.
 */
const ListoriaAiConnectChat = () => {
  const ref = useRef<ChatElement>(null);
  const [open, setOpen] = useState(false);
  const tools = useMemo(() => new McpToolSource(mcpServerUrl(), "Listoria"), []);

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
      setOpen(element.hasAttribute("open"));
    });
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [tools]);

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
        <span>Answers run on your own AI. Sending a request always asks you first.</span>
      </div>
    </aiconnect-chat>
    </>
  );
};

export default ListoriaAiConnectChat;
