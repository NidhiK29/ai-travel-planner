"use client";
import { useEffect, useRef, useState } from "react";
import type { Stop } from "@/lib/types";
const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
let loading: Promise<void> | null = null;
function loadMaps() {
  const w = window as any;
  return (loading ??= new Promise<void>((resolve, reject) => {
    w.initTripMap = () => resolve();
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${KEY}&callback=initTripMap&loading=async`;
    s.onerror = () => { loading = null; s.remove(); reject(); };
    document.head.appendChild(s);
  }));
}
export default function TripMap({ stops }: { stops: Stop[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const pins = stops.filter((s) => s.lat !== null && s.lng !== null);
  useEffect(() => {
    if (!KEY || !pins.length) return;
    (window as any).gm_authFailure = () => setError(true);
    loadMaps().then(() => {
      if (!ref.current) return;
      const g = (window as any).google.maps;
      const map = new g.Map(ref.current, { mapTypeControl: false });
      const bounds = new g.LatLngBounds();
      pins.forEach((s, i) => {
        const position = { lat: s.lat!, lng: s.lng! };
        new g.Marker({ map, position, title: s.name, label: String(i + 1) });
        bounds.extend(position);
      });
      if (pins.length === 1) { map.setCenter(bounds.getCenter()); map.setZoom(14); } else map.fitBounds(bounds);
    }).catch(() => setError(true));
  }, [stops]);
  if (!KEY || error || !pins.length)
    return <div className="rounded-2xl border border-dashed border-ink/30 p-6 text-center text-sm">{!KEY ? "Map is off. Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to see pins." : error ? "The map could not load. Check your Maps key and billing." : "No coordinates are available for these stops."}</div>;
  return <div ref={ref} className="h-80 rounded-2xl" />;
}
