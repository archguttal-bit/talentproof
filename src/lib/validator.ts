import type { Question } from "@/lib/types";

const VALID_SUBJECTS = ["Java", "Python", "HTML", "IT Industry"];

export function validateSubject(subject: string): boolean {
  return VALID_SUBJECTS.includes(subject);
}

export function sanitizePrompt(input: string): string {
  return input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "").slice(0, 1000);
}

interface AIQuestionRaw {
  question?: string;
  options?: string[];
  correctAnswer?: string | number;
}

export function validateAIQuestions(
  data: unknown,
  expectedCount: number
): { valid: boolean; error?: string } {
  if (!data || typeof data !== "object") {
    return { valid: false, error: "Response must be a JSON object" };
  }

  const obj = data as Record<string, unknown>;
  const questions = obj.questions;

  if (!Array.isArray(questions)) {
    return { valid: false, error: "Missing or invalid 'questions' array" };
  }

  if (questions.length !== expectedCount) {
    return {
      valid: false,
      error: `Expected ${expectedCount} questions, got ${questions.length}`,
    };
  }

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i] as AIQuestionRaw;

    if (!q.question || typeof q.question !== "string" || q.question.trim().length === 0) {
      return { valid: false, error: `Question ${i + 1}: missing or empty question text` };
    }

    if (!Array.isArray(q.options) || q.options.length !== 4) {
      return { valid: false, error: `Question ${i + 1}: must have exactly 4 options` };
    }

    for (let j = 0; j < q.options.length; j++) {
      if (typeof q.options[j] !== "string" || q.options[j].trim().length === 0) {
        return { valid: false, error: `Question ${i + 1}: option ${j + 1} is empty` };
      }
    }

    if (q.correctAnswer == null) {
      return { valid: false, error: `Question ${i + 1}: missing correctAnswer` };
    }
  }

  return { valid: true };
}

export function convertAIQuestion(raw: AIQuestionRaw, index: number): Question {
  let correctIndex = -1;

  if (typeof raw.correctAnswer === "number") {
    correctIndex = raw.correctAnswer;
  } else if (typeof raw.correctAnswer === "string") {
    const trimmed = raw.correctAnswer.trim();
    if (/^[A-Da-d]$/.test(trimmed)) {
      correctIndex = trimmed.toUpperCase().charCodeAt(0) - 65;
    } else if (/^option\s+[A-Da-d]$/i.test(trimmed)) {
      correctIndex = trimmed.toUpperCase().charCodeAt(trimmed.length - 1) - 65;
    } else if (raw.options) {
      const found = raw.options.indexOf(trimmed);
      correctIndex = found >= 0 ? found : 0;
    }
  }

  if (correctIndex < 0 || correctIndex > 3) correctIndex = 0;

  return {
    id: `ai-q-${index}`,
    type: "mcq",
    question: raw.question ?? "",
    options: raw.options ?? [],
    correctAnswer: correctIndex,
  };
}
