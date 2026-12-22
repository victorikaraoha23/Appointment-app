export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { validateBootEnv as validateAuthEnv } from "@/lib/auth/token";
import { validateBootEnv as validateDbEnv } from "@/lib/db";

export async function GET(): Promise<Response> {
  try {
    validateAuthEnv();
    validateDbEnv();
    return NextResponse.json({ status: "ok", service: "appointly", timestamp: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json(
      { status: "error", service: "appointly", error: (err as Error).message },
      { status: 500 }
    );
  }
}
