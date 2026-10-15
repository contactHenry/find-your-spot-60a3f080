import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, MapPin } from "lucide-react";
import { coordsFor } from "@/lib/location-coords";
import type { Listing } from "@/lib/supabase-queries";

interface ListingsMapProps {
  listings: Listing[];
  isLoading: boolean;
}

// Custom pin styled with brand navy + signal yellow
const pinIcon = L.divIcon({
  className: "",
  html: `<div style="
    width:28px;height:28px;border-radius:50% 50% 50% 0;
    background:#002757;transform:rotate(-45deg);
    border:2px solid #FCBA03;box-shadow:0 2px 6px rgba(0,0,0,0.3);
    display:flex;align-items:center;justify-content:center;">
    <div style="width:8px;height:8px;border-radius:50%;background:#FCBA03;transform:rotate(45deg);"></div>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -26],
});

const ListingsMap = ({ listings, isLoading }: ListingsMapProps) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const mapped = useMemo(() => {
    return listings
      .map((l) => {
        const c = coordsFor(l.location, l.id);
        return c ? { ...l, lat: c[0], lng: c[1] } : null;
      })
      .filter(Boolean) as (Listing & { lat: number; lng: number })[];
  }, [listings]);

  const center = useMemo<[number, number]>(() => {
    if (mapped.length === 0) return [39.5, -98.35]; // US center fallback
    const lat = mapped.reduce((s, m) => s + m.lat, 0) / mapped.length;
    const lng = mapped.reduce((s, m) => s + m.lng, 0) / mapped.length;
    return [lat, lng];
  }, [mapped]);

  // Auto-zoom based on spread
  const zoom = useMemo(() => {
    if (mapped.length <= 1) return 12;
    const lats = mapped.map((m) => m.lat);
    const lngs = mapped.map((m) => m.lng);
    const span = Math.max(
      Math.max(...lats) - Math.min(...lats),
      Math.max(...lngs) - Math.min(...lngs)
    );
    if (span < 0.05) return 13;
    if (span < 0.5) return 11;
    if (span < 5) return 6;
    return 4;
  }, [mapped]);

  return (
    <div>
      {isLoading ? (
        <Skeleton className="h-[560px] w-full rounded-3xl" />
      ) : mapped.length === 0 ? (
        <p className="surface px-6 py-16 text-center text-muted-foreground">No mappable listings match these filters.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
          {/* Map */}
          <div className="isolate overflow-hidden rounded-3xl border border-border/70 xl:col-span-3" style={{ height: 560 }}>
            <MapContainer
              key={mapped.map((m) => m.id).join(",")}
              center={center}
              zoom={zoom}
              scrollWheelZoom={false}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {mapped.map((l) => (
                <Marker
                  key={l.id}
                  position={[l.lat, l.lng]}
                  icon={pinIcon}
                  eventHandlers={{ click: () => setActiveId(l.id) }}
                >
                  <Popup>
                    <div className="w-48">
                      <img src={l.image_url} alt={l.title} className="mb-2 h-24 w-full rounded-lg object-cover" />
                      <div className="font-bold text-sm mb-0.5">{l.title}</div>
                      <div className="text-xs text-muted-foreground mb-1">{l.location}</div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-current" /> {Number(l.rating).toFixed(1)}
                        </span>
                        <span>{l.price_range}</span>
                      </div>
                      <Link to={`/listing/${l.id}`} className="block mt-2 text-xs font-medium text-primary underline">
                        View listing →
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          {/* Side list synced with map */}
          <div className="max-h-[560px] space-y-3 overflow-y-auto pr-1 xl:col-span-2">
            {mapped.map((l) => {
              const active = activeId === l.id;
              return (
                <Link
                  key={l.id}
                  to={`/listing/${l.id}`}
                  onMouseEnter={() => setActiveId(l.id)}
                  className={`flex gap-4 rounded-2xl border bg-card p-3 transition-all ${
                    active ? "border-primary shadow-soft" : "border-border/70 hover:border-foreground/20"
                  }`}
                >
                  <img src={l.image_url} alt={l.title} className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-display font-semibold">{l.title}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                      <MapPin className="h-3 w-3" /> {l.location}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-current" /> {Number(l.rating).toFixed(1)}
                      </span>
                      <span className="text-muted-foreground">{l.price_range}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ListingsMap;
