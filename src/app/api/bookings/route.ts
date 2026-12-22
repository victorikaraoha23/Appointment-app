export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth/token";
import { getDb, appointment } from "@/lib/db";
import { eq, desc } from "drizzle-orm";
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
      .orderBy(desc(appointment.startsAt));

    return NextResponse.json({ bookings: rows });
  } catch (err) {
    console.error("Get bookings error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } },
      { status: 500 }
    );
  }
}
