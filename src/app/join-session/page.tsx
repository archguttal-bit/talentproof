"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/Providers";

interface PendingSession {
  sessionId: string;
  code: string;
  sessionName: string;
  subject: string;
  passingMarks: number;
  totalQuestions: number;
}

export default function JoinSessionPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [code, setCode] = useState("");
  const [step, setStep] = useState<"code" | "details">("code");
  const [pending, setPending] = useState<PendingSession | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [warning, setWarning] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("pendingSession");
    if (stored) {
      try {
        const p = JSON.parse(stored) as PendingSession;
        if (user) {
          setPending(p);
          setName(user.name);
          setStep("details");
          localStorage.removeItem("pendingSession");
        }
      } catch { /* ignore */ }
    }
  }, [user]);

  const validateCode = async () => {
    const digits = code.replace(/\D/g, "");
    if (digits.length !== 6) {
      setError("Code must be exactly 6 digits");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`/api/sessions?code=${digits}`);
      const data = await res.json();
      if (!res.ok || data.error) {
        setError("Invalid or expired session code.");
        setLoading(false);
        return;
      }

      const totalQ = (data.customQuestions?.length ?? 0) + (data.aiQuestions?.length ?? 0);

      if (!user) {
        localStorage.setItem(
          "pendingSession",
          JSON.stringify({
            sessionId: data.id,
            code: digits,
            sessionName: data.sessionName,
            subject: data.subject,
            passingMarks: data.passingMarks,
            totalQuestions: totalQ,
          })
        );
        router.push(`/login?redirect=/join-session`);
        setLoading(false);
        return;
      }

      setPending({
        sessionId: data.id,
        code: digits,
        sessionName: data.sessionName,
        subject: data.subject,
        passingMarks: data.passingMarks,
        totalQuestions: totalQ,
      });
      setName(user.name);
      setStep("details");
    } catch {
      setError("Failed to validate code. Please try again.");
    }
    setLoading(false);
  };

  const handleStartAssessment = async () => {
    if (!pending || !user || !name.trim()) return;
    setLoading(true);
    setError("");
    setWarning("");

    try {
      const attemptRes = await fetch("/api/attempts/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: pending.sessionId,
          candidateUserId: user.id,
          candidateName: name.trim(),
          candidateEmail: user.email,
        }),
      });

      const attemptData = await attemptRes.json();
      if (!attemptRes.ok) {
        setError(attemptData.error || "Failed to start assessment");
        setLoading(false);
        return;
      }

      const customCount = pending.totalQuestions;
      const remaining = 10 - customCount;
      const res = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: pending.sessionId }),
      });

      if (!res.ok) {
        setError("AI question generation failed. Please retry.");
        setLoading(false);
        return;
      }

      const data = await res.json();
      if (data.warning) {
        setWarning(data.warning);
      }

      if (data.totalQuestions !== 10) {
        setError("Question generation failed. Expected 10 questions.");
        setLoading(false);
        return;
      }

      router.push(`/test/${pending.sessionId}`);
    } catch {
      setError("AI question generation failed. Please retry.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24 relative overflow-hidden" style={{ background: "#0B1120" }}>
      {/* Background orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[140px] animate-pulse-slow" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[140px] animate-pulse-slow" style={{ animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[160px] animate-pulse-slow" style={{ animationDelay: "4s" }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <AnimatePresence mode="wait">
          {step === "code" ? (
            /* ───── CODE ENTRY ───── */
            <motion.div
              key="code"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative overflow-hidden rounded-2xl p-8 md:p-10 border border-white/10 backdrop-blur-xl bg-white/[0.03]"
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-4 shadow-xl shadow-primary/25"
                >
                  <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                </motion.div>
                <h1 className="text-2xl font-bold">Join Assessment Session</h1>
                <p className="text-text-muted text-sm mt-1">
                  Enter the 6-digit session code provided by your interviewer
                </p>
              </div>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-text-muted text-center">
                    Session Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    value={code}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setCode(digits);
                      setError("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && code.length === 6) validateCode();
                    }}
                    placeholder="000000"
                    maxLength={6}
                    className="w-full rounded-xl border border-white/20 bg-white/[0.05] px-4 py-4 text-center text-3xl font-mono font-bold tracking-[0.3em] text-foreground placeholder:text-text-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all duration-300"
                  />
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2.5 text-sm text-danger bg-danger/10 rounded-xl px-4 py-3"
                  >
                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                    <span>{error}</span>
                  </motion.div>
                )}

                <button
                  onClick={validateCode}
                  disabled={code.length !== 6 || loading}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-medium text-sm hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-primary/25"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Validating...
                    </span>
                  ) : (
                    "Join Session"
                  )}
                </button>

                <button
                  onClick={() => router.push("/")}
                  className="w-full py-2.5 text-sm text-text-muted hover:text-foreground transition-colors"
                >
                  Back
                </button>
              </div>
            </motion.div>
          ) : (
            /* ───── PRE-TEST DETAILS ───── */
            <motion.div
              key="details"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative overflow-hidden rounded-2xl p-8 md:p-10 border border-white/10 backdrop-blur-xl bg-white/[0.03]"
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-14 h-14 rounded-2xl bg-gradient-to-br from-secondary to-primary flex items-center justify-center mx-auto mb-4 shadow-xl shadow-secondary/25"
                >
                  <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </motion.div>
                <h1 className="text-2xl font-bold">Assessment Details</h1>
                <p className="text-text-muted text-sm mt-1">Review before starting</p>
              </div>

              {pending && (
                <div className="space-y-4 mb-6">
                  <div className="rounded-xl bg-white/[0.04] border border-white/5 divide-y divide-white/5">
                    {[
                      ["Session Name", pending.sessionName],
                      ["Subject", pending.subject],
                      ["Total Questions", "10"],
                      ["Passing Marks", `${pending.passingMarks}/100`],
                      ["Duration", "20 minutes"],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between px-4 py-3 text-sm">
                        <span className="text-text-muted">{label}</span>
                        <span className="font-medium">{value}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-muted">
                      Your Name <span className="text-text-muted/50">(will appear on certificate)</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => { setName(e.target.value); setError(""); }}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-white/20 bg-white/[0.05] px-4 py-3 text-sm text-foreground placeholder:text-text-muted/40 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all duration-300"
                    />
                  </div>

                  {warning && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2.5 text-sm text-warning bg-warning/10 rounded-xl px-4 py-3"
                    >
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                      </svg>
                      <span>{warning}</span>
                    </motion.div>
                  )}

                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-danger text-center"
                    >
                      {error}
                    </motion.p>
                  )}

                  <button
                    onClick={handleStartAssessment}
                    disabled={!name.trim() || loading}
                    className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-medium text-sm hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-primary/25"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Starting...
                      </span>
                    ) : (
                      "Start Assessment"
                    )}
                  </button>

                  <button
                    onClick={() => { setStep("code"); setError(""); setWarning(""); }}
                    className="w-full py-2.5 text-sm text-text-muted hover:text-foreground transition-colors"
                  >
                    Back
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
