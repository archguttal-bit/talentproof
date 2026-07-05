import { NextResponse } from "next/server";
import { generateFeedback, generateAISuggestions } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const { type, ...params } = await request.json();

    if (type === "feedback") {
      const feedback = await generateFeedback(
        params.assessmentTitle,
        params.score,
        params.totalQuestions,
        params.correctAnswers,
        params.wrongTopics || []
      );
      return NextResponse.json({ feedback });
    }

    if (type === "suggestions") {
      const suggestions = await generateAISuggestions(params.skills || []);
      return NextResponse.json({ suggestions });
    }

    return NextResponse.json({ error: "Invalid request type" }, { status: 400 });
  } catch (error) {
    console.error("[gemini] Unhandled error:", error);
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
