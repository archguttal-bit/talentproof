import { callGroqWithRetry } from "@/lib/groq";
import { parseAIResponse, validateQuestionArray, convertGroqQuestion } from "@/lib/groq-utils";
import { validateSubject, sanitizePrompt } from "@/lib/validator";
import { checkRateLimit } from "@/lib/rate-limiter";
import type { Question } from "@/lib/types";
import { getFallbackQuestions } from "@/lib/fallback-questions";

const MAX_RETRIES = 3;
const QUESTIONS_PER_SESSION = 10;

function buildGeneratePrompt(subject: string, count: number): string {
  return `Generate technical interview MCQ questions.

Rules:
* Subject: ${subject}
* Number of Questions: ${count}
* Difficulty: Intermediate
* Strictly related to subject
* No duplicates
* Each question must have exactly 4 options
* Exactly 1 correct answer
* Include explanation
* Return ONLY valid JSON array
* No markdown
* No extra text

Required JSON:
[
{
"question":"Question text",
"options":["A","B","C","D"],
"correctAnswer":"A",
"explanation":"Explanation"
}
]`;
}

export async function generateQuestionsForSession(
  subject: string,
  count: number,
  userId?: string,
  ip?: string
): Promise<{ questions: Question[]; error?: string; warning?: string }> {
  if (!validateSubject(subject)) {
    return {
      questions: [],
      error: "Invalid subject. Must be one of: Java, Python, HTML, IT Industry",
    };
  }

  if (count < 1 || count > QUESTIONS_PER_SESSION) {
    return {
      questions: [],
      error: `Question count must be between 1 and ${QUESTIONS_PER_SESSION}`,
    };
  }

  const userKey = userId ? `user:${userId}` : `ip:${ip || "unknown"}`;
  const { allowed } = checkRateLimit(userKey, 5, 60_000);
  if (!allowed) {
    return {
      questions: [],
      error: "Rate limit exceeded. Please wait before generating more questions.",
    };
  }

  const safeSubject = sanitizePrompt(subject);
  const systemPrompt = "You are an expert technical interviewer.";
  const userPrompt = buildGeneratePrompt(safeSubject, count);

  try {
    const raw = await callGroqWithRetry(systemPrompt, userPrompt, MAX_RETRIES);

    const parsed = parseAIResponse<Array<{
      question: string;
      options: string[];
      correctAnswer: string | number;
      explanation: string;
    }>>(raw);

    if (parsed.error) {
      const msg = `Groq response parse failed: ${parsed.error}`;
      console.error(msg);
      return useFallback(subject, count, msg);
    }

    const questionsData = parsed.data;
    if (!Array.isArray(questionsData) || questionsData.length === 0) {
      const msg = "Groq returned empty questions array";
      console.error(msg);
      return useFallback(subject, count, msg);
    }

    const wrapper = { questions: questionsData };
    const validation = validateQuestionArray(wrapper, count);
    if (!validation.valid) {
      const msg = `Groq validation failed: ${validation.error}`;
      console.error(msg);
      return useFallback(subject, count, msg);
    }

    const questions = questionsData.map((q, i) => convertGroqQuestion(q, i));
    return { questions };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Groq API Error:", msg);
    return useFallback(subject, count, `Groq API Error: ${msg}`);
  }
}

function useFallback(
  subject: string,
  count: number,
  reason?: string
): Promise<{ questions: Question[]; warning: string }> {
  const fallback = getFallbackQuestions(subject, count);
  const baseWarning = "AI unavailable, loading backup questions";
  const warning = reason ? `${baseWarning}. Reason: ${reason}` : baseWarning;
  return Promise.resolve({
    questions: fallback,
    warning,
  });
}
