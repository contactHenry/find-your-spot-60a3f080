import { describe, expect, it } from "vitest";
import { ASSISTANT_MODE, isPreviewHost, resolveAssistant } from "@/lib/assistant-config";
import mcp from "@/lib/mcp";
import { oauthReturnPath } from "@/lib/oauth-return-path";
import { categoryPattern, cleanText, findListingsNearPlace, getPublicListing, isListingId, resolveKnownPlace } from "../../supabase/functions/_shared/listing-search.ts";

const PUBLISHED = "find-your-spot.lovable.app";
const PREVIEW = "id-preview--87f54d56-7b94-4a01-9a9c-ac6ebdb72da9.lovable.app";

describe("which chat the homepage shows", () => {
  it("shows AI Connect on both published and preview hosts with the configured mode", () => {
    expect(resolveAssistant(ASSISTANT_MODE, PUBLISHED)).toBe("aiconnect");
    expect(resolveAssistant(ASSISTANT_MODE, PREVIEW)).toBe("aiconnect");
  });

  it("keeps the original chat on the published site while the new chat is preview-only", () => {
    expect(resolveAssistant("preview", PUBLISHED)).toBe("legacy");
    expect(resolveAssistant("preview", PREVIEW)).toBe("aiconnect");
  });

  it("ignores the test override on the published site", () => {
    expect(resolveAssistant("preview", PUBLISHED, "?assistant=aiconnect")).toBe("legacy");
    expect(resolveAssistant("aiconnect", PUBLISHED, "?assistant=legacy")).toBe("aiconnect");
    expect(resolveAssistant("aiconnect", PREVIEW, "?assistant=legacy")).toBe("legacy");
  });

  it("rolls back everywhere when set to legacy", () => {
    expect(resolveAssistant("legacy", PREVIEW)).toBe("legacy");
    expect(isPreviewHost("evil-preview.lovable.app")).toBe(false);
  });
});

describe("sign-in return paths", () => {
  it("keeps a page address with its query", () => {
    expect(oauthReturnPath("/listing/abc?tab=reviews")).toBe("/listing/abc?tab=reviews");
  });

  it("rejects addresses that leave the site", () => {
    expect(oauthReturnPath("//evil.example")).toBe("/");
    expect(oauthReturnPath("/\\evil.example")).toBe("/");
    expect(oauthReturnPath("https://evil.example")).toBe("/");
  });
});

const listing = (id: string, location: string) => ({ id, title: id, description: "", price_range: "$$", rating: 4.5, location, image_url: "", category_id: "c", categories: { name: "Restaurants" } });

function fakeClient(rows: ReturnType<typeof listing>[]) {
  const builder = {
    select: () => builder, order: () => builder, limit: () => builder, or: () => builder, in: () => builder, ilike: () => builder,
    eq: () => ({ maybeSingle: async () => ({ data: rows[0] ?? null, error: null }) }),
    then: (resolve: (value: { data: typeof rows; error: null }) => unknown) => resolve({ data: rows, error: null }),
  };
  return { from: () => builder };
}

describe("MCP tool rules", () => {
  it("caps search text at 100 characters and strips filter punctuation", () => {
    expect(cleanText("x".repeat(150))).toHaveLength(100);
    expect(cleanText("sushi,(austin)%")).toBe("sushi austin");
  });

  it("matches category names that contain punctuation", () => {
    expect(categoryPattern("Fitness & Wellness")).toBe("%Fitness%Wellness%");
    expect(categoryPattern("Restaurants")).toBe("%Restaurants%");
  });

  it("resolves a named place to a known area and refuses unknown places", () => {
    expect(resolveKnownPlace("Brooklyn")?.location).toBe("Brooklyn, NY");
    expect(resolveKnownPlace("austin, tx")?.location).toBe("Austin, TX");
    expect(resolveKnownPlace("Atlantis")).toBeNull();
    expect(resolveKnownPlace("30.26, -97.74")).toBeNull();
  });

  it("returns only listings within about 100 km of the named place, nearest first", async () => {
    const client = fakeClient([listing("far", "Chicago, IL"), listing("near", "Williamsburg, Brooklyn"), listing("here", "Brooklyn, NY")]);
    const result = await findListingsNearPlace(client, "Brooklyn");
    expect(result?.listings.map((item) => item.id)).toEqual(["here", "near"]);
    expect(result?.listings[0].approximate_distance_km).toBe(0);
    expect(await findListingsNearPlace(client, "Atlantis")).toBeNull();
  });

  it("looks up a listing only for a well-formed id", async () => {
    const client = fakeClient([listing("a", "Austin, TX")]);
    expect(isListingId("not-an-id")).toBe(false);
    expect(await getPublicListing(client, "1 or 1=1")).toBeNull();
    expect((await getPublicListing(client, "3f0c2b6e-8a1d-4c5e-9b7a-1d2e3f4a5b6c"))?.id).toBe("a");
  });
});

describe("MCP access", () => {
  it("needs no sign-in, so anonymous visitors can use the listing tools", () => {
    expect((mcp as { auth?: unknown }).auth).toBeUndefined();
    expect(mcp.tools.map((tool) => tool.name)).toEqual(["search_listings", "find_listings_near", "get_listing_details", "request_listing_info"]);
  });

  it("only lets Listoria's own pages call it from a browser", () => {
    expect(mcp.allowedOrigins).toEqual([
      "https://find-your-spot.lovable.app",
      "https://id-preview--87f54d56-7b94-4a01-9a9c-ac6ebdb72da9.lovable.app",
    ]);
  });
});
