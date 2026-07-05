import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const code = searchParams.get("code");

    if (code) {
      const session = await db.sessions.findByCode(code);
      if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
      return NextResponse.json(session);
    }

    if (!userId) {
      return NextResponse.json({ error: "userId or code required" }, { status: 400 });
    }
    const sessions = await db.sessions.findByCreatedBy(userId);
    return NextResponse.json(sessions);
  } catch (error) {
    console.error("[sessions] Unhandled error:", error);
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
