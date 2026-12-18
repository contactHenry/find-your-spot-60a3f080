import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { MAX_CATEGORY_LENGTH, MAX_QUERY_LENGTH, searchPublicListings } from "../../../../supabase/functions/_shared/listing-search.ts";
import { DIRECTORY_NOTE, textResult, toListingJson } from "../format";
import { clientForLimitedCaller } from "../supabase";

export default defineTool({
  name: "search_listings",
  title: "Search listings",
  description:
    "Search Listoria's public directory by service or business words, category, and city or neighborhood. Returns up to six real listings, best rated first. Use only the returned results; never invent listings.",
  inputSchema: {
    query: z.string().max(MAX_QUERY_LENGTH).describe("Service or business words, for example 'yoga' or 'sushi'. May be empty when a category or location is given."),
    category: z.string().max(MAX_CATEGORY_LENGTH).optional().describe("Category name, for example 'Restaurants' or 'Beauty & Spa'."),
    location: z.string().max(MAX_QUERY_LENGTH).optional().describe("City or neighborhood name, for example 'Asheville' or 'Brooklyn'."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, category, location }, ctx) => {
    const supabase = await clientForLimitedCaller(ctx);
    const listings = await searchPublicListings(supabase, query, category, location);
    return textResult({ listings: listings.map(toListingJson), note: DIRECTORY_NOTE });
  },
});
