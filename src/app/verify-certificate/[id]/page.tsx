import { db } from "@/lib/db";
import { evaluateResult } from "@/lib/resultEngine";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import VerifyClient from "./VerifyClient";

interface Props {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Verify Certificate | TalentProof",
  description: "Verify a TalentProof skill verification certificate",
};

export default async function VerifyCertificatePage({ params }: Props) {
  const { id } = await params;
  const certificate = db.certificates.findByCertificateId(id);

  if (!certificate) {
    notFound();
  }

  const user = db.users.findById(certificate.userId);

  const assessment = db.assessments.findById(certificate.assessmentId);

  const passingScore = assessment
    ? assessment.passingScore
    : certificate.totalQuestions > 0
      ? Math.round((certificate.correctAnswers / certificate.totalQuestions) * 100)
      : 60;

  const computedGrade = evaluateResult(certificate.score, passingScore).grade;

  return (
    <VerifyClient
      certificate={{
        id: certificate.certificateId,
        userName: user?.name ?? "Unknown",
        sessionTopic: certificate.assessmentTitle,
        score: certificate.score,
        totalQuestions: certificate.totalQuestions,
        grade: computedGrade,
        date: new Date(certificate.issuedAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        valid: true,
      }}
    />
  );
}
