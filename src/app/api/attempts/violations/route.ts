import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { Violation } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const { attemptId, violations } = await request.json();

    if (!attemptId || !Array.isArray(violations)) {
      return NextResponse.json(
        { error: "attemptId and violations array are required" },
        { status: 400 }
      );
    }

    const attempt = db.attempts.findById(attemptId);
    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    const existingViolations = attempt.violations || [];
    const merged = [...existingViolations];

    for (const v of violations as Violation[]) {
      const exists = merged.some(
        (m) => m.type === v.type && m.timestamp === v.timestamp
      );
      if (!exists) {
        merged.push(v);
      }
    }

    db.attempts.update(attemptId, { violations: merged });

    return NextResponse.json({ success: true, count: merged.length });
  } catch (error) {
    console.error("[attempts/violations] Unhandled error:", error);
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
