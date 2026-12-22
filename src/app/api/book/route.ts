export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getDb, appointment, availability } from "@/lib/db";
import { eq, and, gte, lt } from "drizzle-orm";

export async function POST(req: Request): Promise<Response> {
  try {
    const { workspaceId, clientName, clientEmail, startsAt, endsAt } =
      await req.json();

    if (!workspaceId || !clientName || !clientEmail || !startsAt || !endsAt) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "All fields are required" } },
        { status: 400 }
      );
    }

    const db = getDb();

    const existing = await db
      .select()
      .from(appointment)
      .where(
        and(
          eq(appointment.workspaceId, workspaceId),
          gte(appointment.startsAt, new Date(startsAt)),
          lt(appointment.startsAt, new Date(endsAt))
        )
      );

    if (existing.length > 0) {
      return NextResponse.json(
        { error: { code: "CONFLICT", message: "Time slot already booked" } },
        { status: 409 }
      );
    }

    const [booking] = await db
      .insert(appointment)
      .values({
        workspaceId,
        clientName,
        clientEmail,
        startsAt: new Date(startsAt),
        endsAt: new Date(endsAt),
      })
      .returning();

    return NextResponse.json({ booking });
  } catch (err) {
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } },
      { status: 500 }
    );
  }
}
