import { NextResponse } from "next/server";
import { db } from "@/lib/db";
type Ctx = { params: Promise<{ id: string }> };
const fail = (e: unknown) => NextResponse.json({ error: e instanceof Error ? e.message : "Unknown error" }, { status: 500 });

export async function GET(_: Request, { params }: Ctx) {
  try {
    const trip = await db.trip.findUnique({ where: { id: (await params).id } });
    return trip ? NextResponse.json(trip) : NextResponse.json({ error: "Trip not found." }, { status: 404 });
  } catch (e) { return fail(e); }
}
export async function DELETE(_: Request, { params }: Ctx) {
  try {
    await db.trip.deleteMany({ where: { id: (await params).id } });
    return NextResponse.json({ ok: true });
  } catch (e) { return fail(e); }
}
