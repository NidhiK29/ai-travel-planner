import { allowRequest } from "@/lib/ratelimit";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generatePlan } from "@/lib/ai";
import { verifyPlaces } from "@/lib/places";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const message = (e: unknown) => (e instanceof Error ? e.message : "Unknown error");

export async function GET() {
  try {
    return NextResponse.json(await db.trip.findMany({ orderBy: { createdAt: "desc" }, take: 20 }));
  } catch (e) {
    return fail(`Database error: ${message(e)}`, 500);
  }
}

export async function POST(req: Request) {
  try {
    const b = await req.json().catch(() => ({}));
    const input = { destination: String(b.destination ?? "").trim(), days: Number(b.days), budget: Number(b.budget), interests: String(b.interests ?? "").trim().slice(0, 300) };
    if (!input.destination || input.destination.length > 80) return fail("Enter a destination (up to 80 characters).", 400);
    if (!Number.isInteger(input.days) || input.days < 1 || input.days > 7) return fail("Days must be from 1 to 7.", 400);
    if (!Number.isInteger(input.budget) || input.budget < 1 || input.budget > 100000000) return fail("Budget must be a whole rupee amount up to ₹10 crore.", 400);
    if (!(await allowRequest(req))) return fail("Trip limit reached. Please try again later.", 429);
    const plan = await verifyPlaces(await generatePlan(input), input.destination);
    return NextResponse.json(await db.trip.create({ data: { ...input, plan } }), { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.name === "TimeoutError") return fail("The AI took longer than 20 seconds. Try again or choose fewer days.", 504);
    return fail(message(e), 500);
  }
}
