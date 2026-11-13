// Approximate location centroids for listing locations. These are not exact business addresses.
export const LOCATION_COORDS: Record<string, [number, number]> = {
  "Austin, TX": [30.2672, -97.7431],
  "Bend, OR": [44.0582, -121.3153],
  "Beverly Hills, CA": [34.0736, -118.4004],
  "Boulder, CO": [40.0150, -105.2705],
  "Brooklyn, NY": [40.6782, -73.9442],
  "Buckhead, Atlanta": [33.8487, -84.3733],
  "Burlington, VT": [44.4759, -73.2121],
  "Capitol Hill, Seattle": [47.6235, -122.3175],
  "Charleston, SC": [32.7765, -79.9311],
  "Chelsea, Manhattan": [40.7465, -74.0014],
  "Chicago, IL": [41.8781, -87.6298],
  "Columbus, OH": [39.9612, -82.9988],
  "Denver, CO": [39.7392, -104.9903],
  "Georgetown, DC": [38.9076, -77.0723],
  "Greenpoint, Brooklyn": [40.7298, -73.9540],
  "Highlands, Denver": [39.7647, -105.0178],
  "Lower East Side, NY": [40.7158, -73.9842],
  "Midtown, Manhattan": [40.7549, -73.9840],
  "Minneapolis, MN": [44.9778, -93.2650],
  "Mission District, SF": [37.7599, -122.4148],
  "Nashville, TN": [36.1627, -86.7816],
  "North End, Boston": [42.3647, -71.0542],
  "Pacific Heights, SF": [37.7925, -122.4382],
  "Pearl District, Portland": [45.5274, -122.6819],
  "Portland, OR": [45.5152, -122.6784],
  "Raleigh, NC": [35.7796, -78.6382],
  "River North, Chicago": [41.8924, -87.6341],
  "Santa Monica, CA": [34.0195, -118.4912],
  "Scottsdale, AZ": [33.4942, -111.9261],
  "Silver Lake, LA": [34.0869, -118.2702],
  "SoHo, Manhattan": [40.7233, -74.0030],
  "South Beach, Miami": [25.7826, -80.1340],
  "South Congress, Austin": [30.2500, -97.7500],
  "Tribeca, Manhattan": [40.7163, -74.0086],
  "Venice Beach, CA": [33.9850, -118.4695],
  "West Hollywood, CA": [34.0900, -118.3617],
  "West Village, NY": [40.7358, -74.0036],
  "Wicker Park, Chicago": [41.9088, -87.6796],
  "Williamsburg, Brooklyn": [40.7081, -73.9571],
  "Asheville, NC": [35.5951, -82.5515],
  "Bellevue, WA": [47.6101, -122.2015],
  "Brookline, MA": [42.3318, -71.1212],
  "East Austin, TX": [30.2622, -97.7186],
  "Highland Park, LA": [34.1117, -118.1924],
  "Nob Hill, SF": [37.7930, -122.4161],
  "Park Slope, Brooklyn": [40.6710, -73.9814],
  "Portland, ME": [43.6591, -70.2568],
  "Salt Lake City, UT": [40.7608, -111.8910],
  "SoMa, San Francisco": [37.7785, -122.4056],
};

export function coordsFor(location: string, id: string): [number, number] | null {
  const base = LOCATION_COORDS[location];
  if (!base) return null;
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) hash = (hash * 31 + id.charCodeAt(index)) | 0;
  const jitterLat = ((hash % 1000) / 1000 - 0.5) * 0.012;
  const jitterLng = (((hash >> 10) % 1000) / 1000 - 0.5) * 0.012;
  return [base[0] + jitterLat, base[1] + jitterLng];
}

export interface LocatedListing {
  location: string;
}

export const MAX_ASSISTANT_NEARBY_DISTANCE_KM = 100;

export function inferKnownLocation(value: string): string | undefined {
  const query = value.toLocaleLowerCase();
  const locationNames = [...new Set(Object.keys(LOCATION_COORDS).flatMap((location) => location.split(",").map((part) => part.trim())))]
    .filter((name) => name.length > 2)
    .sort((a, b) => b.length - a.length);
  return locationNames.find((name) => query.includes(name.toLocaleLowerCase()));
}

export function filterByApproximateDistance<T extends LocatedListing>(
  listings: T[],
  origin: [number, number],
  maxDistanceKm = MAX_ASSISTANT_NEARBY_DISTANCE_KM,
): T[] {
  return sortByApproximateDistance(listings, origin).filter((listing) => {
    const coordinates = LOCATION_COORDS[listing.location];
    return coordinates !== undefined && distanceKm(origin, coordinates) <= maxDistanceKm;
  });
}

export function isValidCoordinates(latitude: unknown, longitude: unknown): latitude is number {
  return typeof latitude === "number" && Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
    typeof longitude === "number" && Number.isFinite(longitude) && Math.abs(longitude) <= 180;
}

export function distanceKm(a: [number, number], b: [number, number]): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = radians(b[0] - a[0]);
  const dLng = radians(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(radians(a[0])) * Math.cos(radians(b[0])) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export function sortByApproximateDistance<T extends LocatedListing>(
  listings: T[],
  origin: [number, number],
): T[] {
  return listings
    .map((listing, index) => ({
      listing,
      index,
      distance: LOCATION_COORDS[listing.location]
        ? distanceKm(origin, LOCATION_COORDS[listing.location])
        : Number.POSITIVE_INFINITY,
    }))
    .sort((a, b) => a.distance - b.distance || a.index - b.index)
    .map(({ listing }) => listing);
}