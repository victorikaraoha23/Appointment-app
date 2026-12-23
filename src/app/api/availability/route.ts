export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth/token";
import { getDb, availability } from "@/lib/db";
import { desc } from "drizzle-orm";
import { availabilitySchema } from "@/lib/validation";

function requireEnv() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not set");
  }
}

export async function GET(req: Request): Promise<Response> {
  try {
    requireEnv();

    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Missing or invalid token" } },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    await verifyToken(token);

    const db = getDb();
    const rows = await db
      .select()
      .from(availability)
      .orderBy(desc(availability.dayOfWeek));

    return NextResponse.json({ availabilities: rows });
  } catch (err) {
    console.error("Get availability error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } },
      { status: 500 }
    );
  }
}

export async function POST(req: Request): Promise<Response> {
  try {
    requireEnv();

    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Missing or invalid token" } },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const payload = await verifyToken(token);

    const body = await req.json();
    const validated = availabilitySchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: validated.error.errors[0].message,
          },
        },
        { status: 400 }
      );
    }

    const { dayOfWeek, startTime, endTime, isActive } = validated.data;
    const db = getDb();

    const [newAvailability] = (await db
      .insert(availability)
      .values({
        workspaceId: payload.workspaceId!,
        dayOfWeek,
        startTime,
        endTime,
        isActive: isActive ?? true,
      })
      .returning()) as any[];

    return NextResponse.json({ availability: newAvailability });
  } catch (err) {
    console.error("Create availability error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } },
      { status: 500 }
    );
  }
}
