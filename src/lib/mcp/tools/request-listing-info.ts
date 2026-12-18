import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { textResult } from "../format";
import { clientForLimitedCaller } from "../supabase";

const REFUSALS: Record<string, string> = {
  not_signed_in: "Sign in to Listoria to send a request.",
  invalid_name: "The name must be between 2 and 80 characters.",
  invalid_email: "That email address does not look valid.",
  invalid_message: "The message must be between 10 and 500 characters.",
  listing_not_found: "No listing has that id.",
  already_requested_today: "A request for this listing was already sent in the last 24 hours.",
  daily_limit_reached: "The limit of three information requests per day has been reached.",
  site_busy: "Listoria is receiving many requests right now. Please try again in an hour.",
};

export default defineTool({
  name: "request_listing_info",
  title: "Request more information",
  description:
    "Save the visitor's request for more information about one listing so the Listoria team can follow up. This writes data: call it only after the visitor has given their name, email and message and asked to send it. It does not book, reserve, pay or email the business.",
  inputSchema: {
    listing_id: z.string().uuid().describe("The listing id returned by a search."),
    name: z.string().min(2).max(80).describe("The visitor's name, as they gave it."),
    email: z.string().email().max(254).describe("The visitor's email address, as they gave it."),
    message: z.string().min(10).max(500).describe("What the visitor wants to know."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  handler: async ({ listing_id, name, email, message }, ctx) => {
    const supabase = await clientForLimitedCaller(ctx);
    const { data, error } = await supabase.rpc("submit_listing_info_request", {
      p_listing_id: listing_id,
      p_name: name,
      p_email: email,
      p_message: message,
    });
    if (error) throw new ToolError("The request could not be saved. Please try again later.");
    const result = data as { ok?: boolean; reason?: string; listing_title?: string } | null;
    if (!result?.ok) throw new ToolError(REFUSALS[result?.reason ?? ""] ?? "The request could not be saved.");
    return textResult({ saved: true, listing: result.listing_title, note: "The request was saved for the Listoria team. No response time is promised." });
  },
});
