export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth/token";
import { getDb, availability } from "@/lib/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

function requireEnv() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not set");
  }
}

const updateSchema = z.object({
  isActive: z.boolean().optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format").optional(),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format").optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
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

    const { id } = await params;
    const body = await req.json();
    const validated = updateSchema.safeParse(body);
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

    const db = getDb();
    const [existing] = await db
      .select()
      .from(availability)
      .where(eq(availability.id, id));

    if (!existing) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Availability not found" } },
        { status: 404 }
      );
    }

    const [updated] = await db
      .update(availability)
      .set(validated.data)
      .where(eq(availability.id, id))
      .returning();

    return NextResponse.json({ availability: updated });
  } catch (err) {
    console.error("Update availability error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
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

    const { id } = await params;
    const db = getDb();
    const [existing] = await db
      .select()
      .from(availability)
      .where(eq(availability.id, id));

    if (!existing) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Availability not found" } },
        { status: 404 }
      );
    }

    await db.delete(availability).where(eq(availability.id, id));

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete availability error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } },
      { status: 500 }
    );
  }
}
