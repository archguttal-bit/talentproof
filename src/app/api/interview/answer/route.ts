import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { evaluateAnswer, generateNextQuestion } from "@/lib/interview";

export async function POST(request: Request) {
  try {
    const { attemptId, answer } = await request.json();
    if (!attemptId || answer == null) {
      return NextResponse.json({ error: "attemptId and answer are required" }, { status: 400 });
    }

    const state = db.interviews.findById(attemptId);
    if (!state) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    if (state.status === "completed") {
      return NextResponse.json({ error: "Interview already completed" }, { status: 400 });
    }

    const currentRound = state.rounds[state.rounds.length - 1];
    if (!currentRound) {
      return NextResponse.json({ error: "No active question" }, { status: 400 });
    }

    const evaluation = await evaluateAnswer(currentRound.question, answer);

    currentRound.answer = answer;
    currentRound.evaluation = evaluation;

    const isLastRound = state.currentRound >= state.totalRounds;
    let nextQuestion: { question: string; category: string } | null = null;

    if (!isLastRound) {
      const next = await generateNextQuestion(
        state.subject,
        state.rounds,
        state.customQuestions
      );
      nextQuestion = next;
    }

    if (nextQuestion) {
      const nextRound = {
        round: state.currentRound + 1,
        question: nextQuestion.question,
        category: nextQuestion.category,
        answer: "",
        evaluation: {
          technical_knowledge: 0,
          communication: 0,
          confidence: 0,
          feedback: "",
        },
      };
      state.rounds.push(nextRound);
      state.currentRound = state.currentRound + 1;
    }

    db.interviews.update(attemptId, {
      rounds: state.rounds,
      currentRound: state.currentRound,
    });

    return NextResponse.json({
      evaluation,
      nextQuestion: nextQuestion
        ? { question: nextQuestion.question, category: nextQuestion.category }
        : null,
      currentRound: state.currentRound,
      totalRounds: state.totalRounds,
      isComplete: !nextQuestion || state.currentRound >= state.totalRounds,
    });
  } catch (error) {
    console.error("[interview/answer] Unhandled error:", error);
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
