"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import GlassCard from "@/components/ui/GlassCard";
import { useAuth } from "@/components/Providers";
import type { Session } from "@/lib/types";

export default function SessionTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ name?: string }>;
}) {
  const { code } = use(params);
  const { name: candidateName } = use(searchParams);
  const { user } = useAuth();
  const router = useRouter();

  const [session, setSession] = useState<Session | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [mcqAnswers, setMcqAnswers] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const customCount = session?.customQuestions.length ?? 0;
  const totalQuestions = customCount + (session?.aiQuestions?.length ?? 0);
  const isMcqQuestion = session ? currentQuestion >= customCount : false;

  useEffect(() => {
    if (!user) { router.push(`/login?redirect=/attempt/${code}`); return; }
    if (!candidateName) { router.push(`/attempt?code=${code}`); return; }

    fetch(`/api/sessions?code=${code}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { router.push("/attempt"); return; }
        setSession(data);
        setAnswers(new Array(data.customQuestions.length).fill(""));
        setMcqAnswers(new Array(data.aiQuestions?.length ?? 0).fill(-1));
        setLoading(false);
      })
      .catch(() => { router.push("/attempt"); setLoading(false); });
  }, [code, user, candidateName, router]);

  const handleSubmit = async () => {
    if (!session || !user) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/sessions/attempt/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionCode: code,
          userId: user.id,
          name: candidateName,
          email: user.email,
          answers,
          mcqAnswers,
          passingMarks: session.passingMarks,
        }),
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        const data = await res.json();
        setError(data.error || "Submission failed");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#0F172A" }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <GlassCard glow="success" hover={false} className="p-8 md:p-10 text-center border border-success/20">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
              className="w-20 h-20 rounded-full bg-gradient-to-br from-success to-secondary flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-success/30"
            >
              <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </motion.div>
            <h2 className="text-2xl font-bold mb-2">Test Submitted!</h2>
            <p className="text-text-muted text-sm mb-8">
              Your answers have been recorded. Your recruiter will review them and update your score.
            </p>
            <Button variant="gradient" onClick={() => router.push("/attempt")}>
              Back to Home
            </Button>
          </GlassCard>
        </motion.div>
      </div>
    );
  }

  if (!session || totalQuestions === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#0F172A" }}>
        <GlassCard glow="primary" hover={false} className="p-8 text-center">
          <p className="text-text-muted">No questions in this session</p>
          <Button variant="secondary" className="mt-4" onClick={() => router.push("/attempt")}>
            Go Back
          </Button>
        </GlassCard>
      </div>
    );
  }

  const progress = ((currentQuestion + 1) / totalQuestions) * 100;
  const isLast = currentQuestion === totalQuestions - 1;
  const allTextAnswered = answers.every((a) => a.trim().length > 0);
  const allMcqAnswered = mcqAnswers.every((a) => a !== -1);
  const allAnswered = allTextAnswered && allMcqAnswered;

  const textQuestion = !isMcqQuestion ? session.customQuestions[currentQuestion] : null;
  const mcqQuestion = isMcqQuestion
    ? session.aiQuestions[currentQuestion - customCount]
    : null;

  return (
    <div className="min-h-screen py-16" style={{ background: "#0F172A" }}>
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-text-muted">
              Question {currentQuestion + 1} of {totalQuestions}
            </span>
            <span className="text-sm text-text-muted">
              {session.subject}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-secondary shadow-lg shadow-primary/30"
              style={{ width: `${progress}%`, transition: "width 0.3s ease" }}
            />
          </div>
        </div>

        <GlassCard glow="none" hover={false} className="mb-6" style={{ background: "#111827" }}>
          <span className="text-xs text-primary font-medium mb-3 block">
            {session.sessionName} &middot; {isMcqQuestion ? "Multiple Choice" : "Written Answer"}
          </span>

          {textQuestion && (
            <>
              <h2 className="text-xl font-semibold mb-6 leading-relaxed">{textQuestion}</h2>
              <textarea
                value={answers[currentQuestion]}
                onChange={(e) => {
                  const newAnswers = [...answers];
                  newAnswers[currentQuestion] = e.target.value;
                  setAnswers(newAnswers);
                }}
                placeholder="Type your answer here..."
                rows={8}
                className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all duration-300 resize-vertical"
              />
            </>
          )}

          {mcqQuestion && (
            <>
              <h2 className="text-xl font-semibold mb-6 leading-relaxed">{mcqQuestion.question}</h2>
              <div className="space-y-3">
                {mcqQuestion.options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      const newAnswers = [...mcqAnswers];
                      newAnswers[currentQuestion - customCount] = idx;
                      setMcqAnswers(newAnswers);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                      mcqAnswers[currentQuestion - customCount] === idx
                        ? "border-primary/50 bg-primary/10 text-primary"
                        : "border-border hover:border-primary/30 hover:bg-white/5 text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium ${
                          mcqAnswers[currentQuestion - customCount] === idx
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
            </>
          )}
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
              disabled={!allAnswered}
            >
              Submit Test
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={() => setCurrentQuestion((p) => Math.min(totalQuestions - 1, p + 1))}
              disabled={!isMcqQuestion ? false : mcqAnswers[currentQuestion - customCount] === -1}
            >
              Next &rarr;
            </Button>
          )}
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-danger bg-danger/10 rounded-xl px-4 py-3 mt-4 text-center"
          >
            {error}
          </motion.p>
        )}

        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: customCount }).map((_, idx) => (
            <button
              key={`text-${idx}`}
              onClick={() => setCurrentQuestion(idx)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                idx === currentQuestion
                  ? "bg-primary scale-125 shadow-sm shadow-primary/50"
                  : answers[idx]?.trim()
                  ? "bg-primary/40"
                  : "bg-white/10 hover:bg-white/20"
              }`}
            />
          ))}
          {Array.from({ length: session.aiQuestions?.length ?? 0 }).map((_, idx) => (
            <button
              key={`mcq-${idx}`}
              onClick={() => setCurrentQuestion(customCount + idx)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                customCount + idx === currentQuestion
                  ? "bg-primary scale-125 shadow-sm shadow-primary/50"
                  : mcqAnswers[idx] !== -1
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
