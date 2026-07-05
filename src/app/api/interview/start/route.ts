import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateFirstQuestion } from "@/lib/interview";
import type { InterviewState } from "@/lib/types";

const TOTAL_ROUNDS = 7;

export async function POST(request: Request) {
  try {
    const { attemptId } = await request.json();
    if (!attemptId) {
      return NextResponse.json({ error: "attemptId is required" }, { status: 400 });
    }

    const attempt = db.attempts.findById(attemptId);
    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    const session = await db.sessions.findById(attempt.sessionId);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const existing = db.interviews.findById(attemptId);
    if (existing) {
      if (existing.status === "completed") {
        return NextResponse.json({ state: existing, question: null });
      }
      const lastRound = existing.rounds[existing.rounds.length - 1];
      if (lastRound && !lastRound.answer) {
        return NextResponse.json({ state: existing, question: { question: lastRound.question, category: lastRound.category } });
      }
      if (existing.currentRound >= existing.totalRounds) {
        return NextResponse.json({ state: existing, question: null });
      }
      return NextResponse.json({ state: existing, question: null });
    }

    const { question, category } = await generateFirstQuestion(
      session.subject,
      session.customQuestions
    );

    const interviewState: InterviewState = {
      attemptId,
      sessionId: session.id,
      subject: session.subject,
      customQuestions: session.customQuestions || [],
      currentRound: 1,
      totalRounds: Math.max(TOTAL_ROUNDS, (session.customQuestions?.length || 0) + 3),
      rounds: [
        {
          round: 1,
          question,
          category,
          answer: "",
          evaluation: {
            technical_knowledge: 0,
            communication: 0,
            confidence: 0,
            feedback: "",
          },
        },
      ],
      status: "in-progress",
      startedAt: new Date().toISOString(),
    };

    db.interviews.create(interviewState);

    return NextResponse.json({
      state: interviewState,
      question: { question, category },
    });
  } catch (error) {
    console.error("[interview/start] Unhandled error:", error);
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
