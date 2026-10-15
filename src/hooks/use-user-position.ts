import { useEffect, useState } from "react";

/**
 * Returns the visitor's position only when they have already granted geolocation,
 * so browsing never triggers an unexpected permission prompt.
 */
export function useUserPosition() {
  const [position, setPosition] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator) || !navigator.permissions?.query) return;
    let cancelled = false;
    navigator.permissions
      .query({ name: "geolocation" as PermissionName })
      .then((status) => {
        if (cancelled || status.state !== "granted") return;
        navigator.geolocation.getCurrentPosition(
          (pos) => !cancelled && setPosition([pos.coords.latitude, pos.coords.longitude]),
          () => undefined,
          { maximumAge: 10 * 60 * 1000 },
        );
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  return position;
}

export function distanceKm(a: [number, number], b: [number, number]) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}
