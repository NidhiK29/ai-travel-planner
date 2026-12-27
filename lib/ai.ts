import { z } from "zod";
import type { Plan, TripInput } from "./types";
import { demoPlan } from "./demo";

const PlanSchema = z.object({
  summary: z.string(),
  days: z.array(z.object({
    title: z.string(),
    stops: z.array(z.object({
      time: z.string(),
      name: z.string(),
      description: z.string(),
      cost: z.number(),
      address: z.string(),
      lat: z.number(),
      lng: z.number(),
    })),
  })),
});

const SYSTEM = 'You are a travel planner. Reply only with JSON: {"summary":string,"days":[{"title":string,"stops":[{"time":string,"name":string,"description":string,"cost":number,"address":string,"lat":number,"lng":number}]}]}. Give exactly the requested number of days, with 3-4 real landmarks, restaurants or cafes per day, no repeats, short descriptions, per-person cost in INR, within budget if possible.';

export async function generatePlan(input: TripInput): Promise<Plan> {
  const key = process.env.AI_API_KEY;
  if (!key) return demoPlan(input);
  const base = process.env.AI_BASE_URL || "https://api.groq.com/openai/v1";
  const model = process.env.AI_MODEL || "openai/gpt-oss-120b";
  const format = model.includes("gpt-oss")
    ? {
        reasoning_effort: "low",
        response_format: { type: "json_schema", json_schema: { name: "trip", strict: true, schema: z.toJSONSchema(PlanSchema) } },
      }
    : { response_format: { type: "json_object" } };
  const signal = AbortSignal.timeout(20000);
  let problem = "";

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(`${base.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          ...format,
          messages: [
            { role: "system", content: SYSTEM },
            { role: "user", content: JSON.stringify(input) },
          ],
        }),
      });
      if (!res.ok) throw new Error(`${res.status}: ${(await res.text()).slice(0, 250)}`);

      const data = await res.json();
      const plan = PlanSchema.parse(JSON.parse(data.choices?.[0]?.message?.content ?? ""));
      if (plan.days.length < input.days || plan.days.some((d) => !d.stops.length))
        throw new Error("Days or stops are missing");

      return {
        demo: false,
        summary: plan.summary,
        days: plan.days.slice(0, input.days).map((d, i) => ({
          day: i + 1,
          title: d.title,
          stops: d.stops.slice(0, 4).map((s) => ({ ...s, verified: false })),
        })),
      };
    } catch (e) {
      if (signal.aborted) throw signal.reason;
      problem = e instanceof Error ? e.message.slice(0, 300) : "Unknown error";
      console.warn(`AI attempt ${attempt} failed:`, problem);
    }
  }
  throw new Error(`Could not generate the itinerary. ${problem}`);
}