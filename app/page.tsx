"use client";
import { FormEvent, useEffect, useState } from "react";
import { Badge, Card, Field } from "@/components/ui";
import TripMap from "@/components/TripMap";
import type { Trip } from "@/lib/types";

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error ?? `Request failed (${res.status})`);
  return data;
}

export default function Home() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [form, setForm] = useState({ destination: "", days: "3", budget: "15000", interests: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const report = (e: Error) => setError(e.message);
  useEffect(() => { api<Trip[]>("/api/trips").then(setTrips).catch(report); }, []);
  const bind = (k: keyof typeof form) => ({ value: form[k], onChange: (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value }) });

  async function generate(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const t = await api<Trip>("/api/trips", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      setTrip(t); setTrips((all) => [t, ...all].slice(0, 20));
    } catch (err) { report(err as Error); } finally { setBusy(false); }
  }
  async function show(id: string) {
    setError(""); setOpen(false);
    try { setTrip(await api<Trip>(`/api/trips/${id}`)); } catch (err) { report(err as Error); }
  }
  async function remove(id: string) {
    if (!confirm("Delete this trip?")) return;
    try {
      await api(`/api/trips/${id}`, { method: "DELETE" });
      if (trip?.id === id) setTrip(null);
      setTrips(await api<Trip[]>("/api/trips"));
    } catch (err) { report(err as Error); }
  }

  const stops = trip?.plan.days.flatMap((d) => d.stops) ?? [];
  const total = stops.reduce((sum, s) => sum + s.cost, 0);
  let pin = 0; // matches map marker numbers

  return (
    <>
      <header className="relative z-20 bg-ink text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between p-4">
          <h1 className="text-2xl font-extrabold">AI Travel Planner</h1>
          <button onClick={() => setOpen(!open)} aria-expanded={open} className="rounded-full bg-marigold px-4 py-2 text-sm font-bold text-ink">Saved trips ({trips.length})</button>
        </div>
        {open && (
          <ul className="absolute right-4 max-h-96 w-80 max-w-[90vw] overflow-auto rounded-xl bg-white p-2 text-ink shadow-xl">
            {!trips.length && <li className="p-3 text-sm">No saved trips yet.</li>}
            {trips.map((t) => (
              <li key={t.id} className="flex items-center gap-2 rounded-lg hover:bg-mist">
                <button onClick={() => show(t.id)} className="flex-1 p-3 text-left"><b>{t.destination}</b><br /><span className="text-xs">{t.days} days, {inr(t.budget)}, {new Date(t.createdAt).toLocaleDateString("en-IN")}</span></button>
                <button onClick={() => remove(t.id)} aria-label={`Delete ${t.destination} trip`} className="p-3 text-sm text-red-700">Delete</button>
              </li>
            ))}
          </ul>
        )}
      </header>

      <main className="mx-auto grid max-w-6xl items-start gap-6 p-4 lg:grid-cols-[340px_1fr]">
        <Card className="border-t-4 border-t-rani lg:sticky lg:top-4">
          <form onSubmit={generate} className="space-y-4">
            <h2 className="text-2xl font-bold">Where to next?</h2>
            <Field label="Destination" placeholder="Jaipur or Manali" required maxLength={80} {...bind("destination")} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Days (1 to 7)" type="number" min={1} max={7} required {...bind("days")} />
              <Field label="Budget (₹)" type="number" min={1} step={1} required {...bind("budget")} />
            </div>
            <Field label="Interests" placeholder="Forts, street food, cafes" maxLength={300} {...bind("interests")} />
            <button disabled={busy} suppressHydrationWarning className="w-full rounded-lg bg-rani py-3 font-bold text-white hover:brightness-110">{busy ? "Generating…" : "Generate Itinerary"}</button>
            {error && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm break-words text-red-800">{error}</p>}
          </form>
        </Card>

        {!trip ? (
          <Card className="py-24 text-center">
            <h2 className="text-3xl font-bold">No Trip Selected Yet</h2>
            <p className="mt-2 text-ink/70">Fill in the form, or open a saved trip.</p>
          </Card>
        ) : (
          <section className="min-w-0 space-y-6">
            <Card>
              <h2 className="text-4xl font-extrabold break-words">{trip.destination}</h2>
              <p className="mt-2">{trip.plan.summary}</p>
              {trip.plan.demo && <p className="mt-2 text-sm font-semibold text-rani">Demo mode: sample data, not AI-generated.</p>}
              <p className="mt-4 text-xl font-bold">{inr(total)} <span className="text-sm font-normal">estimated of {inr(trip.budget)} budget</span></p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-mist"><div className={`h-full ${total > trip.budget ? "bg-red-600" : "bg-emerald-600"}`} style={{ width: `${Math.min(100, (total / trip.budget) * 100)}%` }} /></div>
              <p className="mt-1 text-sm">{total > trip.budget ? `${inr(total - trip.budget)} over budget` : `${inr(trip.budget - total)} left`}</p>
            </Card>
            <TripMap stops={stops} />
            {trip.plan.days.map((d) => (
              <Card key={d.day}>
                <h3 className="text-xl font-bold">Day {d.day}: {d.title.replace(/^Day \d+:?\s*/, "")}</h3>
                <ol className="mt-4 ml-3 border-l-2 border-dashed border-rani/40">
                  {d.stops.map((s, i) => (
                    <li key={i} className="relative pb-5 pl-6 last:pb-0">
                      <span className="absolute -left-3 grid size-6 place-items-center rounded-full bg-rani text-xs font-bold text-white">{s.lat !== null && s.lng !== null ? ++pin : "•"}</span>
                      <p className="text-sm font-semibold text-rani">{s.time}</p>
                      <div className="flex flex-wrap items-center gap-2"><h4 className="font-bold">{s.name}</h4><Badge ok={s.verified} /></div>
                      <p className="text-sm text-ink/80">{s.description}</p>
                      <p className="mt-1 text-sm">{inr(s.cost)}{s.rating ? `, rated ${s.rating} ★` : ""}</p>
                      <p className="text-xs text-ink/60">{s.address}</p>
                    </li>
                  ))}
                </ol>
              </Card>
            ))}
          </section>
        )}
      </main>
    </>
  );
}
