"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import GlowingBorder from "@/components/ui/GlowingBorder";
import { useAuth } from "@/components/Providers";
import type { Session, Certificate, Participant } from "@/lib/types";
import { formatDateShort } from "@/lib/utils";
import { BarChart, DoughnutChart, ProgressBar } from "@/components/Charts";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

function StatCard({
  label,
  value,
  icon,
  trend,
  delay = 0,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
    >
      <GlassCard glow="primary" className="h-full">
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary">
            {icon}
          </div>
          {trend && (
            <span className="text-xs text-success bg-success/10 px-2 py-0.5 rounded-full">{trend}</span>
          )}
        </div>
        <p className="text-2xl md:text-3xl font-bold text-gradient mb-0.5">{value}</p>
        <p className="text-xs text-text-muted">{label}</p>
      </GlassCard>
    </motion.div>
  );
}

function ParticipantRow({ p, index }: { p: Participant; index: number }) {
  const hasIntegrityIssues = (p.violationCount ?? 0) > 0 || p.forcedSubmission;
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] transition-colors group"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
          {p.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{p.name}</p>
          <p className="text-xs text-text-muted truncate">{p.email}</p>
          {hasIntegrityIssues && (
            <p className="text-[10px] mt-0.5 flex items-center gap-1" style={{ color: "#FBBF24" }}>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
              Integrity Warning: {p.violationCount || 0} violation{p.violationCount !== 1 ? "s" : ""}
              {p.forcedSubmission ? " (Auto-submitted)" : ""}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right">
          <p className={`text-sm font-bold ${p.passed ? "text-success" : "text-danger"}`}>
            {p.score}%
          </p>
        </div>
        <div
          className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider ${
            p.passed
              ? "bg-success/15 text-success"
              : "bg-danger/15 text-danger"
          }`}
        >
          {p.passed ? "Pass" : "Fail"}
        </div>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  // assessments removed — private code-based entry only
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  useEffect(() => {
    if (!user) { router.push("/login"); return; }

    fetch(`/api/certificates?userId=${user.id}`).then((r) => r.json()).then(setCertificates).catch(() => setCertificates([]));
    fetch(`/api/sessions?userId=${user.id}`).then((r) => r.json()).then(setSessions).catch(() => setSessions([]));
  }, [user, router]);

  if (!user) return null;

  const sessionsCreated = sessions.length;
  const sessionsAttempted = (user.completedAssessments || []).length;
  const totalParticipants = sessions.reduce((sum, s) => sum + (s.participants || []).length, 0);
  const passedCount = sessions.reduce((sum, s) => sum + (s.participants || []).filter((p) => p.passed).length, 0);
  const avgScore = certificates.length
    ? Math.round(certificates.reduce((a, c) => a + c.score, 0) / certificates.length)
    : 0;
  const passRate = totalParticipants ? Math.round((passedCount / totalParticipants) * 100) : 0;

  const chartData = certificates.map((c) => ({
    label: c.assessmentTitle.split(" ").slice(0, 2).join(" "),
    value: c.score,
    color: undefined,
  }));

  return (
    <div className="min-h-screen lg:pl-72">
      <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
        {/* ───── Header ───── */}
        <motion.div initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.08 } } }}>
          <motion.h1 variants={fadeUp} className="text-2xl md:text-4xl font-bold">
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, <span className="text-gradient">{user.name}</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-text-muted mt-1">Here&apos;s your assessment analytics overview</motion.p>
        </motion.div>

        {/* ───── Action Buttons ───── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-wrap gap-3"
        >
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              variant="gradient"
              size="lg"
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
              onClick={() => router.push("/create-session")}
            >
              Create New Session
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
            <Button
              variant="secondary"
              size="lg"
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                </svg>
              }
              onClick={() => router.push("/join-session")}
            >
              Join Session
            </Button>
          </motion.div>
        </motion.div>

        {/* ───── Stat Cards ───── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Sessions Attempted"
            value={sessionsAttempted}
            delay={0.1}
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5m.75-9l3-3 2.148 2.148A12.061 12.061 0 0116.5 7.605" />
              </svg>
            }
          />
          <StatCard
            label="Sessions Created"
            value={sessionsCreated}
            delay={0.2}
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
            }
          />
          <StatCard
            label="Total Participants"
            value={totalParticipants}
            delay={0.3}
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
              </svg>
            }
          />
          <StatCard
            label="Pass Rate"
            value={`${passRate}%`}
            delay={0.4}
            trend={passRate >= 70 ? "+" : ""}
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
              </svg>
            }
          />
        </div>

        {/* ───── Charts Row ───── */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Scores bar chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2"
          >
            <GlowingBorder color="primary">
              <GlassCard hover={false} glow="none" className="h-full">
                <h2 className="text-base font-semibold mb-6">Your Scores</h2>
                {chartData.some((d) => d.value > 0) ? (
                  <BarChart data={chartData} height={180} />
                ) : (
                  <div className="text-center py-10">
                    <p className="text-text-muted text-sm">Complete assessments to see your scores</p>
                  </div>
                )}
              </GlassCard>
            </GlowingBorder>
          </motion.div>

          {/* Pass rate doughnut */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <GlowingBorder color="secondary">
              <GlassCard hover={false} glow="none" className="h-full flex flex-col items-center justify-center py-6">
                <h2 className="text-base font-semibold mb-4 w-full text-center">Overall Pass Rate</h2>
                <DoughnutChart value={passRate} size={140} strokeWidth={12} color={passRate >= 70 ? "#10B981" : passRate >= 50 ? "#F59E0B" : "#EF4444"} />
                <p className="text-xs text-text-muted mt-6">
                  {passedCount} passed of {totalParticipants} total
                </p>
              </GlassCard>
            </GlowingBorder>
          </motion.div>
        </div>

        {/* ───── Sessions Created ───── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Sessions Created</h2>
            <span className="text-xs text-text-muted glass px-3 py-1 rounded-full">{sessionsCreated} total</span>
          </div>

          {sessions.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sessions.map((s, i) => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.06 }}
                >
                  <GlassCard
                    glow="secondary"
                    onClick={() => setSelectedSession(s)}
                    className="h-full"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="px-2.5 py-1 rounded-lg bg-primary/15 text-primary text-[10px] font-semibold font-mono tracking-wider">
                        #{s.code}
                      </div>
                      <span className="text-xs text-text-muted">{formatDateShort(s.createdAt)}</span>
                    </div>
                    <h3 className="font-semibold text-sm mb-3 line-clamp-1">{s.sessionName}</h3>
                    <p className="text-xs text-text-muted mb-3">{s.subject} &middot; {s.customQuestions.length} question{s.customQuestions.length !== 1 ? "s" : ""}</p>
                    <div className="flex items-center justify-between text-xs text-text-muted pt-3 border-t border-border/50">
                      <span>{s.participants.length} participant{s.participants.length !== 1 ? "s" : ""}</span>
                      <span className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-success" />
                        {s.participants.filter((p) => p.passed).length} passed
                      </span>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </div>
          ) : (
            <GlassCard hover={false} glow="none" className="text-center py-12">
              <svg className="w-12 h-12 mx-auto mb-3 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
              <p className="text-text-muted text-sm">No sessions created yet</p>
              <p className="text-text-muted text-xs mt-1">Create your first session to start evaluating candidates</p>
            </GlassCard>
          )}
        </motion.div>

        {/* ───── Your Results ───── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Your Results</h2>
            <span className="text-xs text-text-muted glass px-3 py-1 rounded-full">{certificates.length} certificate{certificates.length !== 1 ? "s" : ""}</span>
          </div>

          {certificates.length > 0 ? (
            <GlassCard hover={false} glow="none">
              <div className="space-y-1">
                {certificates.map((cert, i) => (
                  <motion.div
                    key={cert.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-4 rounded-xl hover:bg-white/[0.04] transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent/20 to-amber-400/20 flex items-center justify-center">
                        <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 3.75V16.5L12 14.25 7.5 16.5V3.75m9 0H18A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6A2.25 2.25 0 016 3.75h1.5m9 0h-9" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-medium text-sm">{cert.assessmentTitle}</p>
                        <p className="text-xs text-text-muted">{formatDateShort(cert.issuedAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <ProgressBar value={cert.score} size="sm" color={cert.score >= 70 ? "#10B981" : "#EF4444"} />
                      <span className={`text-sm font-bold min-w-[3ch] text-right ${cert.score >= 70 ? "text-success" : "text-danger"}`}>
                        {cert.score}%
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </GlassCard>
          ) : (
            <GlassCard hover={false} glow="none" className="text-center py-10">
              <svg className="w-12 h-12 mx-auto mb-3 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
              </svg>
              <p className="text-text-muted text-sm">No results yet</p>
              <p className="text-text-muted text-xs mt-1">Complete an assessment to see your results here</p>
            </GlassCard>
          )}
        </motion.div>
      </div>

      {/* ───── Participants Modal ───── */}
      <AnimatePresence>
        {selectedSession && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSession(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg"
            >
              <GlassCard glow="secondary" hover={false} className="p-8">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-semibold">{selectedSession.sessionName}</h2>
                  <button
                    onClick={() => setSelectedSession(null)}
                    className="w-8 h-8 rounded-xl glass flex items-center justify-center text-text-muted hover:text-foreground transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-xs text-text-muted mb-1">{selectedSession.subject} &middot; Code: #{selectedSession.code} &middot; Passing: {selectedSession.passingMarks}/10</p>
                <div className="flex items-center gap-3 text-xs text-text-muted mb-6">
                  <span>{selectedSession.participants.length} participant{selectedSession.participants.length !== 1 ? "s" : ""}</span>
                </div>

                {selectedSession.participants.length > 0 ? (
                  <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
                    {selectedSession.participants.map((p, i) => (
                      <ParticipantRow key={i} p={p} index={i} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <p className="text-text-muted text-sm">No participants yet</p>
                    <p className="text-text-muted text-xs mt-1">Share the session link to invite candidates</p>
                  </div>
                )}
              </GlassCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
