export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getDb, appointment, workspace } from "@/lib/db";
import { eq, and, lt, gt } from "drizzle-orm";
import { bookingSchema } from "@/lib/validation";
import { sendBookingConfirmation } from "@/lib/email";

const MAX_DURATION_MINUTES = 480; // 8 hours max booking

function requireEnv() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not set");
  }
}

export async function POST(req: Request): Promise<Response> {
  try {
    requireEnv();

    const body = await req.json();

    const validated = bookingSchema.safeParse(body);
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

    const { workspaceId, clientName, clientEmail, startsAt, endsAt } =
      validated.data;

    const startDate = new Date(startsAt);
    const endDate = new Date(endsAt);

    // Validate date range
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Invalid date format" } },
        { status: 400 }
      );
    }

    if (endDate <= startDate) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "End time must be after start time",
          },
        },
        { status: 400 }
      );
    }

    const durationMinutes = Math.round(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60)
    );

    if (durationMinutes > MAX_DURATION_MINUTES) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: `Booking duration cannot exceed ${MAX_DURATION_MINUTES} minutes`,
          },
        },
        { status: 400 }
      );
    }

    const db = getDb();

    // Check for overlap: new range [startsAt, endsAt) overlaps existing [startsAt, endsAt)
    // when existing.startsAt < new.endsAt AND existing.endsAt > new.startsAt
    const existing = await db
      .select()
      .from(appointment)
      .where(
        and(
          eq(appointment.workspaceId, workspaceId),
          lt(appointment.startsAt, endDate),
          gt(appointment.endsAt, startDate)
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
        startsAt: startDate,
        endsAt: endDate,
      })
      .returning();

    // Send confirmation email (non-blocking)
    try {
      const [ws] = await db
        .select()
        .from(workspace)
        .where(eq(workspace.id, workspaceId))
        .limit(1);

      if (ws) {
        await sendBookingConfirmation({
          clientEmail,
          clientName,
          businessName: ws.name,
          appointmentTime: startsAt,
          duration: durationMinutes,
          bookingId: booking.id,
        });
      }
    } catch (emailErr) {
      console.error("Email send error:", emailErr);
      // Don't fail the booking if email fails
    }

    return NextResponse.json({ booking });
  } catch (err) {
    console.error("Create booking error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } },
      { status: 500 }
    );
  }
}
