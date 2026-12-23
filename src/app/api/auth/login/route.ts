export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/password";
import { signToken } from "@/lib/auth/token";
import { getDb, user, workspace } from "@/lib/db";
import { eq } from "drizzle-orm";
import { loginSchema } from "@/lib/validation";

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

    const validated = loginSchema.safeParse(body);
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

    const { email, password } = validated.data;

    const db = getDb();
    const [existing] = await db
      .select()
      .from(user)
      .where(eq(user.email, email));

    // Always run password comparison even if user not found, to prevent
    // timing attacks that reveal whether an email exists.
    let passwordOk = false;
    if (existing) {
      passwordOk = await verifyPassword(password, existing.passwordHash);
    } else {
      await verifyPassword(password, "dummy-hash-for-timing-protection");
    }

    if (!existing || !passwordOk) {
      return NextResponse.json(
        { error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" } },
        { status: 401 }
      );
    }

    const [ws] = await db
      .select()
      .from(workspace)
      .where(eq(workspace.ownerId, existing.id))
      .limit(1);

    if (!ws) {
      return NextResponse.json(
        { error: { code: "WORKSPACE_NOT_FOUND", message: "No workspace found for user" } },
        { status: 404 }
      );
    }

    const token = await signToken({
      userId: existing.id,
      workspaceId: ws.id,
    });

    return NextResponse.json({
      user: { id: existing.id, email: existing.email },
      token,
      workspaceId: ws.id,
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } },
      { status: 500 }
    );
  }
}
