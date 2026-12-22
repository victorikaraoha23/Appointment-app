export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth/token";
import { getDb } from "@/lib/db";
import { eq } from "drizzle-orm";
import { workspace } from "@/lib/db/schema";
import { validateBootEnv as validateAuthEnv } from "@/lib/auth/token";
import { validateBootEnv as validateDbEnv } from "@/lib/db";
import { pricingSchema } from "@/lib/validation";

validateAuthEnv();
validateDbEnv();

const getPaddleApiKey = () => {
  const key = process.env.PADDLE_API_KEY;
  if (!key) {
    throw new Error("PADDLE_API_KEY is not set");
  }
  return key;
};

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

    const body = await req.json();
    const validated = pricingSchema.safeParse(body);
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

    const { plan } = validated.data;

    const planPrices: Record<string, { amount: number; name: string }> = {
      free: { amount: 0, name: "Appointly Free" },
      pro: { amount: 1900, name: "Appointly Pro" },
      team: { amount: 4900, name: "Appointly Team" },
    };

    const planInfo = planPrices[plan];
    if (!planInfo) {
      return NextResponse.json(
        { error: { code: "INVALID_PLAN", message: "Invalid plan selected" } },
        { status: 400 }
      );
    }

    // Free plan: no payment needed
    if (planInfo.amount === 0) {
      return NextResponse.json({
        plan: "free",
        paymentRequired: false,
        message: "Free plan activated",
      });
    }

    const db = getDb();
    const [ws] = await db
      .select()
      .from(workspace)
      .where(eq(workspace.ownerId, payload.userId))
      .limit(1);

    if (!ws) {
      return NextResponse.json(
        { error: { code: "WORKSPACE_NOT_FOUND", message: "Workspace not found" } },
        { status: 404 }
      );
    }

    // Create Paddle checkout
    const checkoutRes = await fetch("https://api.paddle.com/v1/checkouts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getPaddleApiKey()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        items: [
          {
            price_id: plan,
            quantity: 1,
          },
        ],
        customer: {
          email: "customer@example.com",
        },
        custom_data: {
          workspace_id: ws.id,
          user_id: payload.userId,
          plan,
        },
        redirect_url: `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/payment/success`,
        disable_coupon: false,
        disable_promotion: false,
      }),
    });

    const checkoutData = await checkoutRes.json();

    if (!checkoutRes.ok) {
      console.error("Paddle API error:", checkoutData);
      return NextResponse.json(
        {
          error: {
            code: "PAYMENT_INIT_ERROR",
            message: checkoutData.error?.message || "Failed to initialize payment",
          },
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      plan,
      paymentRequired: true,
      paymentLink: checkoutData.checkout.url,
    });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } },
      { status: 500 }
    );
  }
}
