import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateId } from "@/lib/utils";
import { evaluateSessionAttempt } from "@/lib/ai/evaluator";
import { generateCertificateId } from "@/lib/certificate-id";
import type { Participant, Certificate, Violation } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const { sessionCode, sessionId, userId, name, email, answers, mcqAnswers, passingMarks, forcedSubmission, violations } =
      await request.json();

    if ((!sessionCode && !sessionId) || !userId || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const session = sessionId
      ? await db.sessions.findById(sessionId)
      : await db.sessions.findByCode(sessionCode);

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const user = db.users.findById(userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Save violations to attempt
    const attemptId = sessionId ? db.attempts.findBySessionAndUser(sessionId, userId)?.id : null;
    if (attemptId && Array.isArray(violations) && violations.length > 0) {
      db.attempts.update(attemptId, {
        violations: violations as Violation[],
        forcedSubmission: !!forcedSubmission,
      });
    }

    const customQuestions = session.customQuestions.map((q) => ({
      question: q,
      expectedAnswer: undefined,
    }));

    const result = await evaluateSessionAttempt(
      customQuestions,
      answers ?? [],
      session.aiQuestions ?? [],
      mcqAnswers ?? [],
      Number(passingMarks ?? session.passingMarks)
    );

    const violationCount = Array.isArray(violations) ? violations.length : 0;
    const failedDueToCheating = violationCount >= 3;

    if (failedDueToCheating) {
      result.passed = false;
      result.grade = "Fail";
    }

    const participant: Participant = {
      email,
      name,
      score: result.score,
      passed: result.passed,
      completedAt: new Date().toISOString(),
      forcedSubmission: !!forcedSubmission,
      failedDueToCheating,
      violationCount,
    };

    const updatedParticipants = [...(session.participants || []), participant];
    await db.sessions.update(session.id, { participants: updatedParticipants });

    const completed = [...new Set([...(user.completedAssessments || []), session.id])];
    db.users.update(userId, { completedAssessments: completed });

    // STRICT RULE: Certificate only for passed candidates
    let certificate: { id: string; certificateId: string } | undefined = undefined;

    if (result.passed === true) {
      let certId = generateCertificateId();
      while (db.certificates.findByCertificateId(certId)) {
        certId = generateCertificateId();
      }

      const cert: Certificate = {
        id: generateId(),
        userId,
        assessmentId: session.id,
        assessmentTitle: session.sessionName,
        score: result.score,
        totalQuestions: result.totalQuestions,
        correctAnswers: result.correctCount,
        issuedAt: new Date().toISOString(),
        certificateId: certId,
        sessionId: session.id,
      };

      db.certificates.create(cert);
      db.users.update(userId, {
        certificates: [...new Set([...(user.certificates || []), cert.id])],
      });

      certificate = { id: cert.id, certificateId: cert.certificateId };
    }

    console.log("========== DEBUG SUBMIT API ==========");
    console.log("Correct Answers:", result.correctCount);
    console.log("Score:", result.score);
    console.log("Passing Marks:", Number(passingMarks ?? session.passingMarks));
    console.log("Passed:", result.passed);
    console.log("Certificate Allowed:", result.passed === true);
    console.log("========================================");

    return NextResponse.json({
      success: true,
      participant,
      score: result.score,
      totalQuestions: result.totalQuestions,
      correctCount: result.correctCount,
      passed: result.passed,
      grade: result.grade,
      passingMarks: result.passingMarks,
      textScore: result.textScore,
      mcqCorrect: result.mcqCorrect,
      mcqTotal: result.mcqTotal,
      certificate: result.passed === true ? certificate : undefined,
      forcedSubmission: !!forcedSubmission,
      failedDueToCheating,
      violationCount,
    });
  } catch (error) {
    console.error("[sessions/attempt/submit] Unhandled error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : String(error),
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
