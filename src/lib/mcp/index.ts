import { auth, defineMcp } from "@lovable.dev/mcp-js";
import findListingsNearTool from "./tools/find-listings-near";
import getListingDetailsTool from "./tools/get-listing-details";
import requestListingInfoTool from "./tools/request-listing-info";
import searchListingsTool from "./tools/search-listings";

// Vite inlines the stable ref; the published SUPABASE_URL may be a proxy.
const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "listoria",
  title: "LISTORIA",
  version: "0.1.0",
  instructions:
    "Tools for Listoria, a discovery directory of local places. Search and read real public listings, find listings near a named city or neighborhood, and save a signed-in visitor's request for more information about a listing. Use only returned results; Listoria has no booking, reservation or payment flow.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  // Only Listoria's own pages may call the server from a browser.
  allowedOrigins: [
    "https://find-your-spot.lovable.app",
    "https://id-preview--87f54d56-7b94-4a01-9a9c-ac6ebdb72da9.lovable.app",
  ],
  tools: [searchListingsTool, findListingsNearTool, getListingDetailsTool, requestListingInfoTool],
});
