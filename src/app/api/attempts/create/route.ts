import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateId } from "@/lib/utils";
import type { Attempt } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const { sessionId, candidateUserId, candidateName, candidateEmail } =
      await request.json();

    if (!sessionId || !candidateUserId || !candidateName) {
      return NextResponse.json(
        { error: "sessionId, candidateUserId, and candidateName are required" },
        { status: 400 }
      );
    }

    const existing = db.attempts.findBySessionAndUser(sessionId, candidateUserId);
    if (existing && existing.status === "in-progress") {
      return NextResponse.json(existing);
    }

    const attempt: Attempt = {
      id: generateId(),
      sessionId,
      candidateUserId,
      candidateEmail: candidateEmail || "",
      candidateName,
      status: "in-progress",
      startedAt: new Date().toISOString(),
    };

    db.attempts.create(attempt);
    return NextResponse.json(attempt, { status: 201 });
  } catch (error) {
    console.error("[attempts/create] Unhandled error:", error);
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
