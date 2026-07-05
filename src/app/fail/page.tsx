"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

interface FailData {
  score: number;
  passingMarks: number;
  correctCount?: number;
  totalQuestions?: number;
  sessionTopic?: string;
  failedDueToCheating?: boolean;
}

export default function FailPage() {
  const router = useRouter();
  const [data, setData] = useState<FailData | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("resultData");
    if (!raw) {
      router.replace("/join-session");
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed.passed) {
        router.replace("/pass");
        return;
      }
      setData(parsed);
    } catch {
      router.replace("/join-session");
    }
  }, [router]);

  if (!data) return null;

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#0F172A" }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-danger/8 rounded-full blur-[120px]" />
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <div className="relative overflow-hidden rounded-2xl p-8 md:p-10 border border-danger/20 bg-danger/[0.03] backdrop-blur-xl">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-danger/20 to-transparent" />
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              className="w-20 h-20 rounded-full bg-gradient-to-br from-danger to-accent flex items-center justify-center mx-auto mb-6 shadow-2xl"
            >
              <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </motion.div>
            <h2 className="text-2xl font-bold text-danger mb-2">FAILED</h2>
            <p className="text-text-muted text-sm mb-4">{data.sessionTopic || "Assessment"}</p>
            <p className="text-sm text-danger/80 bg-danger/10 rounded-xl px-4 py-3">
              {data.failedDueToCheating
                ? "Assessment terminated due to cheating violations."
                : "You did not meet the passing criteria."}
            </p>
          </div>
          <div className="text-center mb-6">
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90">
                <circle cx="64" cy="64" r="56" fill="none" stroke="currentColor" strokeWidth="6" className="text-white/10" />
                <motion.circle
                  cx="64" cy="64" r="56" fill="none" stroke="#EF4444" strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 56}`}
                  initial={{ strokeDashoffset: 2 * Math.PI * 56 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 56 * Math.max(0, 1 - data.score / Math.max(data.passingMarks * 2, 1)) }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                />
              </svg>
              <span className="absolute text-3xl font-bold">{data.score}<span className="text-lg text-text-muted">/100</span></span>
            </div>
            <p className="text-text-muted text-sm mt-4">
              {data.correctCount ?? 0} of {data.totalQuestions ?? 0} correct
            </p>
            <p className="text-text-muted text-xs mt-2">
              Passing marks: {data.passingMarks}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => router.push("/join-session")}
              className="flex-1 py-3 px-6 rounded-xl bg-white/10 text-white font-medium text-sm hover:bg-white/15 transition-all border border-white/10"
            >
              Home
            </button>
            <button
              onClick={() => router.push("/dashboard")}
              className="flex-1 py-3 px-6 rounded-xl bg-white/10 text-white font-medium text-sm hover:bg-white/15 transition-all border border-white/10"
            >
              Dashboard
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
