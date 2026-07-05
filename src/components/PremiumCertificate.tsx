"use client";

import { useRef, useCallback, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { exportCertificate } from "@/lib/certificateExport";

const LOGO_ASPECT = 1536 / 1024;

interface PremiumCertificateData {
  certificateId: string;
  certificateDbId: string;
  userName: string;
  sessionTopic: string;
  score: number;
  grade: string;
  date: string;
  day: string;
}

function getGradeColor(grade: string) {
  if (grade === "Fail" || grade === "F") return { text: "#DC2626", bg: "#FEF2F2", border: "#FECACA" };
  return { text: "#059669", bg: "#ECFDF5", border: "#A7F3D0" };
}

const CANVAS_WIDTH = 1400;
const CANVAS_HEIGHT = 990;

export default function PremiumCertificate({ data }: { data: PremiumCertificateData }) {
  const certRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  const handleDownload = useCallback(async () => {
    if (!certRef.current) return;
    setExporting(true);
    try {
      await exportCertificate(certRef.current, data.certificateId);
    } finally {
      setExporting(false);
    }
  }, [data.certificateId]);

  const gc = getGradeColor(data.grade);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full flex flex-col items-center"
    >
      <div
        ref={certRef}
        style={{
          width: CANVAS_WIDTH,
          height: CANVAS_HEIGHT,
          minWidth: CANVAS_WIDTH,
          minHeight: CANVAS_HEIGHT,
          position: "relative",
          overflow: "hidden",
          background: `
            radial-gradient(circle at 1480px -120px, rgba(59,130,246,0.1) 0%, transparent 70%),
            radial-gradient(circle at -60px 1090px, rgba(34,211,238,0.08) 0%, transparent 70%),
            linear-gradient(rgba(59,130,246,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(59,130,246,0.05) 1px, transparent 1px),
            linear-gradient(135deg, #FAFAFA 0%, #F3F8FF 50%, #EEF6FF 100%)
          `,
          backgroundSize: "500px 500px, 400px 400px, 60px 60px, 60px 60px, auto",
          backgroundRepeat: "no-repeat, no-repeat, repeat, repeat, no-repeat",
          backgroundPosition: "1480px -120px, -60px 1090px, 0 0, 0 0, 0 0",
          fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
        }}
      >

        {/* Outer border - 8px gradient */}
        <div style={{
          position: "absolute", inset: "0",
          padding: "8px",
          background: "linear-gradient(135deg, #111827 0%, #3B82F6 35%, #22D3EE 65%, #111827 100%)",
          borderRadius: "12px",
        }}>
          {/* Inner container with 2px cyan glow border */}
          <div style={{
            width: "100%", height: "100%",
            background: "#FAFAFA",
            borderRadius: "6px",
            border: "2px solid rgba(34,211,238,0.5)",
            boxShadow: "inset 0 0 20px rgba(34,211,238,0.08)",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "60px 80px",
          }}>

            {/* Content - vertically centered */}
            <div style={{
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              height: "100%", width: "100%",
              gap: "0",
            }}>
              {/* Logo */}
              <div style={{ marginBottom: "24px", borderRadius: "10px", background: "#111827", padding: "10px 24px", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
                <Image
                  src="/assets/talentproof-logo.png"
                  alt="TalentProof"
                  width={200}
                  height={Math.round(200 / LOGO_ASPECT)}
                  priority
                  style={{ display: "block" }}
                />
              </div>

              {/* Title */}
              <h1 style={{
                fontSize: "32px", fontWeight: "800", letterSpacing: "3px",
                color: "#111827", margin: "0 0 6px 0", textAlign: "center",
              }}>
                CERTIFICATE OF ACHIEVEMENT
              </h1>
              <p style={{
                fontSize: "14px", fontWeight: "600", letterSpacing: "4px",
                color: "#3B82F6", margin: "0 0 40px 0", textTransform: "uppercase",
              }}>
                Skill Verification Certificate
              </p>

              {/* Divider */}
              <div style={{
                width: "240px", height: "2px",
                background: "linear-gradient(90deg, transparent, #3B82F6, #22D3EE, transparent)",
                marginBottom: "36px",
              }} />

              {/* Body */}
              <p style={{
                fontSize: "16px", color: "#475569", margin: "0 0 8px 0",
                fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "400",
              }}>
                This certifies that
              </p>

              <h2 style={{
                fontSize: "52px", fontWeight: "800", letterSpacing: "-1px",
                color: "#111827", margin: "0 0 10px 0", textAlign: "center",
                lineHeight: "1.1",
              }}>
                {data.userName}
              </h2>

              <p style={{
                fontSize: "16px", color: "#475569", margin: "0 0 4px 0", textAlign: "center",
                fontWeight: "400",
              }}>
                has successfully passed the <strong style={{ color: "#111827" }}>{data.sessionTopic}</strong> assessment.
              </p>

              <p style={{
                fontSize: "14px", color: "#475569", margin: "0 0 36px 0",
                fontWeight: "400",
              }}>
                Demonstrated proficiency and skill mastery through rigorous evaluation.
              </p>

              {/* Info cards grid */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "16px",
                width: "100%",
                maxWidth: "900px",
                marginBottom: "16px",
              }}>
                {/* Score */}
                <div style={{
                  background: "#F8FAFC", borderRadius: "10px",
                  border: "1px solid #E2E8F0",
                  padding: "16px", textAlign: "center",
                }}>
                  <p style={{ fontSize: "11px", fontWeight: "600", color: "#475569", margin: "0 0 4px 0", textTransform: "uppercase", letterSpacing: "1.5px" }}>Score</p>
                  <p style={{ fontSize: "24px", fontWeight: "800", color: "#111827", margin: "0" }}>{data.score}/100</p>
                </div>

                {/* Grade */}
                <div style={{
                  background: gc.bg, borderRadius: "10px",
                  border: `1px solid ${gc.border}`,
                  padding: "16px", textAlign: "center",
                }}>
                  <p style={{ fontSize: "11px", fontWeight: "600", color: "#475569", margin: "0 0 4px 0", textTransform: "uppercase", letterSpacing: "1.5px" }}>Grade</p>
                  <p style={{ fontSize: "24px", fontWeight: "800", color: gc.text, margin: "0" }}>{data.grade}</p>
                </div>

                {/* Certificate ID */}
                <div style={{
                  background: "#F8FAFC", borderRadius: "10px",
                  border: "1px solid #E2E8F0",
                  padding: "16px", textAlign: "center",
                }}>
                  <p style={{ fontSize: "11px", fontWeight: "600", color: "#475569", margin: "0 0 4px 0", textTransform: "uppercase", letterSpacing: "1.5px" }}>Certificate ID</p>
                  <p style={{ fontSize: "13px", fontWeight: "600", color: "#475569", margin: "0", fontFamily: "'SF Mono', 'Fira Code', monospace" }}>{data.certificateId}</p>
                </div>

                {/* Date */}
                <div style={{
                  background: "#F8FAFC", borderRadius: "10px",
                  border: "1px solid #E2E8F0",
                  padding: "16px", textAlign: "center",
                }}>
                  <p style={{ fontSize: "11px", fontWeight: "600", color: "#475569", margin: "0 0 4px 0", textTransform: "uppercase", letterSpacing: "1.5px" }}>Date</p>
                  <p style={{ fontSize: "13px", fontWeight: "600", color: "#475569", margin: "0" }}>{data.day}, {data.date}</p>
                </div>
              </div>

              <div style={{
                width: "280px", height: "1px",
                background: "linear-gradient(90deg, transparent, #CBD5E1, transparent)",
                marginTop: "8px",
              }} />
            </div>
          </div>
        </div>
      </div>

      {/* Download button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="flex justify-center mt-6"
      >
        <button
          onClick={handleDownload}
          disabled={exporting}
          className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#22D3EE] text-white font-semibold text-sm shadow-lg shadow-[#2563EB]/25 hover:shadow-xl hover:shadow-[#2563EB]/30 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
        >
          {exporting ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              Download Verified Certificate
            </>
          )}
        </button>
      </motion.div>
    </motion.div>
  );
}
