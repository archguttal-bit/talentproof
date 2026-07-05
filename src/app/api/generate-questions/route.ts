import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { callGroqWithRetry } from "@/lib/groq";
import { parseAIResponse, validateQuestionArray, convertGroqQuestion } from "@/lib/groq-utils";
import { checkRateLimit } from "@/lib/rate-limiter";
import { getFallbackQuestions } from "@/lib/fallback-questions";
import type { Question } from "@/lib/types";

const TOTAL_QUESTIONS = 10;

export async function POST(request: Request) {
  try {
    const { sessionId } = await request.json();
    if (!sessionId) {
      return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
    }

    const session = await db.sessions.findById(sessionId);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    console.log("Session Loaded:", session.subject);
    console.log("Custom Questions:", session.customQuestions.length);

    const customCount = session.customQuestions.length;
    const remaining = Math.max(0, TOTAL_QUESTIONS - customCount);
    console.log("Remaining AI Questions Needed:", remaining);

    let aiQuestions: Question[] = [];
    let warning: string | undefined;

    if (remaining > 0) {
      console.log("Calling Groq...");

      const systemPrompt = "You are an expert technical interviewer.";
      const userPrompt = `Generate technical interview MCQ questions.

Rules:
* Subject: ${session.subject}
* Number of Questions: ${remaining}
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

      try {
        const raw = await callGroqWithRetry(systemPrompt, userPrompt, 3);
        console.log("Groq Response Received");

        const parsed = parseAIResponse<Array<{
          question: string;
          options: string[];
          correctAnswer: string | number;
          explanation: string;
        }>>(raw);

        if (parsed.error) {
          const msg = `Groq response parse failed: ${parsed.error}`;
          console.error(msg);
          warning = `AI unavailable, loading backup questions. Reason: ${msg}`;
          aiQuestions = getFallbackQuestions(session.subject, remaining);
        } else {
          const questionsData = parsed.data;
          if (!Array.isArray(questionsData) || questionsData.length === 0) {
            const msg = "Groq returned empty questions array";
            console.error(msg);
            warning = `AI unavailable, loading backup questions. Reason: ${msg}`;
            aiQuestions = getFallbackQuestions(session.subject, remaining);
          } else {
            const wrapper = { questions: questionsData };
            const validation = validateQuestionArray(wrapper, remaining);
            if (!validation.valid) {
              const msg = `Groq validation failed: ${validation.error}`;
              console.error(msg);
              warning = `AI unavailable, loading backup questions. Reason: ${msg}`;
              aiQuestions = getFallbackQuestions(session.subject, remaining);
            } else {
              aiQuestions = questionsData.map((q, i) => convertGroqQuestion(q, i));
              console.log("AI Questions Generated:", aiQuestions.length);
            }
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("Groq API Error:", msg);
        warning = `AI unavailable, loading backup questions. Reason: Groq API Error: ${msg}`;
        aiQuestions = getFallbackQuestions(session.subject, remaining);
      }
    }

    const finalQuestions = [...session.customQuestions, ...aiQuestions];
    console.log("Final Questions Count:", finalQuestions.length);

    await db.sessions.update(sessionId, { aiQuestions });

    return NextResponse.json({
      customQuestions: session.customQuestions,
      aiQuestions,
      totalQuestions: finalQuestions.length,
      warning,
    });
  } catch (err) {
    console.error("[generate-questions] Unhandled error:", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : String(err),
        stack:
          process.env.NODE_ENV === "development"
            ? err instanceof Error
              ? err.stack
              : undefined
            : undefined,
      },
      { status: 500 }
    );
  }
}
