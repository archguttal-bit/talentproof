"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/Providers";
import PremiumCertificate from "@/components/PremiumCertificate";

interface PassData {
  score: number;
  grade: string;
  sessionTopic: string;
  userName: string;
  certificate: { id: string; certificateId: string };
}

export default function PassPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<PassData | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("resultData");
    if (!raw) {
      router.replace("/join-session");
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed.passed) {
        router.replace("/fail");
        return;
      }
      setData(parsed);
    } catch {
      router.replace("/join-session");
    }
  }, [router]);

  if (!data) return null;

  const now = new Date();
  const certData = {
    certificateId: data.certificate?.certificateId || "N/A",
    certificateDbId: data.certificate?.id || "",
    userName: data.userName || user?.name || "Candidate",
    sessionTopic: data.sessionTopic || "Assessment",
    score: data.score,
    grade: data.grade,
    date: now.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
    day: now.toLocaleDateString("en-US", { weekday: "long" }),
  };

  return (
    <div className="min-h-screen overflow-y-auto py-8" style={{ background: "#0F172A" }}>
      <div className="relative z-10 flex flex-col items-center px-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-emerald-500/40 ring-4 ring-emerald-400/20">
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-emerald-400 mb-1">Assessment Passed!</h2>
          <p className="text-emerald-400/70 text-sm font-medium mb-1">{data.sessionTopic}</p>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mt-1">
            <span className="text-emerald-400 font-bold text-lg">{data.score}/100</span>
            <span className="text-emerald-400/60 text-xs">Score</span>
          </div>
        </motion.div>
        <PremiumCertificate data={certData} />
      </div>
    </div>
  );
}
