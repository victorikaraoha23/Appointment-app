export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getDb, appointment, availability } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function POST(req: Request): Promise<Response> {
  try {
    const body = await req.text();
    const signature = req.headers.get("paddle-signature");

    // In production, verify the Paddle webhook signature here
    // For now, parse the event

    const event = JSON.parse(body);

    switch (event.event_type) {
      case "subscription.created":
      case "subscription.updated":
      case "subscription.cancelled":
        // Handle subscription changes
        break;
      case "checkout.completed":
        // Handle successful payment
        break;
      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Paddle webhook error:", err);
    return NextResponse.json(
      { error: { code: "WEBHOOK_ERROR", message: "Webhook processing failed" } },
      { status: 500 }
    );
  }
}
