import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const ALLOWED_FIELDS = new Set([
  "name",
  "bio",
  "skills",
  "position",
  "company",
  "avatar",
]);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    const user = db.users.findById(id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const filtered: Record<string, unknown> = {};
    for (const key of Object.keys(updates)) {
      if (ALLOWED_FIELDS.has(key)) {
        filtered[key] = updates[key];
      }
    }

    if (Object.keys(filtered).length === 0) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    db.users.update(id, filtered);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[auth/update] Unhandled error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : String(error),
        stack:
          process.env.NODE_ENV === "development"
            ? error instanceof Error
              ? error.stack
              : undefined
            : undefined,
      },
      { status: 500 }
    );
  }
}
