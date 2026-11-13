import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { DefaultChatTransport, isToolUIPart, type UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";
import { Link } from "react-router-dom";
import { ArrowRight, LocateFixed, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  type PromptInputMessage,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { useAuth } from "@/hooks/useAuth";
import { assistantListingUrl } from "@/lib/assistant-search";
import { cn } from "@/lib/utils";

const CHAT_ENDPOINT = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
const SUGGESTIONS = [
  "Find a wellness studio",
  "Find a restaurant by category",
  "What do I need to list my business?",
];

type AssistantMessage = UIMessage;
type ListingResult = {
  id: string;
  title: string;
  description: string;
  price_range: string;
  rating: number;
  location: string;
  image_url: string;
  categories: { name: string } | null;
  approximate_distance_km?: number | null;
};

class ChatRequestError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

function toolOutput(value: unknown): ListingResult[] {
  if (Array.isArray(value)) return value as ListingResult[];
  if (value && typeof value === "object" && "listings" in value && Array.isArray(value.listings)) {
    return value.listings as ListingResult[];
  }
  return [];
}

const ListingResultCard = ({ listing }: { listing: ListingResult }) => (
  <Link
    to={assistantListingUrl(listing.id)}
    className="group flex gap-3 border-b border-border py-3 last:border-b-0"
  >
    <img
      src={listing.image_url}
      alt=""
      loading="lazy"
      className="h-20 w-24 shrink-0 rounded-sm object-cover"
    />
    <span className="flex min-w-0 flex-1 flex-col justify-center gap-1">
      <span className="truncate font-medium text-foreground group-hover:underline">{listing.title}</span>
      <span className="text-sm text-muted-foreground">{[listing.categories?.name, listing.location].filter(Boolean).join(" · ")}</span>
      <span className="text-sm text-foreground/80">{listing.price_range}{listing.rating ? ` · ${Number(listing.rating).toFixed(1)} rating` : ""}{listing.approximate_distance_km != null ? ` · ~${listing.approximate_distance_km} km away` : ""}</span>
    </span>
    <ArrowRight aria-hidden="true" className="my-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
  </Link>
);

const HomepageAssistant = () => {
  const { session, isAdmin } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeWidget = useCallback(() => {
    setIsOpen(false);
    launcherRef.current?.focus();
  }, []);
  useEffect(() => {
    if (!isOpen) return;
    panelRef.current?.querySelector<HTMLTextAreaElement>("textarea")?.focus();
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeWidget();
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [isOpen, closeWidget]);
  const [locationState, setLocationState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [prompt, setPrompt] = useState("");
  const [resumeMessage, setResumeMessage] = useState("");
  const transport = useMemo(() => new DefaultChatTransport({
    api: CHAT_ENDPOINT,
    headers: async () => {
      const token = session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      return { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}` };
    },
    prepareSendMessagesRequest: ({ messages, body }) => ({
      body: { ...body, messages },
    }),
    fetch: async (input, init) => {
      const response = await fetch(input, init);
      if (response.ok) return response;
      const raw = await response.clone().text();
      let message = raw;
      try {
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed === "object" && parsed !== null && "error" in parsed && typeof parsed.error === "string") {
          message = parsed.error;
        } else if (typeof parsed === "object" && parsed !== null && "message" in parsed && typeof parsed.message === "string") {
          message = parsed.message;
        }
      } catch {
        // Keep the server's safe plain-text error when it is not JSON.
      }
      throw new ChatRequestError(message || `The assistant request failed (${response.status}).`, response.status);
    },
  }), [session?.access_token]);
  const {
    messages,
    status,
    error,
    sendMessage,
    stop,
    setMessages,
    clearError,
  } = useChat<AssistantMessage>({
    transport,
    onFinish: ({ finishReason }) => {
      if (finishReason === "content-filter") {
        setResumeMessage("This request was declined and has ended. Start a new request to continue.");
      }
    },
  });
  const busy = status === "submitted" || status === "streaming";

  const submitText = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    clearError();
    await sendMessage({ text: trimmed });
  }, [busy, clearError, sendMessage]);

  const onSubmit = useCallback(({ text }: PromptInputMessage, _event: FormEvent<HTMLFormElement>) => {
    if (!text.trim() || busy) return;
    setPrompt("");
    void submitText(text);
  }, [busy, submitText]);

  const askNearMe = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationState("error");
      return;
    }
    setLocationState("loading");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCoordinates = { latitude: position.coords.latitude, longitude: position.coords.longitude };
        setLocationState("ready");
        clearError();
        void sendMessage({ text: "Show me nearby listings." }, {
          body: { location: nextCoordinates },
          headers: {
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
        });
      },
      () => setLocationState("error"),
      { maximumAge: 60_000, timeout: 12_000 },
    );
  }, [clearError, sendMessage, session?.access_token]);

  const startNewChat = () => {
    if (busy) stop();
    setMessages([]);
    clearError();
    setPrompt("");
  };

  const restoreAssistantAccess = async () => {
    if (!isAdmin || busy) return;
    setResumeMessage("");
    const response = await fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: {
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${session?.access_token ?? ""}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ action: "resume" }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { error?: string } | null;
      setResumeMessage(body?.error ?? "Assistant access could not be restored.");
      return;
    }
    setMessages([]);
    clearError();
    setResumeMessage("Access pause cleared. Send a fresh message once provider access has been restored.");
  };

  return (
    <div className="assistant-widget">
      {isOpen && (
        <div ref={panelRef} id="listoria-chat-panel" role="dialog" aria-modal="false" aria-labelledby="assistant-heading" className="assistant-panel">
          <div className="assistant-header flex shrink-0 items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="assistant-brand-mark" aria-hidden="true">A</span>
              <div className="min-w-0">
                <h2 id="assistant-heading" className="font-display text-lg font-semibold">Agent Assistant</h2>
                <p className="mt-1 text-xs opacity-80">Your Listoria guide</p>
              </div>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button type="button" variant="ghost" size="icon" title="New chat" aria-label="New chat" onClick={startNewChat} disabled={messages.length === 0 && !error}>
                <RotateCcw aria-hidden="true" />
              </Button>
              <Button type="button" variant="ghost" size="icon" title="Close chat" aria-label="Close chat" onClick={closeWidget}>
                <X aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-border px-4 py-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={askNearMe}
              disabled={locationState === "loading" || busy}
              aria-label="Find nearby listings using my current location"
            >
              <LocateFixed aria-hidden="true" />
              {locationState === "loading" ? "Finding location…" : locationState === "ready" ? "Find near me again" : "Find near me"}
            </Button>
            {locationState === "ready" && <span className="text-xs text-muted-foreground">Approximate distances. Location used for this request only.</span>}
            {locationState === "error" && <span role="status" className="text-xs text-destructive">Location wasn’t shared. You can still search by area.</span>}
          </div>

          <Conversation className="min-h-0 bg-card">
            <ConversationContent className="gap-4 p-4">
              {messages.length === 0 ? (
                <Message from="assistant" className="max-w-full">
                  <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">Agent Assistant</p>
                  <MessageContent className="assistant-reply text-sm leading-6">
                    Hi — I am Agent Assistant. What are you looking for on Listoria today?
                  </MessageContent>
                </Message>
              ) : messages.map((message) => (
                <Message key={message.id} from={message.role} className="max-w-full">
                  {message.role === "assistant" && (
                    <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">Agent Assistant</p>
                  )}
                  <MessageContent className={cn("text-sm leading-6", message.role === "assistant" ? "assistant-reply" : "group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground")}>
                    {message.parts.map((part, index) => {
                      if (part.type === "text" && part.text) {
                        return <MessageResponse key={`${message.id}-text-${index}`} isAnimating={busy && message.id === messages[messages.length - 1]?.id}>{part.text}</MessageResponse>;
                      }
                      if (isToolUIPart(part)) {
                        const toolPart = part;
                        const results = toolOutput(toolPart.state === "output-available" ? toolPart.output : null);
                        return (
                          <div key={`${message.id}-tool-${toolPart.toolCallId}`} className="mt-3 max-w-2xl">
                            {toolPart.state === "output-error" && <p role="status" className="text-sm text-muted-foreground">Listing search couldn’t finish. Please try again.</p>}
                            {toolPart.state === "output-available" && results.length > 0 && (
                              <div aria-label="Matching listings" className="mt-2 border-y border-border">
                                {results.map((listing) => <ListingResultCard key={listing.id} listing={listing} />)}
                                <Link className="mb-3 mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline" to="/search">
                                  Browse all listings <ArrowRight aria-hidden="true" className="h-4 w-4" />
                                </Link>
                              </div>
                            )}
                          </div>
                        );
                      }
                      return null;
                    })}
                  </MessageContent>
                </Message>
              ))}
              {busy && <div role="status" className="text-sm text-muted-foreground"><Shimmer>{status === "submitted" ? "Searching Listoria…" : "Finding the right listings…"}</Shimmer></div>}

          {error && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-2 border-l-2 border-destructive px-3 py-2 text-sm text-destructive">
              <span className="break-words">{error.message}</span>
              <Button type="button" size="sm" variant="outline" onClick={() => clearError()}>Dismiss</Button>
            </div>
          )}
          {isAdmin && (error as (Error & { statusCode?: number }) | undefined)?.statusCode === 403 && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void restoreAssistantAccess()}>
                Restore assistant access
              </Button>
              <span className="text-sm text-muted-foreground">Use only after provider access has been restored.</span>
            </div>
          )}
          {resumeMessage && <p role="status" className="mt-3 text-sm text-muted-foreground">{resumeMessage}</p>}

          {messages.length === 0 && (
            <div className="flex flex-col items-start gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <Button key={suggestion} type="button" variant="outline" size="sm" className="h-auto min-h-9 max-w-full whitespace-normal text-left" disabled={busy} onClick={() => void submitText(suggestion)}>
                  {suggestion}
                </Button>
              ))}
            </div>
          )}
            </ConversationContent>
            <ConversationScrollButton aria-label="Scroll to latest message" />
          </Conversation>

          <div className="shrink-0 border-t border-border p-3">
            <PromptInput onSubmit={onSubmit}>
            <PromptInputTextarea
              name="message"
              value={prompt}
              onChange={(event) => setPrompt(event.currentTarget.value)}
              placeholder="Ask Agent Assistant…"
              aria-label="Message Agent Assistant"
              disabled={busy}
              maxLength={4_000}
              className="min-h-10 max-h-20"
            />
            <PromptInputFooter className="border-t border-border px-3 py-2">
              <span className="text-xs text-muted-foreground">Messages aren’t saved.</span>
              <PromptInputSubmit aria-label={busy ? "Stop assistant response" : "Send message"} status={status} onStop={stop} disabled={!busy && !prompt.trim()} className="h-9 w-9" />
            </PromptInputFooter>
          </PromptInput>
          <p className="mt-2 text-xs leading-4 text-muted-foreground">
            Confirm prices and bookings with the business. No payments in chat.
          </p>
          </div>
        </div>
      )}
      <Button ref={launcherRef} type="button" className="assistant-launcher assistant-branded-launcher" aria-label={isOpen ? "Minimize Agent chat" : "Open Agent chat"} aria-expanded={isOpen} aria-controls="listoria-chat-panel" title={isOpen ? "Minimize chat" : "Chat with Agent Assistant"} onClick={() => isOpen ? closeWidget() : setIsOpen(true)}>
        {isOpen ? <X aria-hidden="true" className="!size-6" /> : <span aria-hidden="true" className="text-2xl font-bold">A</span>}
      </Button>
    </div>
  );
};

export default HomepageAssistant;