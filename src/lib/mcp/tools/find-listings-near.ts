import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { findListingsNearPlace, MAX_CATEGORY_LENGTH, MAX_QUERY_LENGTH } from "../../../../supabase/functions/_shared/listing-search.ts";
import { DIRECTORY_NOTE, textResult, toListingJson } from "../format";
import { clientForLimitedCaller } from "../supabase";

export default defineTool({
  name: "find_listings_near",
  title: "Find listings near a place",
  description:
    "Find Listoria listings within roughly 100 km of a named city or neighborhood, nearest first. Takes a place name only, never coordinates or an address. Distances are rough area-level estimates.",
  inputSchema: {
    place: z.string().min(3).max(MAX_QUERY_LENGTH).describe("City or neighborhood name, for example 'Austin' or 'Williamsburg'."),
    category: z.string().max(MAX_CATEGORY_LENGTH).optional().describe("Optional category name to narrow the results."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ place, category }, ctx) => {
    const supabase = await clientForLimitedCaller(ctx);
    const result = await findListingsNearPlace(supabase, place, category);
    if (!result) {
      return textResult({ listings: [], note: "That place is not one Listoria covers yet. Ask the visitor for another city or neighborhood; do not guess." });
    }
    return textResult({ place: result.place, listings: result.listings.map(toListingJson), note: `${result.note} ${DIRECTORY_NOTE}` });
  },
});
