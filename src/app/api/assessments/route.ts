import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const assessments = db.assessments.findAll();
    const safe = (assessments || []).map((a) => {
      const { questions, ...rest } = a as { questions?: unknown[] };
      return {
        ...rest,
        totalQuestions: Array.isArray(questions) ? questions.length : 0,
      };
    });
    return NextResponse.json(safe);
  } catch (error) {
    console.error("[assessments] Unhandled error:", error);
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
