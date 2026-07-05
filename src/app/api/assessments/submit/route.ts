import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateId } from "@/lib/utils";
import { evaluateResult } from "@/lib/resultEngine";

export async function POST(request: Request) {
  try {
    const { userId, assessmentId, answers } = await request.json();

    const user = db.users.findById(userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const assessment = db.assessments.findById(assessmentId);
    if (!assessment) {
      return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
    }

    let correct = 0;
    assessment.questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) correct++;
    });

    // score stored in certificate should be OUT OF 100
    const denom = assessment.totalQuestions || 1;
    const score = Math.round((correct / denom) * 100);

    const { passed, grade } = evaluateResult(score, assessment.passingScore);


    if (passed) {
      const cert = {
        id: generateId(),
        userId,
        assessmentId,
        assessmentTitle: assessment.title,
        score,
        totalQuestions: assessment.totalQuestions,
        correctAnswers: correct,
        issuedAt: new Date().toISOString(),
        certificateId: `TP-${new Date().getFullYear()}-${String(correct).padStart(3, "0")}`,
      };

      db.certificates.create(cert);

      const completed = [...new Set([...user.completedAssessments, assessmentId])];
      const certs = [...user.certificates, cert.id];
      db.users.update(userId, { completedAssessments: completed, certificates: certs });

      return NextResponse.json({
        score,
        correct,
        total: assessment.totalQuestions,
        passed,
        grade,
        certificate: cert,
      });
    }

    return NextResponse.json({
      score,
      correct,
      total: assessment.totalQuestions,
      passed,
      grade,
    });
  } catch (error) {
    console.error("[assessments/submit] Unhandled error:", error);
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
