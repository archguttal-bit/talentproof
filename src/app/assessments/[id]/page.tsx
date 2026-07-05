"use client";

import { useState, useEffect, useRef, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/Providers";
import PremiumCertificate from "@/components/PremiumCertificate";
import { exportCertificate } from "@/lib/certificateExport";
import { evaluateResult } from "@/lib/resultEngine";
import type { Assessment } from "@/lib/types";

export default function AssessmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [started, setStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    correct: number;
    total: number;
    passed: boolean;
    certificate?: any;
    feedback?: string;
  } | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const certRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch(`/api/assessments/${id}`)
      .then((r) => r.json())
      .then((a) => {
        if (!a || a.error) {
          router.push("/assessments");
          return;
        }
        setAssessment(a);
        setTimeLeft(a.duration * 60);
        setAnswers(new Array(a.questions.length).fill(-1));
      })
      .catch(() => router.push("/assessments"));
  }, [id, router]);

  useEffect(() => {
    if (!started || !timeLeft || result) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, result]);

  const handleSubmit = async () => {
    if (!assessment || !user || submitting) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/assessments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          assessmentId: assessment.id,
          answers,
        }),
      });

      const data = await res.json();
      setResult(data);

      if (data.feedback === undefined) {
        const wrongTopics: string[] = [];
        assessment.questions.forEach((q, i) => {
          if (answers[i] !== q.correctAnswer) {
            wrongTopics.push(q.question.split(" ").slice(0, 4).join(" "));
          }
        });

        try {
          const feedbackRes = await fetch("/api/ai/feedback", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "feedback",
              assessmentTitle: assessment.title,
              score: data.score,
              totalQuestions: assessment.totalQuestions,
              correctAnswers: data.correct,
              wrongTopics: wrongTopics.slice(0, 3),
            }),
          });
          const feedbackData = await feedbackRes.json();
          setResult((prev) => prev ? { ...prev, feedback: feedbackData.feedback } : prev);
        } catch (e) {
          if (process.env.NODE_ENV === "development") console.error("[assessments/id] feedback fetch failed:", e);
        }
      }
      } catch (e) {
        if (process.env.NODE_ENV === "development") console.error("[assessments/id] submit failed:", e);
      } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  if (!assessment) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16" style={{ background: "#0F172A" }}>
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (result) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-16" style={{ background: "#0F172A" }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className={`absolute top-1/3 left-1/3 w-96 h-96 ${result.passed ? "bg-success/10" : "bg-danger/8"} rounded-full blur-[120px]`} />
          {result.passed && (
            <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-secondary/8 rounded-full blur-[100px]" />
          )}
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-lg relative"
        >
          <GlassCard glow={result.passed ? "success" : "accent"} hover={false} className={`p-8 md:p-10 border ${result.passed ? "border-success/20" : "border-danger/20"}`}>
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.3 }}
                className={`w-20 h-20 rounded-full bg-gradient-to-br ${result.passed ? "from-success to-secondary" : "from-danger to-accent"} flex items-center justify-center mx-auto mb-6 shadow-2xl`}
              >
                {result.passed ? (
                  <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                ) : (
                  <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                )}
              </motion.div>
              <h2 className={`text-2xl font-bold mb-2 ${result.passed ? "text-success" : "text-foreground"}`}>
                {result.passed ? "Assessment Passed" : "Assessment Complete"}
              </h2>
              <p className="text-text-muted text-sm">{assessment.title}</p>
            </div>

            <div className="text-center mb-8">
              <div className="relative inline-flex items-center justify-center">
                <svg className="w-32 h-32 -rotate-90">
                  <circle cx="64" cy="64" r="56" fill="none" stroke="currentColor" strokeWidth="6" className="text-white/10" />
                  <motion.circle
                    cx="64" cy="64" r="56" fill="none"
                    stroke={result.passed ? "#10B981" : "#EF4444"}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 56}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 56 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 56 * (1 - result.score / 100) }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  />
                </svg>
                <span className="absolute text-3xl font-bold">{result.score}%</span>
              </div>
              <p className="text-text-muted text-sm mt-4">
                {result.correct}/{result.total} correct answers
              </p>
            </div>

            {result.feedback && (
              <div className="p-4 rounded-xl bg-white/5 border border-border mb-6">
                <div className="flex gap-3">
                  <svg className="w-5 h-5 text-primary shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                  </svg>
                  <p className="text-sm text-text-muted leading-relaxed">{result.feedback}</p>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              {result.passed && (
                <Button
                  variant="gradient"
                  className="flex-1"
                  onClick={async () => {
                    try {
                      if (certRef.current) {
                        await exportCertificate(certRef.current, `certificate-${result.certificate?.certificateId || "download"}`);
                      }
                    } catch (e) {
                      if (process.env.NODE_ENV === "development") console.error("[assessments/id] download failed:", e);
                    }
                  }}
                >
                  Download Certificate
                </Button>
              )}
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => router.push("/assessments")}
              >
                Try Another
              </Button>
            </div>
          </GlassCard>
        </motion.div>

        {/* Hidden PremiumCertificate for html2canvas export */}
        {result.passed && assessment && (
          <div ref={certRef} style={{ position: "absolute", left: "-9999px", top: 0, pointerEvents: "none", opacity: 0 }}>
            <PremiumCertificate
              data={{
                certificateId: result.certificate?.certificateId || "",
                certificateDbId: result.certificate?.id || "",
                userName: user?.name || "Candidate",
                sessionTopic: assessment.title,
                score: Math.round(result.score / 10),
                grade: evaluateResult(Math.round(result.score / 10), 0).grade,
                date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
                day: new Date().toLocaleDateString("en-US", { weekday: "long" }),
              }}
            />
          </div>
        )}
      </div>
    );
  }

  if (!started) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center px-4" style={{ background: "#0F172A" }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-lg"
        >
          <GlassCard glow="primary" hover={false} className="p-8 md:p-10" style={{ background: "#111827" }}>
            <div className="text-center mb-8">
              <span className="text-6xl block mb-4">{assessment.icon}</span>
              <h1 className="text-2xl font-bold mb-2">{assessment.title}</h1>
              <p className="text-text-muted text-sm">{assessment.description}</p>
            </div>
            <div className="space-y-3 mb-8">
              {[
                { label: "Category", value: assessment.category },
                { label: "Difficulty", value: assessment.difficulty },
                { label: "Duration", value: `${assessment.duration} minutes` },
                { label: "Questions", value: assessment.totalQuestions },
                { label: "Passing Score", value: `${assessment.passingScore}%` },
              ].map((item) => (
                <div key={item.label} className="flex justify-between text-sm py-2 border-b border-border/50">
                  <span className="text-text-muted">{item.label}</span>
                  <span className="font-medium">{item.value}</span>
                </div>
              ))}
            </div>
            <Button
              variant="gradient"
              size="lg"
              className="w-full"
              onClick={() => {
                if (!user) router.push("/login");
                else setStarted(true);
              }}
            >
              {user ? "Start Assessment" : "Sign In to Start"}
            </Button>
          </GlassCard>
        </motion.div>
      </div>
    );
  }

  const question = assessment.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / assessment.questions.length) * 100;
  const isLast = currentQuestion === assessment.questions.length - 1;

  return (
    <div className="min-h-screen pt-16" style={{ background: "#0F172A" }}>
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        {/* Progress Bar & Timer - minimal animation */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-text-muted">
              Question {currentQuestion + 1} of {assessment.questions.length}
            </span>
            <span className={`text-sm font-mono font-bold ${timeLeft < 60 ? "text-danger" : "text-secondary"}`}>
              {formatTime(timeLeft)}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-secondary shadow-lg shadow-primary/30"
              style={{ width: `${progress}%`, transition: "width 0.3s ease" }}
            />
          </div>
        </div>

        {/* Question - minimal animation */}
        <div key={currentQuestion}>
          <GlassCard glow="none" hover={false} className="mb-6" style={{ background: "#111827" }}>
            <span className="text-xs text-primary font-medium mb-2 block">
              {assessment.category} &middot; {assessment.difficulty}
            </span>
            <h2 className="text-xl font-semibold mb-6 leading-relaxed">{question.question}</h2>
            <div className="space-y-3">
              {question.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    const newAnswers = [...answers];
                    newAnswers[currentQuestion] = idx;
                    setAnswers(newAnswers);
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                    answers[currentQuestion] === idx
                      ? "border-primary/50 bg-primary/10 text-primary"
                      : "border-border hover:border-primary/30 hover:bg-white/5 text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium ${
                        answers[currentQuestion] === idx
                          ? "bg-primary text-white"
                          : "bg-white/5 text-text-muted"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span className="text-sm">{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </GlassCard>

          <div className="flex justify-between">
            <Button
              variant="ghost"
              onClick={() => setCurrentQuestion((p) => Math.max(0, p - 1))}
              disabled={currentQuestion === 0}
            >
              &larr; Previous
            </Button>

            {isLast ? (
              <Button
                variant="gradient"
                loading={submitting}
                onClick={handleSubmit}
                disabled={answers.includes(-1)}
              >
                Submit Assessment
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={() => setCurrentQuestion((p) => Math.min(assessment.questions.length - 1, p + 1))}
                disabled={answers[currentQuestion] === -1}
              >
                Next &rarr;
              </Button>
            )}
          </div>
        </div>

        {/* Question Dots */}
        <div className="flex justify-center gap-2 mt-8">
          {assessment.questions.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentQuestion(idx)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                idx === currentQuestion
                  ? "bg-primary scale-125 shadow-sm shadow-primary/50"
                  : answers[idx] !== -1
                  ? "bg-primary/40"
                  : "bg-white/10 hover:bg-white/20"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
