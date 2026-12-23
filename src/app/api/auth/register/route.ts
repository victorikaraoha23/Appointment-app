export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/password";
import { signToken } from "@/lib/auth/token";
import { getDb, user, workspace } from "@/lib/db";
import { eq } from "drizzle-orm";
import { registerSchema } from "@/lib/validation";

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

    const validated = registerSchema.safeParse(body);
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
    const existing = await db
      .select()
      .from(user)
      .where(eq(user.email, email));

    if (existing.length > 0) {
      return NextResponse.json(
        { error: { code: "DUPLICATE", message: "User already exists" } },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const [newUser] = await db
      .insert(user)
      .values({ email, passwordHash })
      .returning();

    const [newWorkspace] = await db
      .insert(workspace)
      .values({ name: `${email}'s workspace`, ownerId: newUser.id })
      .returning();

    const token = await signToken({
      userId: newUser.id,
      workspaceId: newWorkspace.id,
    });

    return NextResponse.json({
      user: { id: newUser.id, email: newUser.email },
      token,
      workspaceId: newWorkspace.id,
    });
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } },
      { status: 500 }
    );
  }
}
