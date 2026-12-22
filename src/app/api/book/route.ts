export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getDb, appointment, workspace } from "@/lib/db";
import { eq, and, gte, lt, gt } from "drizzle-orm";
import { bookingSchema } from "@/lib/validation";
import { sendBookingConfirmation } from "@/lib/email";

export async function POST(req: Request): Promise<Response> {
  try {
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

    const db = getDb();

    // Check for overlap: new range [startsAt, endsAt) overlaps existing [startsAt, endsAt)
    // when existing.startsAt < new.endsAt AND existing.endsAt > new.startsAt
    const existing = await db
      .select()
      .from(appointment)
      .where(
        and(
          eq(appointment.workspaceId, workspaceId),
          lt(appointment.startsAt, new Date(endsAt)),
          gt(appointment.endsAt, new Date(startsAt))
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

    // Send confirmation email (non-blocking)
    try {
      const ws = await db
        .select()
        .from(workspace)
        .where(eq(workspace.id, workspaceId))
        .limit(1);

      if (ws.length > 0) {
        await sendBookingConfirmation({
          clientEmail,
          clientName,
          businessName: ws[0].name,
          appointmentTime: startsAt,
          duration: Math.round(
            (new Date(endsAt).getTime() - new Date(startsAt).getTime()) /
              (1000 * 60)
          ),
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
