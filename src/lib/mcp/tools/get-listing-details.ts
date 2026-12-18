import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { getPublicListing } from "../../../../supabase/functions/_shared/listing-search.ts";
import { DIRECTORY_NOTE, textResult, toListingJson } from "../format";
import { clientForLimitedCaller } from "../supabase";

export default defineTool({
  name: "get_listing_details",
  title: "Get listing details",
  description:
    "Get one Listoria listing by its id: title, category, description, price range, rating and location. Prices are informational; there is no booking or live availability.",
  inputSchema: {
    listing_id: z.string().uuid().describe("The listing id returned by a search."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ listing_id }, ctx) => {
    const supabase = await clientForLimitedCaller(ctx);
    const listing = await getPublicListing(supabase, listing_id);
    if (!listing) return textResult({ listing: null, note: "No listing has that id. Search again instead of guessing." });
    return textResult({ listing: toListingJson(listing), note: DIRECTORY_NOTE });
  },
});
