"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import GlassCard from "@/components/ui/GlassCard";
import { useAuth } from "@/components/Providers";

const subjects = ["Java", "Python", "HTML", "IT Industry"];
const passingMarksOptions = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;

export default function CreateSessionPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [sessionName, setSessionName] = useState("");
  const [customQuestions, setCustomQuestions] = useState("");
  const [passingMarks, setPassingMarks] = useState<number>(10);
  const [subject, setSubject] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [createdSession, setCreatedSession] = useState<{
    code: string;
    sessionName: string;
    subject: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!sessionName.trim()) e.sessionName = "Session name is required";
    if (!subject) e.subject = "Please select a subject";
    if (!passingMarksOptions.includes(passingMarks as any)) {
      e.passingMarks = "Select a passing mark option";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    try {
      const res = await fetch("/api/sessions/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionName: sessionName.trim(),
          customQuestions,
          passingMarks: Number(passingMarks),
          subject,
          createdBy: user?.id || "",
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const session = data.session || data;
        setCreatedSession({
          code: session.code,
          sessionName: session.sessionName,
          subject: session.subject,
        });
        if (data.warning) {
          setErrors({ form: data.warning });
          setTimeout(() => setErrors({}), 5000);
        }
      } else {
        const data = await res.json();
        setErrors({ form: data.error || "Failed to create session" });
      }
    } catch {
      setErrors({ form: "Something went wrong" });
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    if (!createdSession) return;
    try {
      await navigator.clipboard.writeText(createdSession.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrors({ form: "Failed to copy code. Please copy it manually." });
      setTimeout(() => setErrors({}), 3000);
    }
  };

  useEffect(() => {
    if (!user) router.push("/login");
  }, [user, router]);

  if (!user) return null;

  const fadeUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen lg:pl-72">
      <div className="p-4 md:p-8 max-w-3xl mx-auto">
        <motion.div
          initial="initial"
          animate="animate"
          variants={{ animate: { transition: { staggerChildren: 0.08 } } }}
        >
          <motion.h1 variants={fadeUp} className="text-2xl md:text-4xl font-bold mb-2">
            Create <span className="text-gradient">Session</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-text-muted mb-8">
            Set up a custom assessment session and generate a unique code for participants.
          </motion.p>
        </motion.div>

        <AnimatePresence mode="wait">
          {createdSession ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
            >
              <GlassCard glow="secondary" hover={false} className="p-10 md:p-14 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-success to-secondary flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-success/30"
                >
                  <svg
                    className="w-8 h-8 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </motion.div>

                <motion.h2 variants={fadeUp} className="text-xl font-bold mb-1">
                  Session Created!
                </motion.h2>
                <motion.p variants={fadeUp} className="text-text-muted text-sm mb-2">
                  {createdSession.sessionName}
                </motion.p>
                <motion.p variants={fadeUp} className="text-text-muted text-xs mb-8">
                  Subject: {createdSession.subject}
                </motion.p>

                <motion.div variants={fadeUp} className="relative inline-block mb-8">
                  <div className="absolute -inset-4 bg-gradient-to-r from-primary via-primary-light to-secondary rounded-2xl blur-2xl opacity-60 animate-pulse-slow" />
                  <GlassCard hover={false} glow="none" className="relative px-10 py-6 md:px-14 md:py-8">
                    <p className="text-xs text-text-muted uppercase tracking-widest mb-2">Session Code</p>
                    <p className="text-5xl md:text-6xl font-bold tracking-[0.15em] text-gradient font-mono">
                      {createdSession.code}
                    </p>
                  </GlassCard>
                </motion.div>

                <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-3">
                  <Button
                    variant="gradient"
                    size="lg"
                    icon={
                      copied ? (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184"
                          />
                        </svg>
                      )
                    }
                    onClick={copyCode}
                  >
                    {copied ? "Copied!" : "Copy Code"}
                  </Button>
                  <Button variant="secondary" size="lg" onClick={() => router.push("/dashboard")}>
                    Go to Dashboard
                  </Button>
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => {
                      setCreatedSession(null);
                      setSessionName("");
                      setCustomQuestions("");
                      setPassingMarks(10);
                      setSubject("");
                    }}
                  >
                    Create Another
                  </Button>
                </motion.div>
              </GlassCard>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <GlassCard glow="primary" hover={false} className="p-8 md:p-10">
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-muted">Session Name</label>
                    <input
                      value={sessionName}
                      onChange={(e) => {
                        setSessionName(e.target.value);
                        setErrors((p) => ({ ...p, sessionName: "" }));
                      }}
                      placeholder="e.g. Java Developer Screening"
                      className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all duration-300"
                    />
                    {errors.sessionName && <p className="text-xs text-danger">{errors.sessionName}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-muted">
                      Specific Questions To Be Asked{" "}
                      <span className="text-text-muted/50 font-normal">(one per line)</span>
                    </label>
                    <textarea
                      value={customQuestions}
                      onChange={(e) => setCustomQuestions(e.target.value)}
                      placeholder="Explain the concept of OOP...\nWrite a function to reverse a string...\nWhat is the difference between JDK and JRE?"
                      rows={5}
                      className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all duration-300 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-text-muted">Passing Marks (out of 100)</label>
                      <div className="text-xs text-text-muted/70 -mt-1">
                        Passing marks for participants’ total score (each question = 10 points; total = 100)
                      </div>
                      <select
                        value={passingMarks}
                        onChange={(e) => {
                          setPassingMarks(Number(e.target.value));
                          setErrors((p) => ({ ...p, passingMarks: "" }));
                        }}
                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all duration-300 appearance-none"
                      >
                        {passingMarksOptions.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                      {errors.passingMarks && <p className="text-xs text-danger">{errors.passingMarks}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-text-muted">Subject</label>
                      <select
                        value={subject}
                        onChange={(e) => {
                          setSubject(e.target.value);
                          setErrors((p) => ({ ...p, subject: "" }));
                        }}
                        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all duration-300 appearance-none"
                      >
                        <option value="">Select subject...</option>
                        {subjects.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      {errors.subject && <p className="text-xs text-danger">{errors.subject}</p>}
                    </div>
                  </div>

                  {errors.form && (
                    <motion.p
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-danger bg-danger/10 rounded-xl px-4 py-3"
                    >
                      {errors.form}
                    </motion.p>
                  )}

                  <Button
                    type="submit"
                    variant="gradient"
                    size="lg"
                    className="w-full"
                    loading={loading}
                    icon={
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    }
                  >
                    Create Session
                  </Button>
                </form>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

