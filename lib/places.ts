import type { Plan } from "./types";
export async function verifyPlaces(plan: Plan, destination: string) {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return plan;
  await Promise.all(plan.days.flatMap((d) => d.stops).map(async (stop) => {
    try {
      const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        signal: AbortSignal.timeout(5000),
        headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": "places.formattedAddress,places.location,places.rating" },
        body: JSON.stringify({ textQuery: `${stop.name}, ${destination}`, pageSize: 1 }),
      });
      if (!res.ok) return console.warn("Places lookup failed:", res.status);
      const p = (await res.json()).places?.[0];
      if (!p) return;
      Object.assign(stop, { address: p.formattedAddress ?? stop.address, lat: p.location?.latitude ?? stop.lat, lng: p.location?.longitude ?? stop.lng, rating: p.rating, verified: true });
    } catch (e) {
      console.warn("Places lookup failed:", e);
    }
  }));
  return plan;
}
