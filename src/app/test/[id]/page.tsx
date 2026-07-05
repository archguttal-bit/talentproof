"use client";

import { useState, useEffect, use, useRef, type MutableRefObject } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/Providers";
import AntiCheatProvider, { useAntiCheat } from "@/components/AntiCheatProvider";
import { getSecurityStatus, getWarningLimit, requestFullscreen } from "@/lib/secure-exam-engine";
import BrandLogo from "@/components/BrandLogo";
import type { Session } from "@/lib/types";

const TEST_DURATION = 20 * 60;

function TestContent({ sessionId, submitFnRef }: { sessionId: string; submitFnRef?: MutableRefObject<(() => void) | null> }) {
  const { user } = useAuth();
  const router = useRouter();
  const { state: antiCheatState, examLocked, start: startAntiCheat, stop: stopAntiCheat, getViolations } = useAntiCheat();

  const [session, setSession] = useState<Session | null>(null);
  const [candidateName, setCandidateName] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [mcqAnswers, setMcqAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(TEST_DURATION);
  const [attemptId, setAttemptId] = useState<string | null>(null);

  const [fullscreenReady, setFullscreenReady] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [result, setResult] = useState<{
    score: number;
    correctCount: number;
    totalQuestions: number;
    passed: boolean;
    grade: string;
    passingMarks: number;
    textScore: number;
    mcqCorrect: number;
    mcqTotal: number;
    certificate?: { id: string; certificateId: string };
  } | null>(null);
  const [error, setError] = useState("");
  const [showMobileNav, setShowMobileNav] = useState(false);

  const customCount = session?.customQuestions.length ?? 0;
  const totalQuestions = customCount + (session?.aiQuestions?.length ?? 0);
  const isMcq = session ? currentQuestion >= customCount : false;
  const progress = totalQuestions > 0 ? ((currentQuestion + 1) / totalQuestions) * 100 : 0;
  const isLast = currentQuestion === totalQuestions - 1;

  const allAnswered =
    answers.every((a) => a.trim().length > 0) &&
    mcqAnswers.every((a) => a !== -1);

  const submitRef = useRef<(() => Promise<void>) | null>(null);

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const handleSubmit = async (forced = false) => {
    if (!session || !user || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setError("");

    stopAntiCheat();

    try {
      const res = await fetch("/api/sessions/attempt/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session.id,
          userId: user.id,
          name: candidateName,
          email: user.email,
          answers,
          mcqAnswers,
          passingMarks: session.passingMarks,
          forcedSubmission: forced,
          violations: getViolations(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const passed = data.passed === true;
        localStorage.removeItem(`test-${sessionId}`);
        const resultData = {
          score: data.score,
          grade: data.grade,
          passed,
          passingMarks: data.passingMarks,
          sessionTopic: session?.sessionName,
          userName: candidateName || user?.name,
          certificate: data.certificate,
          correctCount: data.correctCount,
          totalQuestions: data.totalQuestions,
          failedDueToCheating: data.failedDueToCheating,
        };
        sessionStorage.setItem("resultData", JSON.stringify(resultData));
        if (passed) {
          router.push("/pass");
        } else {
          router.push("/fail");
        }
      } else {
        const d = await res.json();
        setError(d.error || "Submission failed");
        submittingRef.current = false;
        setSubmitting(false);
      }
    } catch {
      setError("Something went wrong.");
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const forcedSubmit = () => handleSubmit(true);
  submitRef.current = () => handleSubmit(false);
  if (submitFnRef) submitFnRef.current = forcedSubmit;

  const handleAutoSubmit = () => {
    handleSubmit(true);
  };

  const handleStartAssessment = () => {
    setFullscreenError(false);
    requestFullscreen().then((ok) => {
      if (!ok) {
        setFullscreenError(true);
        return;
      }
      setFullscreenReady(true);
      startAntiCheat();
    });
  };

  useEffect(() => {
    if (!fullscreenReady || !user) {
      if (!user) router.push(`/login?redirect=/test/${sessionId}`);
      return;
    }

    const saved = localStorage.getItem(`test-${sessionId}`);
    if (saved) {
      try {
        const p = JSON.parse(saved);
        if (Date.now() - p.updatedAt < 3_600_000) {
          setAnswers(p.answers ?? []);
          setMcqAnswers(p.mcqAnswers ?? []);
          setCurrentQuestion(p.currentQuestion ?? 0);
          setTimeLeft(p.timeLeft ?? TEST_DURATION);
        } else {
          localStorage.removeItem(`test-${sessionId}`);
        }
      } catch { /* ignore */ }
    }

    Promise.all([
      fetch(`/api/sessions/${sessionId}`).then((r) => r.json()),
      fetch(`/api/attempts/lookup?sessionId=${sessionId}&userId=${user.id}`).then((r) => r.json()),
    ])
      .then(([sessionData, attemptData]) => {
        if (sessionData.error) { router.push("/join-session"); return; }
        if (attemptData.error) { router.push("/join-session"); return; }

        setSession(sessionData);
        setCandidateName(attemptData.candidateName || user.name);
        setAttemptId(attemptData.id);
        setAnswers((p) => (p.length ? p : new Array(sessionData.customQuestions.length).fill("")));
        setMcqAnswers((p) =>
          p.length ? p : new Array(sessionData.aiQuestions?.length ?? 0).fill(-1)
        );
        setLoading(false);
      })
      .catch(() => { router.push("/join-session"); setLoading(false); });
  }, [fullscreenReady, sessionId, user, router, startAntiCheat]);

  useEffect(() => {
    if (loading || result || examLocked) return;
    const t = setInterval(() => {
      setTimeLeft((p) => (p <= 1 ? 0 : p - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [loading, result, examLocked]);

  useEffect(() => {
    if (timeLeft === 0 && !result && session && !submitting && !submittingRef.current) {
      submitRef.current?.();
    }
  }, [timeLeft, result, session, submitting]);

  useEffect(() => {
    if (!session || result || loading) return;
    const data = { answers, mcqAnswers, currentQuestion, timeLeft, updatedAt: Date.now() };
    localStorage.setItem(`test-${sessionId}`, JSON.stringify(data));
  }, [answers, mcqAnswers, currentQuestion, timeLeft, session, result, loading, sessionId]);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  // Log violations to backend on change
  useEffect(() => {
    if (!attemptId || antiCheatState.violations.length === 0) return;
    fetch("/api/attempts/violations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        attemptId,
        violations: antiCheatState.violations,
      }),
    }).catch(() => {});
  }, [antiCheatState.violations, attemptId]);

  // Security status
  const securityStatus = result ? "safe" : getSecurityStatus(antiCheatState);
  const securityColor =
    securityStatus === "critical" ? "#EF4444"
    : securityStatus === "warning" ? "#FBBF24"
    : "#10B981";

  if (!fullscreenReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ background: "#0F172A" }}>
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-primary/30">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-2">Secure Exam Mode</h1>
          <p className="text-text-muted text-sm mb-8">
            This assessment requires fullscreen mode to ensure academic integrity.
            Click the button below to begin.
          </p>
          <button
            onClick={handleStartAssessment}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-medium text-sm hover:opacity-90 transition-all shadow-lg shadow-primary/25"
          >
            Start Assessment
          </button>
          {fullscreenError && (
            <p className="text-sm text-danger bg-danger/10 rounded-xl px-4 py-3 mt-4">
              Fullscreen was denied. Please allow fullscreen and try again, or use a different browser.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0F172A" }}>
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session || totalQuestions === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#0F172A" }}>
        <div className="text-center">
          <p className="text-text-muted mb-4">No questions in this session</p>
          <button onClick={() => router.push("/join-session")} className="px-6 py-2.5 rounded-xl border border-border text-sm text-text-muted hover:text-foreground hover:border-foreground/30 transition-all">Go Back</button>
        </div>
      </div>
    );
  }

  const textQuestion = !isMcq ? session.customQuestions[currentQuestion] : null;
  const mcqQuestion = isMcq ? session.aiQuestions[currentQuestion - customCount] : null;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#0F172A" }}>
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#0F172A]/95 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center justify-between h-14 md:h-16 px-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="hidden md:block -ml-2">
              <BrandLogo size="navbar" watermark />
            </div>
            <button onClick={() => setShowMobileNav((p) => !p)} className="md:hidden p-2 -ml-2 rounded-lg hover:bg-white/5 text-text-muted hover:text-foreground transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
            <span className="font-semibold text-sm md:text-base truncate max-w-[160px] md:max-w-[300px]">{session.sessionName}</span>
          </div>
          <div className="flex items-center gap-4 md:gap-6">
            {/* Security status bar */}
            {!result && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium"
                style={{ background: `${securityColor}15`, border: `1px solid ${securityColor}30` }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: securityColor, boxShadow: `0 0 6px ${securityColor}` }} />
                <span style={{ color: securityColor }}>Secure Exam</span>
                <span style={{ color: "#6B7280" }}>|</span>
                <span style={{ color: securityColor }}>
                  Warnings: {antiCheatState.warningCount}/{getWarningLimit()}
                </span>
              </motion.div>
            )}
            <span className="text-xs md:text-sm text-text-muted hidden sm:block">{currentQuestion + 1} / {totalQuestions}</span>
            <span className={`text-base md:text-lg font-mono font-bold min-w-[56px] text-right ${timeLeft < 60 ? "text-danger animate-pulse" : "text-primary"}`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>
        <div className="h-0.5 bg-white/5">
          <div className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-300 ease-out" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <div className="flex flex-1 pt-[58px] md:pt-[66px]">
        <aside className={`fixed left-0 top-[58px] md:top-[66px] bottom-0 w-20 md:w-24 bg-[#111827] border-r border-white/5 z-30 overflow-y-auto transition-transform duration-200 ${showMobileNav ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
          <div className="p-3 md:p-4 space-y-1.5">
            {Array.from({ length: totalQuestions }).map((_, idx) => {
              const isText = idx < customCount;
              const answered = isText ? (answers[idx]?.trim()?.length ?? 0) > 0 : mcqAnswers[idx - customCount] !== -1;
              return (
                <button key={idx} onClick={() => { if (examLocked) return; setCurrentQuestion(idx); setShowMobileNav(false); }} disabled={examLocked}
                  className={`w-full aspect-square rounded-xl flex items-center justify-center text-xs md:text-sm font-medium transition-all duration-200 ${
                    idx === currentQuestion ? "bg-primary text-white shadow-lg shadow-primary/30 scale-110"
                    : answered ? "bg-primary/20 text-primary" : "bg-white/5 text-text-muted hover:bg-white/10 hover:text-foreground"
                  }`} title={`Question ${idx + 1}`}>
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </aside>

        <main className="flex-1 ml-0 md:ml-24 px-4 md:px-8 py-6 md:py-10">
          <div className="max-w-3xl mx-auto">
            <span className="inline-block text-xs text-primary/70 font-medium mb-4 bg-primary/10 px-3 py-1 rounded-full">
              {isMcq ? "Multiple Choice" : "Written Answer"}
            </span>
            <AnimatePresence mode="wait">
              <motion.div key={currentQuestion} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                {textQuestion && (
                  <div className="space-y-6">
                    <h2 className="text-lg md:text-xl font-semibold leading-relaxed">{textQuestion}</h2>
                    <textarea value={answers[currentQuestion]} onChange={(e) => { if (examLocked) return; const n = [...answers]; n[currentQuestion] = e.target.value; setAnswers(n); }}
                      placeholder="Type your answer here..." rows={8} readOnly={examLocked}
                      className={`w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-foreground placeholder:text-text-muted/40 focus:outline-none transition-all duration-300 resize-vertical ${examLocked ? "opacity-50 cursor-not-allowed" : "focus:ring-2 focus:ring-primary/30 focus:border-primary/50"}`} />
                  </div>
                )}
                {mcqQuestion && (
                  <div className="space-y-6">
                    <h2 className="text-lg md:text-xl font-semibold leading-relaxed">{mcqQuestion.question}</h2>
                    <div className="space-y-3">
                      {mcqQuestion.options.map((option, idx) => {
                        const selected = mcqAnswers[currentQuestion - customCount] === idx;
                        return (
                          <button key={idx} onClick={() => { if (examLocked) return; const n = [...mcqAnswers]; n[currentQuestion - customCount] = idx; setMcqAnswers(n); }} disabled={examLocked}
                            className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                              examLocked ? "opacity-50 cursor-not-allowed" : ""
                            } ${
                              selected ? "border-primary/50 bg-primary/10 text-primary" : "border-white/10 hover:border-primary/30 hover:bg-white/[0.04] text-foreground"
                            }`}>
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium shrink-0 ${selected ? "bg-primary text-white" : "bg-white/5 text-text-muted"}`}>
                                {String.fromCharCode(65 + idx)}
                              </div>
                              <span className="text-sm">{option}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between mt-8 gap-3">
              <button onClick={() => setCurrentQuestion((p) => Math.max(0, p - 1))} disabled={currentQuestion === 0 || examLocked}
                className="px-5 py-2.5 rounded-xl border border-white/10 text-sm text-text-muted hover:text-foreground hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                &larr; Previous
              </button>
              {isLast ? (
                <button onClick={() => handleSubmit(false)} disabled={!allAnswered || submitting || examLocked}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-medium text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-all shadow-lg shadow-primary/25">
                  {submitting ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Submitting...</span> : "Submit Test"}
                </button>
              ) : (
                <button onClick={() => setCurrentQuestion((p) => Math.min(totalQuestions - 1, p + 1))} disabled={examLocked}
                  className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-all disabled:opacity-30 disabled:cursor-not-allowed">
                  Next &rarr;
                </button>
              )}
            </div>

            {error && <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-danger bg-danger/10 rounded-xl px-4 py-3 mt-4 text-center">{error}</motion.p>}
          </div>
        </main>
      </div>

      {showMobileNav && <div className="fixed inset-0 bg-black/50 z-20 md:hidden" onClick={() => setShowMobileNav(false)} />}
    </div>
  );
}

export default function TestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: sessionId } = use(params);
  const submitFnRef = useRef<(() => void) | null>(null);

  return (
    <AntiCheatProvider onAutoSubmit={() => submitFnRef.current?.()}>
      <TestContent sessionId={sessionId} submitFnRef={submitFnRef} />
    </AntiCheatProvider>
  );
}
