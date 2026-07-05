"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/Providers";
import BrandLogo from "@/components/BrandLogo";
import PremiumCertificate from "@/components/PremiumCertificate";
import { exportCertificate } from "@/lib/certificateExport";
import { evaluateResult } from "@/lib/resultEngine";
import type { Certificate } from "@/lib/types";
import { formatDate } from "@/lib/utils";

function toCertDisplay(cert: Certificate, userName: string) {
  const { grade } = evaluateResult(cert.score, 0);
  const d = new Date(cert.issuedAt);
  return {
    certificateId: cert.certificateId,
    certificateDbId: cert.id,
    userName,
    sessionTopic: cert.assessmentTitle,
    score: cert.score,
    grade,
    date: d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
    day: d.toLocaleDateString("en-US", { weekday: "long" }),
  };
}

export default function CertificatesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const certRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    fetch(`/api/certificates?userId=${user.id}`)
      .then((r) => r.json())
      .then(setCertificates)
      .catch(() => setCertificates([]));
  }, [user, router]);

  if (!user) return null;

  const downloadCert = async (cert: Certificate) => {
    setDownloadingId(cert.id);
    try {
      const el = certRefs.current.get(cert.id);
      if (el) {
        await exportCertificate(el, `certificate-${cert.certificateId}`);
      }
    } catch {
      console.error("Download failed");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <div className="flex justify-center mb-5">
            <BrandLogo size="certificate" />
          </div>
          <h1 className="text-2xl md:text-4xl font-bold mb-2">
            Your <span className="text-gradient-gold">Certificates</span>
          </h1>
          <p className="text-text-muted">Download and share your verified achievements</p>
        </motion.div>

        {certificates.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certificates
              .sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime())
              .map((cert, i) => (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <GlassCard glow="accent" className="h-full flex flex-col border-accent/10">
                    <div className="flex-1">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-amber-400 flex items-center justify-center mb-4 shadow-lg shadow-accent/20">
                        <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 3.75V16.5L12 14.25 7.5 16.5V3.75m9 0H18A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6A2.25 2.25 0 016 3.75h1.5m9 0h-9" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold mb-1">{cert.assessmentTitle}</h3>
                      <p className="text-xs text-text-muted mb-4">
                        Issued {formatDate(cert.issuedAt)}
                      </p>
                      <div className="flex items-center gap-4 mb-4">
                        <div>
                          <p className="text-2xl font-bold text-gradient-gold">{cert.score}%</p>
                          <p className="text-xs text-text-muted">Score</p>
                        </div>
                        <div className="w-px h-10 bg-border" />
                        <div>
                          <p className="text-sm font-medium font-mono text-accent">{cert.certificateId}</p>
                          <p className="text-xs text-text-muted">Certificate ID</p>
                        </div>
                      </div>
                      <div className="text-xs text-text-muted">
                        {cert.correctAnswers}/{cert.totalQuestions} correct answers
                      </div>
                    </div>
                    <div className="pt-4 mt-4 border-t border-border">
                      <Button
                        variant="gradient"
                        className="w-full"
                        size="sm"
                        loading={downloadingId === cert.id}
                        onClick={() => downloadCert(cert)}
                        icon={
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                          </svg>
                        }
                      >
                        Download PDF
                      </Button>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <svg className="w-20 h-20 mx-auto mb-6 text-accent/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 3.75V16.5L12 14.25 7.5 16.5V3.75m9 0H18A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6A2.25 2.25 0 016 3.75h1.5m9 0h-9" />
              </svg>
              <h3 className="text-xl font-semibold mb-2">No Certificates Yet</h3>
              <p className="text-text-muted mb-8 max-w-md mx-auto">
                Complete an assessment with a passing score to earn your first certificate.
              </p>
              <Button
                variant="gradient"
                onClick={() => router.push("/join-session")}
              >
                Browse Assessments
              </Button>
            </motion.div>
          </div>
        )}
      </div>

      {/* Hidden PremiumCertificate instances for html2canvas export */}
      <div style={{ position: "absolute", left: "-9999px", top: 0, pointerEvents: "none", opacity: 0 }}>
        {certificates.map((cert) => (
          <div key={cert.id} ref={(el) => { certRefs.current.set(cert.id, el); }}>
            <PremiumCertificate data={toCertDisplay(cert, user.name || "Candidate")} />
          </div>
        ))}
      </div>
    </div>
  );
}
