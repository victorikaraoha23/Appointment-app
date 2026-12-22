export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth/token";
import { getDb, appointment } from "@/lib/db";
import { eq, and, gte, lt } from "drizzle-orm";
import { validateBootEnv as validateAuthEnv } from "@/lib/auth/token";
import { validateBootEnv as validateDbEnv } from "@/lib/db";

validateAuthEnv();
validateDbEnv();

export async function GET(req: Request): Promise<Response> {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Missing or invalid token" } },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const payload = await verifyToken(token);

    const db = getDb();
    const rows = await db
      .select()
      .from(appointment)
      .where(eq(appointment.workspaceId, payload.workspaceId))
      .orderBy(appointment.startsAt);

    return NextResponse.json({ bookings: rows });
  } catch (err) {
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } },
      { status: 500 }
    );
  }
}

export async function POST(req: Request): Promise<Response> {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Missing or invalid token" } },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const payload = await verifyToken(token);

    const { clientName, clientEmail, startsAt, endsAt } = await req.json();

    if (!clientName || !clientEmail || !startsAt || !endsAt) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "clientName, clientEmail, startsAt, and endsAt are required" } },
        { status: 400 }
      );
    }

    const db = getDb();

    // Check for overlap
    const existing = await db
      .select()
      .from(appointment)
      .where(
        and(
          eq(appointment.workspaceId, payload.workspaceId),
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
        workspaceId: payload.workspaceId,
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
