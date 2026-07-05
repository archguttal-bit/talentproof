"use client";

import { motion, AnimatePresence } from "framer-motion";
import { VIOLATION_LABELS, WARNING_MESSAGES, getWarningLimit } from "@/lib/secure-exam-engine";
import type { ViolationType } from "@/lib/secure-exam-engine";

interface CheatWarningModalProps {
  open: boolean;
  violationType: ViolationType | null;
  warningCount: number;
  onAcknowledge: () => void;
}

export default function CheatWarningModal({
  open,
  violationType,
  warningCount,
  onAcknowledge,
}: CheatWarningModalProps) {
  const limit = getWarningLimit();
  const remaining = Math.max(0, limit - warningCount);
  const label = violationType ? VIOLATION_LABELS[violationType] : "";
  const message = violationType ? WARNING_MESSAGES[violationType] : "";

  return (
    <AnimatePresence>
      {open && violationType && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.85)" }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: "spring", stiffness: 200, damping: 25 }}
            className="w-full max-w-md relative"
            style={{ background: "#111827" }}
          >
            {/* Red glow border */}
            <div
              className="absolute -inset-[1px] rounded-2xl opacity-70"
              style={{
                background: warningCount >= 2
                  ? "linear-gradient(135deg, rgba(239,68,68,0.6), rgba(220,38,38,0.3), rgba(239,68,68,0.6))"
                  : "linear-gradient(135deg, rgba(251,191,36,0.4), rgba(239,68,68,0.2), rgba(251,191,36,0.4))",
              }}
            />

            <motion.div
              animate={
                warningCount >= 2
                  ? { x: [0, -4, 4, -4, 4, 0] }
                  : {}
              }
              transition={{ duration: 0.4 }}
              className="relative rounded-2xl p-8 md:p-10 overflow-hidden"
              style={{ background: "#111827" }}
            >
              {/* Glow effect */}
              <div
                className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl pointer-events-none"
                style={{
                  background: warningCount >= 2
                    ? "rgba(239,68,68,0.15)"
                    : "rgba(251,191,36,0.1)",
                }}
              />

              {/* Icon */}
              <div className="text-center mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{
                    background: warningCount >= 2
                      ? "rgba(239,68,68,0.2)"
                      : "rgba(251,191,36,0.2)",
                    boxShadow: warningCount >= 2
                      ? "0 0 30px rgba(239,68,68,0.3)"
                      : "0 0 30px rgba(251,191,36,0.2)",
                  }}
                >
                  {warningCount >= 2 ? (
                    <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                    </svg>
                  ) : (
                    <svg className="w-8 h-8 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                  )}
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="text-xl font-bold mb-1"
                  style={{ color: warningCount >= 2 ? "#F87171" : "#FBBF24" }}
                >
                  {label}
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-sm mt-2"
                  style={{ color: "#9CA3AF" }}
                >
                  {message}
                </motion.p>
              </div>

              {/* Warning count indicator */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 }}
                className="flex items-center justify-center gap-3 mb-6"
              >
                <div className="flex gap-1.5">
                  {Array.from({ length: limit }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                      className="w-3 h-3 rounded-full"
                      style={{
                        background: i < warningCount
                          ? i >= 2 ? "#EF4444" : "#FBBF24"
                          : "rgba(255,255,255,0.1)",
                        boxShadow: i < warningCount
                          ? i >= 2
                            ? "0 0 8px rgba(239,68,68,0.5)"
                            : "0 0 8px rgba(251,191,36,0.3)"
                          : "none",
                      }}
                    />
                  ))}
                </div>
                <span className="text-xs font-medium" style={{ color: "#6B7280" }}>
                  Warning {warningCount}/{limit}
                </span>
              </motion.div>

              {/* Remaining attempts */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-center mb-6"
              >
                <p className="text-xs" style={{ color: "#6B7280" }}>
                  {remaining > 0
                    ? `${remaining} remaining before auto-submission`
                    : "Assessment terminated due to cheating violations."}
                </p>
              </motion.div>

              {/* Acknowledge button */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="text-center"
              >
                <button
                  onClick={onAcknowledge}
                  className="w-full py-3.5 px-6 rounded-xl font-medium text-sm transition-all duration-200"
                  style={{
                    background: warningCount >= limit
                      ? "linear-gradient(135deg, rgba(107,114,128,0.9), rgba(75,85,99,0.7))"
                      : warningCount >= 2
                        ? "linear-gradient(135deg, rgba(239,68,68,0.9), rgba(220,38,38,0.7))"
                        : "linear-gradient(135deg, rgba(251,191,36,0.9), rgba(245,158,11,0.7))",
                    color: "#fff",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = "0.9";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = "1";
                  }}
                >
                  {warningCount >= limit ? "Close" : "Continue Assessment"}
                </button>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
