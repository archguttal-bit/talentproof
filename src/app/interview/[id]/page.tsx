"use client";

import { useState, useEffect, use, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TEST_DURATION = 20 * 60;

interface Message {
  role: "ai" | "candidate" | "evaluation";
  content: string;
  scores?: { tech: number; comm: number; conf: number };
}

interface Report {
  technical_knowledge: number;
  communication: number;
  confidence: number;
  overall: number;
  strengths: string[];
  weaknesses: string[];
  summary: string;
}

export default function InterviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: attemptId } = use(params);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [currentCategory, setCurrentCategory] = useState("");
  const [answer, setAnswer] = useState("");
  const [currentRound, setCurrentRound] = useState(0);
  const [totalRounds, setTotalRounds] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TEST_DURATION);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [sessionName, setSessionName] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [completing, setCompleting] = useState(false);

  const chatEnd = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const start = async () => {
      try {
        const res = await fetch("/api/interview/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ attemptId }),
        });
        const data = await res.json();
        if (!res.ok || data.error) {
          setError(data.error || "Failed to start interview");
          setLoading(false);
          return;
        }
        setCurrentQuestion(data.question.question);
        setCurrentCategory(data.question.category);
        setCurrentRound(data.state.currentRound);
        setTotalRounds(data.state.totalRounds);
        setSessionName(data.state.subject);
        setMessages([
          {
            role: "ai",
            content: data.question.question,
          },
        ]);
      } catch {
        setError("Failed to start interview");
      }
      setLoading(false);
    };
    start();
  }, [attemptId]);

  useEffect(() => {
    if (loading || report) return;
    const t = setInterval(() => {
      setTimeLeft((p) => (p <= 1 ? 0 : p - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [loading, report]);

  useEffect(() => {
    if (timeLeft === 0 && !report && !completing) {
      handleComplete();
    }
  }, [timeLeft]);

  const handleSend = async () => {
    if (!answer.trim() || sending) return;
    setSending(true);
    setError("");

    const userMsg: Message = { role: "candidate", content: answer.trim() };
    setMessages((prev) => [...prev, userMsg]);
    const ansText = answer.trim();
    setAnswer("");

    try {
      const res = await fetch("/api/interview/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId, answer: ansText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to process answer");
        setSending(false);
        return;
      }

      const evalMsg: Message = {
        role: "evaluation",
        content: data.evaluation.feedback,
        scores: {
          tech: data.evaluation.technical_knowledge,
          comm: data.evaluation.communication,
          conf: data.evaluation.confidence,
        },
      };
      setMessages((prev) => [...prev, evalMsg]);

      if (data.nextQuestion) {
        setCurrentQuestion(data.nextQuestion.question);
        setCurrentCategory(data.nextQuestion.category);
        setCurrentRound(data.currentRound);
        setTotalRounds(data.totalRounds);
        setMessages((prev) => [
          ...prev,
          { role: "ai", content: data.nextQuestion.question },
        ]);
      } else {
        setIsComplete(true);
      }
    } catch {
      setError("Something went wrong");
    }
    setSending(false);
    inputRef.current?.focus();
  };

  const handleComplete = async () => {
    if (completing) return;
    setCompleting(true);
    try {
      const res = await fetch("/api/interview/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId }),
      });
      const data = await res.json();
      if (res.ok && data.report) {
        setReport(data.report);
      }
    } catch {
      /* ignore */
    }
    setCompleting(false);
  };

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0B1120" }}>
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (report) {
    const p = report.overall >= 6;
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background: "#0B1120" }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className={`absolute top-1/3 left-1/3 w-96 h-96 rounded-full blur-[120px] ${p ? "bg-success/10" : "bg-danger/8"}`} />
          {p && <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-secondary/8 rounded-full blur-[100px]" />}
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg relative z-10">
          <div className="relative overflow-hidden rounded-2xl p-8 md:p-10 border backdrop-blur-xl bg-white/[0.03] border-white/10">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
            <div className="text-center mb-8">
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className={`w-20 h-20 rounded-full bg-gradient-to-br flex items-center justify-center mx-auto mb-6 shadow-2xl ${p ? "from-success to-secondary" : "from-danger to-accent"}`}>
                {p ? (
                  <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                ) : (
                  <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                )}
              </motion.div>
              <h2 className={`text-2xl font-bold mb-2 ${p ? "text-success" : "text-foreground"}`}>
                Interview Complete
              </h2>
              <p className="text-text-muted text-sm">{sessionName} Interview</p>
            </div>

            <div className="space-y-4 mb-8">
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: "Technical", value: report.technical_knowledge, color: report.technical_knowledge >= 7 ? "#10B981" : report.technical_knowledge >= 5 ? "#F59E0B" : "#EF4444" },
                  { label: "Communication", value: report.communication, color: report.communication >= 7 ? "#10B981" : report.communication >= 5 ? "#F59E0B" : "#EF4444" },
                  { label: "Confidence", value: report.confidence, color: report.confidence >= 7 ? "#10B981" : report.confidence >= 5 ? "#F59E0B" : "#EF4444" },
                  { label: "Overall", value: report.overall, color: report.overall >= 7 ? "#10B981" : report.overall >= 5 ? "#F59E0B" : "#EF4444" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="text-center p-3 rounded-xl bg-white/[0.04] border border-white/5">
                    <div className="text-2xl font-bold mb-1" style={{ color }}>{value}<span className="text-xs text-text-muted">/10</span></div>
                    <div className="text-[10px] text-text-muted uppercase tracking-wider">{label}</div>
                  </div>
                ))}
              </div>

              {report.strengths.length > 0 && (
                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/5">
                  <p className="text-xs text-text-muted uppercase tracking-wider mb-2">Strengths</p>
                  {report.strengths.map((s, i) => (
                    <p key={i} className="text-sm text-foreground flex items-center gap-2 mb-1">
                      <span className="text-success">&#10003;</span> {s}
                    </p>
                  ))}
                </div>
              )}

              {report.weaknesses.length > 0 && (
                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/5">
                  <p className="text-xs text-text-muted uppercase tracking-wider mb-2">Areas to Improve</p>
                  {report.weaknesses.map((w, i) => (
                    <p key={i} className="text-sm text-foreground flex items-center gap-2 mb-1">
                      <span className="text-danger">&bull;</span> {w}
                    </p>
                  ))}
                </div>
              )}

              <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                <p className="text-sm text-text-muted leading-relaxed">{report.summary}</p>
              </div>

              <div className="flex justify-between text-sm px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/5">
                <span className="text-text-muted">Status</span>
                <span className={`font-semibold ${p ? "text-success" : "text-danger"}`}>{p ? "Passed" : "Failed"}</span>
              </div>
            </div>

            <a href="/join-session"
              className="block w-full text-center py-3 px-6 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-medium text-sm hover:opacity-90 transition-opacity shadow-lg shadow-primary/25">
              Back to Home
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#0B1120" }}>
      <header className="flex items-center justify-between h-14 px-4 bg-[#0B1120]/95 backdrop-blur-md border-b border-white/5">
        <span className="font-semibold text-sm truncate max-w-[200px]">{sessionName} Interview</span>
        <div className="flex items-center gap-4">
          <span className="text-xs text-text-muted">
            Q{currentRound}/{totalRounds}
          </span>
          <span className={`text-sm font-mono font-bold ${timeLeft < 60 ? "text-danger animate-pulse" : "text-primary"}`}>
            {formatTime(timeLeft)}
          </span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 max-w-3xl mx-auto w-full">
        <div className="space-y-4">
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "candidate" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  msg.role === "candidate"
                    ? "bg-primary/15 border border-primary/20 text-foreground"
                    : msg.role === "evaluation"
                    ? "bg-secondary/10 border border-secondary/20 text-foreground"
                    : "bg-white/[0.04] border border-white/10 text-foreground"
                }`}
              >
                {msg.role === "ai" && (
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-[8px] font-bold text-white">AI</div>
                    <span className="text-[10px] text-text-muted uppercase tracking-wider">Interviewer</span>
                  </div>
                )}
                {msg.role === "candidate" && (
                  <div className="flex items-center gap-2 mb-1.5 justify-end">
                    <span className="text-[10px] text-text-muted uppercase tracking-wider">You</span>
                    <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[8px] font-bold text-text-muted">You</div>
                  </div>
                )}
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                {msg.scores && (
                  <div className="flex gap-3 mt-2 pt-2 border-t border-white/10">
                    {[
                      { label: "Tech", value: msg.scores.tech },
                      { label: "Comm", value: msg.scores.comm },
                      { label: "Conf", value: msg.scores.conf },
                    ].map((s) => (
                      <span key={s.label} className="text-[10px] text-text-muted">
                        {s.label}: <span className={s.value >= 7 ? "text-success" : s.value >= 5 ? "text-accent" : "text-danger"}>{s.value}</span>/10
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="bg-white/[0.04] border border-white/10 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEnd} />
        </div>
      </div>

      {error && (
        <div className="px-4 max-w-3xl mx-auto w-full">
          <p className="text-sm text-danger bg-danger/10 rounded-xl px-4 py-2 mb-2 text-center">{error}</p>
        </div>
      )}

      <div className="border-t border-white/5 bg-[#0B1120]/95 backdrop-blur-md">
        <div className="max-w-3xl mx-auto w-full px-4 py-4">
          {isComplete ? (
            <button
              onClick={handleComplete}
              disabled={completing}
              className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-medium text-sm hover:opacity-90 transition-all disabled:opacity-40 shadow-lg shadow-primary/25"
            >
              {completing ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating Report...
                </span>
              ) : (
                "View Results"
              )}
            </button>
          ) : (
            <div className="flex gap-3">
              <textarea
                ref={inputRef}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Type your answer... (Enter to send, Shift+Enter for new line)"
                rows={2}
                className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-foreground placeholder:text-text-muted/40 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all resize-none"
              />
              <button
                onClick={handleSend}
                disabled={!answer.trim() || sending}
                className="px-5 py-3 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed self-end"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
