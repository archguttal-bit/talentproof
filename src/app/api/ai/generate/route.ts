import { NextResponse } from "next/server";
import { generateQuestionsForSession } from "@/lib/ai/question-generator";
import { headers } from "next/headers";

export async function POST(request: Request) {
  try {
    const { subject, count, userId } = await request.json();

    if (!subject || count == null) {
      return NextResponse.json({ error: "Subject and count are required" }, { status: 400 });
    }

    const headersList = await headers();
    const ip = headersList.get("x-forwarded-for") || "unknown";

    const result = await generateQuestionsForSession(subject, Number(count), userId, ip);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      questions: result.questions,
      ...(result.warning ? { warning: result.warning } : {}),
    });
  } catch (err) {
    console.error("[ai/generate] Unhandled error:", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : String(err),
        stack:
          process.env.NODE_ENV === "development"
            ? err instanceof Error
              ? err.stack
              : undefined
            : undefined,
      },
      { status: 500 }
    );
  }
}
