import { NextResponse } from "next/server";
import { callGroqWithRetry } from "@/lib/groq";

export async function POST(request: Request) {
  try {
    const { type, ...params } = await request.json();

    if (type === "feedback") {
      const { assessmentTitle, score, totalQuestions, correctAnswers, wrongTopics } = params;

      const systemPrompt =
        "You are a professional skill assessment coach. Generate concise, personalized feedback.";
      const userPrompt = `Generate feedback for a candidate who just completed "${assessmentTitle}".

Results:
- Score: ${score}%
- Correct Answers: ${correctAnswers}/${totalQuestions}
${
  wrongTopics?.length > 0
    ? `- Areas needing improvement: ${wrongTopics.join(", ")}`
    : "- All areas show strong understanding"
}

Provide:
1. A brief motivational opening
2. Specific strengths shown in the results
3. Actionable advice ${
        wrongTopics?.length > 0
          ? `for improving in: ${wrongTopics.join(", ")}`
          : "to continue to the next challenge"
      }
4. A closing note about their learning journey

Keep it concise, 3-4 sentences. Professional but warm tone.`;

      const raw = await callGroqWithRetry(systemPrompt, userPrompt);
      return NextResponse.json({ feedback: raw.trim() });
    }

    if (type === "suggestions") {
      const { skills } = params;
      const systemPrompt =
        "You are a career advisor for developers. Return only a JSON array of strings.";
      const userPrompt = `Based on a developer's current skills: ${(skills || []).join(", ")}, suggest 3 specific next skills or technologies they should learn to advance their career. Return exactly 3 items as a JSON array of strings, nothing else.`;

      const raw = await callGroqWithRetry(systemPrompt, userPrompt);
      const cleaned = raw
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      const suggestions = JSON.parse(cleaned);

      if (Array.isArray(suggestions) && suggestions.length === 3) {
        return NextResponse.json({ suggestions });
      }

      return NextResponse.json({
        suggestions: [
          "Explore microservices architecture patterns",
          "Deepen knowledge of cloud-native technologies",
          "Practice system design for distributed systems",
        ],
      });
    }

    return NextResponse.json({ error: "Invalid request type" }, { status: 400 });
  } catch (error) {
    console.error("[ai/feedback] Unhandled error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : String(error),
        stack:
          process.env.NODE_ENV === "development"
            ? error instanceof Error
              ? error.stack
              : undefined
            : undefined,
      },
      { status: 500 }
    );
  }
}
