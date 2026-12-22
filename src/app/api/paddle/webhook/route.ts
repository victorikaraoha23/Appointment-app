export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { createHmac } from "crypto";

const getPaddleVerificationKey = () => {
  const key = process.env.PADDLE_VERIFICATION_KEY;
  if (!key) {
    throw new Error("PADDLE_VERIFICATION_KEY is not set");
  }
  return key;
};

export async function POST(req: Request): Promise<Response> {
  try {
    const body = await req.text();
    const signature = req.headers.get("paddle-signature");

    // Verify Paddle webhook signature
    if (!signature) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Missing paddle signature" } },
        { status: 401 }
      );
    }

    // Paddle signs the raw body. Verify the HMAC signature.
    const expectedSignature = createHmac("sha256", getPaddleVerificationKey())
      .update(body)
      .digest("hex");

    if (signature !== expectedSignature) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Invalid paddle signature" } },
        { status: 401 }
      );
    }

    const event = JSON.parse(body);

    switch (event.event_type) {
      case "subscription.created":
      case "subscription.updated":
      case "subscription.cancelled":
        // Handle subscription changes
        console.log("Paddle subscription event:", event.event_type, event.data);
        break;
      case "checkout.completed":
        // Handle successful payment
        console.log("Paddle checkout completed:", event.data);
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
