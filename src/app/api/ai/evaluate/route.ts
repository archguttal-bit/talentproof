import { NextResponse } from "next/server";
import { evaluateSessionAttempt } from "@/lib/ai/evaluator";

export async function POST(request: Request) {
  try {
    const {
      customQuestions,
      textAnswers,
      mcqQuestions,
      mcqAnswers,
      passingMarks,
    } = await request.json();

    if (passingMarks == null) {
      return NextResponse.json({ error: "passingMarks is required" }, { status: 400 });
    }

    const customQs = (customQuestions ?? []).map((q: any) => ({
      question: q.question || q,
      expectedAnswer: q.expectedAnswer,
    }));

    const result = await evaluateSessionAttempt(
      customQs,
      textAnswers ?? [],
      mcqQuestions ?? [],
      mcqAnswers ?? [],
      Number(passingMarks)
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("[ai/evaluate] Unhandled error:", error);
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
