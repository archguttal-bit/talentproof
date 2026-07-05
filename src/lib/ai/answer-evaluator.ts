import { callGroqWithRetry } from "@/lib/groq";
import { parseAIResponse } from "@/lib/groq-utils";

export interface TextAnswerEvaluation {
  questionIndex: number;
  isCorrect: boolean;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface EvaluationResponse {
  evaluations: TextAnswerEvaluation[];
}

function buildEvaluationPrompt(
  questions: Array<{ index: number; question: string; expectedAnswer?: string }>,
  answers: (string | null | undefined)[]
): string {
  const qaPairs = questions.map((q, i) => {
    const answer = answers[i]?.trim() || "(no answer provided)";
    const expected = q.expectedAnswer ? `\nExpected/Reference Answer: ${q.expectedAnswer}` : "";
    return `Question ${q.index + 1}: ${q.question}${expected}
Candidate Answer: ${answer}`;
  }).join("\n\n---\n\n");

  return `Evaluate the following technical interview answers. Score each answer from 0-10 based on correctness, completeness, and relevance.

${qaPairs}

Scoring Guidelines:
- 10: Perfect/Complete correct answer
- 7-9: Mostly correct with minor omissions
- 4-6: Partially correct, significant gaps
- 1-3: Mostly incorrect but shows some understanding
- 0: Completely incorrect or no answer

Return ONLY valid JSON in this exact format:
{
  "evaluations": [
    {
      "questionIndex": 0,
      "isCorrect": true,
      "score": 8,
      "maxScore": 10,
      "feedback": "Good answer, covered key points but missed X"
    }
  ]
}

No markdown, no extra text.`;
}

export async function evaluateTextAnswersWithAI(
  questions: Array<{ index: number; question: string; expectedAnswer?: string }>,
  answers: (string | null | undefined)[]
): Promise<{ evaluations: TextAnswerEvaluation[]; error?: string }> {
  if (questions.length === 0) {
    return { evaluations: [] };
  }

  const systemPrompt = "You are an expert technical interviewer evaluating candidate answers. Be fair but rigorous.";
  const userPrompt = buildEvaluationPrompt(questions, answers);

  try {
    const raw = await callGroqWithRetry(systemPrompt, userPrompt, 2);
    const parsed = parseAIResponse<EvaluationResponse>(raw);

    if (parsed.error || !parsed.data?.evaluations) {
      return {
        evaluations: [],
        error: parsed.error || "Invalid AI evaluation response",
      };
    }

    return { evaluations: parsed.data.evaluations };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("AI Evaluation Error:", msg);
    return { evaluations: [], error: `AI Evaluation failed: ${msg}` };
  }
}

export function evaluateMCQAnswers(
  questions: Array<{ index: number; correctAnswer: number }>,
  answers: (number | null | undefined)[]
): Array<{ questionIndex: number; isCorrect: boolean; score: number; maxScore: number }> {
  return questions.map((q) => {
    const answer = answers[q.index];
    const isCorrect = answer != null && answer === q.correctAnswer;
    return {
      questionIndex: q.index,
      isCorrect,
      score: isCorrect ? 1 : 0,
      maxScore: 1,
    };
  });
}