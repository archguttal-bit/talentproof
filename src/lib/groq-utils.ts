export function parseAIResponse<T>(
  raw: string
): { data: T; error?: undefined } | { data?: undefined; error: string } {
  try {
    const cleaned = raw
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    const parsed = JSON.parse(cleaned) as T;
    return { data: parsed };
  } catch {
    return { error: "Failed to parse AI response as JSON" };
  }
}

export function validateQuestionArray(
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

  if (expectedCount > 0 && questions.length !== expectedCount) {
    return {
      valid: false,
      error: `Expected ${expectedCount} questions, got ${questions.length}`,
    };
  }

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i] as Record<string, unknown>;

    if (!q.question || typeof q.question !== "string" || q.question.trim().length === 0) {
      return { valid: false, error: `Question ${i + 1}: missing or empty question text` };
    }

    if (!Array.isArray(q.options) || q.options.length !== 4) {
      return { valid: false, error: `Question ${i + 1}: must have exactly 4 options` };
    }

    for (let j = 0; j < q.options.length; j++) {
      if (typeof q.options[j] !== "string" || (q.options[j] as string).trim().length === 0) {
        return { valid: false, error: `Question ${i + 1}: option ${j + 1} is empty` };
      }
    }

    if (q.correctAnswer == null) {
      return { valid: false, error: `Question ${i + 1}: missing correctAnswer` };
    }

    if (typeof q.correctAnswer === "string") {
      const letter = (q.correctAnswer as string).trim().toUpperCase();
      if (!/^[A-D]$/.test(letter)) {
        return { valid: false, error: `Question ${i + 1}: correctAnswer must be A, B, C, or D` };
      }
    }

    if (!q.explanation || typeof q.explanation !== "string" || q.explanation.trim().length === 0) {
      return { valid: false, error: `Question ${i + 1}: missing explanation` };
    }
  }

  return { valid: true };
}

export function convertGroqQuestion(
  raw: { question: string; options: string[]; correctAnswer: string | number; explanation: string },
  index: number
): { id: string; type: string; question: string; options: string[]; correctAnswer: number; explanation: string } {
  let correctIndex = -1;

  if (typeof raw.correctAnswer === "number") {
    correctIndex = raw.correctAnswer;
  } else if (typeof raw.correctAnswer === "string") {
    const trimmed = raw.correctAnswer.trim().toUpperCase();
    if (/^[A-D]$/.test(trimmed)) {
      correctIndex = trimmed.charCodeAt(0) - 65;
    } else {
      correctIndex = 0;
    }
  }

  if (correctIndex < 0 || correctIndex > 3) correctIndex = 0;

  return {
    id: `ai-q-${index}`,
    type: "mcq",
    question: raw.question ?? "",
    options: raw.options ?? [],
    correctAnswer: correctIndex,
    explanation: raw.explanation ?? "",
  };
}
