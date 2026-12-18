import { defineMcp } from "@lovable.dev/mcp-js";
import findListingsNearTool from "./tools/find-listings-near";
import getListingDetailsTool from "./tools/get-listing-details";
import requestListingInfoTool from "./tools/request-listing-info";
import searchListingsTool from "./tools/search-listings";

// Access: public, no sign-in. The toolkit applies sign-in to the whole server or not at all,
// and the three lookup tools must work for anonymous visitors. request_listing_info is
// protected by the chat's Approve card and by the limits enforced in the database.
export default defineMcp({
  name: "listoria",
  title: "LISTORIA",
  version: "0.1.0",
  instructions:
    "Tools for Listoria, a discovery directory of local places. Search and read real public listings, find listings near a named city or neighborhood, and save a visitor's request for more information about a listing. Use only returned results; Listoria has no booking, reservation or payment flow.",
  // Only Listoria's own pages may call the server from a browser.
  allowedOrigins: [
    "https://find-your-spot.lovable.app",
    "https://id-preview--87f54d56-7b94-4a01-9a9c-ac6ebdb72da9.lovable.app",
  ],
  tools: [searchListingsTool, findListingsNearTool, getListingDetailsTool, requestListingInfoTool],
});
