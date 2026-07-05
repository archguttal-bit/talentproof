"use server";

import { callGroqWithRetry } from "@/lib/groq";
import type { Evaluation, InterviewReport, InterviewRound } from "@/lib/types";

function parseJSON<T>(raw: string): T | null {
  try {
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

export async function generateFirstQuestion(
  subject: string,
  customQuestions?: string[]
): Promise<{ question: string; category: string }> {
  if (customQuestions && customQuestions.length > 0) {
    return { question: customQuestions[0], category: "technical" };
  }

  const systemPrompt = `You are a technical interviewer for ${subject}. Always return valid JSON.`;
  const userPrompt = `Generate the first interview question about ${subject} for a candidate.

The question should be open-ended and assess fundamental understanding.
Keep it clear and concise, 1-2 sentences.

Return ONLY valid JSON:
{ "question": "...", "category": "technical" }`;

  const raw = await callGroqWithRetry(systemPrompt, userPrompt, 2);
  const parsed = parseJSON<{ question: string; category: string }>(raw);
  if (!parsed || !parsed.question) {
    return { question: `Tell me about your experience with ${subject}.`, category: "technical" };
  }
  return parsed;
}

export async function evaluateAnswer(
  question: string,
  answer: string
): Promise<Evaluation> {
  const systemPrompt = "You are a technical interviewer evaluating a candidate's answer. Always return valid JSON.";
  const userPrompt = `Evaluate this interview answer.

Question: ${question}
Candidate's answer: ${answer}

Score each dimension 1-10:
- technical_knowledge: depth and accuracy
- communication: clarity and structure
- confidence: how certain they seem

Provide 1-2 sentences of feedback.

Return ONLY valid JSON:
{
  "technical_knowledge": 7,
  "communication": 6,
  "confidence": 8,
  "feedback": "Brief constructive feedback here."
}`;

  const raw = await callGroqWithRetry(systemPrompt, userPrompt, 2);
  const parsed = parseJSON<Evaluation>(raw);
  if (!parsed || parsed.technical_knowledge == null) {
    const hasContent = answer.trim().length > 5;
    return {
      technical_knowledge: hasContent ? 5 : 2,
      communication: hasContent ? 5 : 2,
      confidence: hasContent ? 5 : 2,
      feedback: hasContent ? "Answer provided but could not be fully evaluated." : "Very brief or no answer given.",
    };
  }
  return {
    technical_knowledge: Math.max(1, Math.min(10, parsed.technical_knowledge)),
    communication: Math.max(1, Math.min(10, parsed.communication)),
    confidence: Math.max(1, Math.min(10, parsed.confidence)),
    feedback: parsed.feedback || "",
  };
}

export async function generateNextQuestion(
  subject: string,
  rounds: InterviewRound[],
  customQuestions: string[]
): Promise<{ question: string; category: string } | null> {
  const nextIdx = rounds.length;

  if (nextIdx < customQuestions.length) {
    return { question: customQuestions[nextIdx], category: "technical" };
  }

  if (nextIdx >= 7) return null;

  const conversationHistory = rounds
    .map(
      (r) =>
        `Q: ${r.question}\nA: ${r.answer}\nEval: tech=${r.evaluation.technical_knowledge}/10, comm=${r.evaluation.communication}/10, conf=${r.evaluation.confidence}/10`
    )
    .join("\n\n");

  const systemPrompt = `You are a technical interviewer for ${subject}. Always return valid JSON.`;

  const weaknesses = rounds
    .filter((r) => r.evaluation.technical_knowledge < 6)
    .map((r) => r.question);

  let instruction: string;
  if (weaknesses.length > 0) {
    instruction = `The candidate struggled with: "${weaknesses[0]}". Ask a simpler follow-up to probe their understanding of this area.`;
  } else {
    instruction = `The candidate has answered well so far. Move to a new ${subject} topic. Ask a progressively harder question.`;
  }

  const userPrompt = `You are conducting a ${subject} interview. Here is the conversation so far:

${conversationHistory}

${instruction}

Return ONLY valid JSON:
{ "question": "...", "category": "technical" }`;

  const raw = await callGroqWithRetry(systemPrompt, userPrompt, 2);
  const parsed = parseJSON<{ question: string; category: string }>(raw);
  if (!parsed || !parsed.question) {
    return null;
  }
  return parsed;
}

export async function generateReport(
  rounds: InterviewRound[]
): Promise<InterviewReport> {
  const conversation = rounds
    .map(
      (r, i) =>
        `Round ${i + 1}:
Question: ${r.question}
Category: ${r.category}
Answer: ${r.answer}
Score: tech=${r.evaluation.technical_knowledge}/10, comm=${r.evaluation.communication}/10, conf=${r.evaluation.confidence}/10
Feedback: ${r.evaluation.feedback}`
    )
    .join("\n\n");

  const systemPrompt = "You are a technical interviewer generating a final report. Always return valid JSON.";
  const userPrompt = `Based on this full interview:

${conversation}

Generate a final scoring report.

Return ONLY valid JSON:
{
  "technical_knowledge": 7,
  "communication": 6,
  "confidence": 8,
  "overall": 7,
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "summary": "Brief overall assessment (2-3 sentences)."
}`;

  const raw = await callGroqWithRetry(systemPrompt, userPrompt, 2);
  const parsed = parseJSON<InterviewReport>(raw);
  if (!parsed || parsed.overall == null) {
    const avgTech = Math.round(
      rounds.reduce((s, r) => s + r.evaluation.technical_knowledge, 0) / rounds.length
    );
    const avgComm = Math.round(
      rounds.reduce((s, r) => s + r.evaluation.communication, 0) / rounds.length
    );
    const avgConf = Math.round(
      rounds.reduce((s, r) => s + r.evaluation.confidence, 0) / rounds.length
    );
    const overall = Math.round((avgTech + avgComm + avgConf) / 3);
    return {
      technical_knowledge: avgTech,
      communication: avgComm,
      confidence: avgConf,
      overall,
      strengths: ["Completed all interview rounds"],
      weaknesses: [],
      summary: `Candidate scored ${overall}/10 overall across ${rounds.length} interview rounds.`,
    };
  }
  return {
    technical_knowledge: Math.max(1, Math.min(10, parsed.technical_knowledge)),
    communication: Math.max(1, Math.min(10, parsed.communication)),
    confidence: Math.max(1, Math.min(10, parsed.confidence)),
    overall: Math.max(1, Math.min(10, parsed.overall)),
    strengths: parsed.strengths || [],
    weaknesses: parsed.weaknesses || [],
    summary: parsed.summary || "",
  };
}
