import { describe, expect, it } from "vitest";
import { assistantListingUrl, filterByApproximateDistance, inferAssistantCategory, inferKnownLocation, isValidCoordinates, normalizeAssistantSearchTerm, sortByApproximateDistance } from "@/lib/assistant-search";

describe("assistant listing helpers", () => {
  it("sanitizes listing query text and caps it at 100 characters", () => {
    expect(normalizeAssistantSearchTerm("Sushi, (Austin)%*" )).toBe("Sushi Austin");
    expect(normalizeAssistantSearchTerm("x".repeat(120))).toHaveLength(100);
  });

  it("accepts only finite coordinates within geographic bounds", () => {
    expect(isValidCoordinates(30.27, -97.74)).toBe(true);
    expect(isValidCoordinates(91, 0)).toBe(false);
    expect(isValidCoordinates(0, Number.NaN)).toBe(false);
  });

  it("orders approximate nearby listings by distance and keeps unknown locations last", () => {
    const listings = [
      { id: "unknown", location: "Unknown" },
      { id: "near", location: "Austin, TX" },
      { id: "far", location: "Chicago, IL" },
    ];
    expect(sortByApproximateDistance(listings, [30.2672, -97.7431]).map(({ id }) => id)).toEqual(["near", "far", "unknown"]);
  });

  it("keeps nearby results within 100 km and excludes unknown coordinates", () => {
    const listings = [
      { id: "near", location: "Asheville, NC" },
      { id: "far", location: "Chicago, IL" },
      { id: "unknown", location: "Unknown" },
    ];
    expect(filterByApproximateDistance(listings, [35.5951, -82.5515]).map(({ id }) => id)).toEqual(["near"]);
  });

  it("extracts a known city from a category search so results stay location-specific", () => {
    expect(inferKnownLocation("Find a wellness studio in Asheville")).toBe("Asheville");
  });

  it("creates a detail link for each real listing id", () => {
    expect(assistantListingUrl("e0dc-id")).toBe("/listing/e0dc-id");
  });

  it("maps common service requests to their live listing categories", () => {
    expect(inferAssistantCategory("Find a wellness studio")).toBe("Fitness & Wellness");
    expect(inferAssistantCategory("Looking for a beauty spa")).toBe("Beauty & Spa");
    expect(inferAssistantCategory("Need a plumber")).toBe("Home Services");
    expect(inferAssistantCategory("Show something nearby")).toBeUndefined();
  });
});