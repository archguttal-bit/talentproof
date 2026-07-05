"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

interface VerifyData {
  id: string;
  userName: string;
  sessionTopic: string;
  score: number;
  totalQuestions: number;
  grade: string;
  date: string;
  valid: boolean;
}

export default function VerifyClient({ certificate }: { certificate: VerifyData }) {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-success/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/3 right-1/4 w-[350px] h-[350px] bg-primary/5 rounded-full blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg relative z-10"
      >
        {/* Status badge */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className="flex flex-col items-center mb-8"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-success to-secondary flex items-center justify-center shadow-2xl shadow-success/30 mb-4">
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-success">Verified Certificate</h1>
          <p className="text-text-muted text-sm mt-1">This is a valid TalentProof certificate</p>
        </motion.div>

        {/* Certificate details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="rounded-2xl border border-success/20 bg-success/[0.03] backdrop-blur-xl p-8"
        >
          <div className="space-y-5">
            <div className="text-center pb-4 border-b border-border/40">
              <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Certificate ID</p>
              <p className="text-sm font-mono font-bold text-foreground">{certificate.id}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-xl bg-white/5 border border-border/40">
                <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Candidate</p>
                <p className="text-sm font-semibold text-foreground">{certificate.userName}</p>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-border/40">
                <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Topic</p>
                <p className="text-sm font-semibold text-foreground">{certificate.sessionTopic}</p>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-border/40">
                <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Score</p>
                {(() => {
                  // New system: score is already stored OUT OF 100
                  const displayScore = Math.max(0, Math.min(100, certificate.score));


                  return (
                    <>
                      <p className="text-sm font-semibold text-foreground">
                        {displayScore} / 100
                      </p>

                    </>
                  );
                })()}
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-border/40">
                <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Grade</p>
                <p className="text-sm font-bold bg-gradient-to-r from-success to-secondary bg-clip-text text-transparent">
                  {certificate.grade}
                </p>
              </div>
            </div>

            <div className="text-center pt-2">
              <p className="text-xs text-text-muted">Issued on {certificate.date}</p>
            </div>
          </div>
        </motion.div>

        {/* Back button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center mt-8"
        >
          <button
            onClick={() => router.push("/")}
            className="px-6 py-2.5 rounded-xl border border-border text-sm text-text-muted hover:text-foreground hover:border-foreground/30 transition-all"
          >
            Back to Home
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
