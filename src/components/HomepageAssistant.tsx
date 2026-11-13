import { useCallback, useMemo, useState, type FormEvent } from "react";
import { DefaultChatTransport, isToolUIPart, type UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";
import { Link } from "react-router-dom";
import { ArrowRight, LocateFixed, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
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
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolInput,
  ToolOutput,
} from "@/components/ai-elements/tool";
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
    <section aria-labelledby="assistant-heading" className="w-full border-b border-border bg-card">
      <div className="page-container py-14 md:py-16">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
            <div>
              <p className="eyebrow">Listoria concierge</p>
              <h2 id="assistant-heading" className="mt-2 font-display text-3xl font-semibold md:text-4xl">Find your next favorite</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
                Ask about local listings, categories, or getting your business listed.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={startNewChat} disabled={messages.length === 0 && !error}>
              <RotateCcw aria-hidden="true" /> New chat
            </Button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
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
            {locationState === "ready" && <span className="text-sm text-muted-foreground">Area-level distance estimates; your location is used for this request only.</span>}
            {locationState === "error" && <span role="status" className="text-sm text-destructive">Location wasn’t shared. You can still search by area.</span>}
          </div>

          <Conversation className="mt-4 min-h-[15rem] rounded-sm border border-border bg-background">
            <ConversationContent className="gap-5 p-4 md:p-6">
              {messages.length === 0 ? (
                <ConversationEmptyState
                  title="What are you looking for?"
                  description="Browse real Listoria listings or ask how to list your business."
                  className="min-h-[12rem]"
                />
              ) : messages.map((message) => (
                <Message key={message.id} from={message.role} className="max-w-full">
                  {message.role === "assistant" && (
                    <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">Listoria</p>
                  )}
                  <MessageContent className={cn("text-[15px] leading-7", message.role === "assistant" && "px-0 py-0")}>
                    {message.parts.map((part, index) => {
                      if (part.type === "text" && part.text) {
                        return <MessageResponse key={`${message.id}-text-${index}`} isAnimating={busy && message.id === messages[messages.length - 1]?.id}>{part.text}</MessageResponse>;
                      }
                      if (isToolUIPart(part)) {
                        const toolPart = part;
                        const results = toolOutput(toolPart.state === "output-available" ? toolPart.output : null);
                        return (
                          <div key={`${message.id}-tool-${toolPart.toolCallId}`} className="mt-3 max-w-2xl">
                            <Tool defaultOpen={false} className="border-border">
                              {toolPart.type === "dynamic-tool" ? (
                                <ToolHeader type={toolPart.type} toolName={toolPart.toolName} state={toolPart.state} />
                              ) : (
                                <ToolHeader type={toolPart.type} state={toolPart.state} title={toolPart.type.replace(/^tool-/, "").replace(/_/g, " ")} />
                              )}
                              <ToolContent>
                                <ToolInput input={toolPart.input} />
                                <ToolOutput output={toolPart.state === "output-available" ? toolPart.output : null} errorText={toolPart.state === "output-error" ? toolPart.errorText : undefined} />
                              </ToolContent>
                            </Tool>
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
            </ConversationContent>
          </Conversation>

          {error && (
            <div role="alert" className="mt-3 flex flex-wrap items-center justify-between gap-2 border-l-2 border-destructive px-3 py-2 text-sm text-destructive">
              <span>{error.message}</span>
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
            <div className="mt-4 flex flex-wrap gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <Button key={suggestion} type="button" variant="outline" size="sm" disabled={busy} onClick={() => void submitText(suggestion)}>
                  {suggestion}
                </Button>
              ))}
            </div>
          )}

            <PromptInput onSubmit={onSubmit} className="mt-4">
            <PromptInputTextarea
              name="message"
              value={prompt}
              onChange={(event) => setPrompt(event.currentTarget.value)}
              placeholder="Ask Listoria…"
              aria-label="Message Listoria"
              disabled={busy}
              maxLength={4_000}
            />
            <PromptInputFooter className="border-t border-border px-3 py-2">
              <span className="text-xs text-muted-foreground">One temporary chat. Messages aren’t saved.</span>
              <PromptInputSubmit aria-label={busy ? "Stop assistant response" : "Send message"} status={status} onStop={stop} disabled={!busy && !prompt.trim()} className="h-9 w-9" />
            </PromptInputFooter>
          </PromptInput>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Listings are for discovery. Confirm prices and arrangements with each business; Listoria doesn’t take bookings or payments in chat.
          </p>
        </div>
      </div>
    </section>
  );
};

export default HomepageAssistant;