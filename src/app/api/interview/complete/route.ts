import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateReport } from "@/lib/interview";

export async function POST(request: Request) {
  try {
    const { attemptId } = await request.json();
    if (!attemptId) {
      return NextResponse.json({ error: "attemptId is required" }, { status: 400 });
    }

    const state = db.interviews.findById(attemptId);
    if (!state) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    const completedRounds = state.rounds.filter((r) => r.answer && r.answer.trim().length > 0);

    let report;
    if (completedRounds.length > 0) {
      report = await generateReport(completedRounds);
    } else {
      report = {
        technical_knowledge: 1,
        communication: 1,
        confidence: 1,
        overall: 1,
        strengths: [],
        weaknesses: ["No answers provided"],
        summary: "Candidate did not provide any answers during the interview.",
      };
    }

    db.interviews.update(attemptId, { status: "completed", completedAt: new Date().toISOString(), report });
    db.attempts.update(attemptId, { status: "completed", completedAt: new Date().toISOString() });

    const session = await db.sessions.findById(state.sessionId);
    if (session) {
      const passed = report.overall >= session.passingMarks;
      const participants = [...(session.participants || [])];
      const attemptData = db.attempts.findById(attemptId);
      participants.push({
        email: attemptData?.candidateEmail || "",
        name: attemptData?.candidateName || "",
        score: report.overall,
        passed,
        completedAt: new Date().toISOString(),
      });
      await db.sessions.update(state.sessionId, { participants });
    }

    return NextResponse.json({ report, attemptId });
  } catch (error) {
    console.error("[interview/complete] Unhandled error:", error);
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
