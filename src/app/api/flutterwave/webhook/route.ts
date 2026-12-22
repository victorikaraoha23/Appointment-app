export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { createHash } from "crypto";

const getSecretKey = () => {
  const key = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!key) {
    throw new Error("FLUTTERWAVE_SECRET_KEY is not set");
  }
  return key;
};

const getVerifyHash = () => createHash("sha256").update(getSecretKey()).digest("hex");

export async function POST(req: Request): Promise<Response> {
  try {
    const body = await req.text();

    // Verify Flutterwave webhook signature
    const verifHash = req.headers.get("verif-hash");
    if (!verifHash || verifHash !== getVerifyHash()) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Invalid webhook signature" } },
        { status: 401 }
      );
    }

    const event = JSON.parse(body);

    switch (event.event_type) {
      case "charge.completed": {
        if (event.data.status === "successful") {
          console.log("Flutterwave payment successful:", {
            txRef: event.data.tx_ref,
            amount: event.data.amount,
            currency: event.data.currency,
            customer: event.data.customer.email,
          });
        }
        break;
      }
      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Flutterwave webhook error:", err);
    return NextResponse.json(
      { error: { code: "WEBHOOK_ERROR", message: "Webhook processing failed" } },
      { status: 500 }
    );
  }
}
