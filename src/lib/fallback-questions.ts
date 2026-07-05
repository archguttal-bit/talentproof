import fs from "fs";
import path from "path";
import type { Question } from "@/lib/types";

interface FallbackQuestion {
  id: string;
  type: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface QuestionBank {
  java: FallbackQuestion[];
  python: FallbackQuestion[];
  html: FallbackQuestion[];
  it_industry: FallbackQuestion[];
}

const bank: QuestionBank = (() => {
  try {
    const possiblePaths = [
      path.join(process.cwd(), "src", "data", "question-bank.json"),
      path.join(process.cwd(), ".next", "server", "src", "data", "question-bank.json"),
    ];
    for (const filePath of possiblePaths) {
      try {
        const raw = fs.readFileSync(filePath, "utf-8");
        return JSON.parse(raw) as QuestionBank;
      } catch {
        continue;
      }
    }
    console.warn("[fallback-questions] question-bank.json not found at any expected path");
    return { java: [], python: [], html: [], it_industry: [] };
  } catch (err) {
    console.error("[fallback-questions] Failed to load question bank:", err);
    return { java: [], python: [], html: [], it_industry: [] };
  }
})();

const SUBJECT_MAP: Record<string, keyof QuestionBank> = {
  java: "java",
  python: "python",
  html: "html",
  "it industry": "it_industry",
};

export function getFallbackQuestions(subject: string, count: number): Question[] {
  const key = SUBJECT_MAP[subject.toLowerCase()];
  if (!key) return [];

  const pool = bank[key];
  if (!pool || pool.length === 0) return [];

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, count);

  return selected.map((q) => ({
    id: q.id,
    type: q.type,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
  }));
}
