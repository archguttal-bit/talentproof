"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function generateFeedback(
  assessmentTitle: string,
  score: number,
  totalQuestions: number,
  correctAnswers: number,
  wrongTopics: string[]
): Promise<string> {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return getFallbackFeedback(score, totalQuestions, correctAnswers);
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are a professional skill assessment coach. Generate personalized feedback for a candidate who just completed "${assessmentTitle}".

Results:
- Score: ${score}%
- Correct Answers: ${correctAnswers}/${totalQuestions}
${wrongTopics.length > 0 ? `- Areas needing improvement: ${wrongTopics.join(", ")}` : "- All areas show strong understanding"}

Provide:
1. A brief motivational opening
2. Specific strengths shown in the results
3. ${wrongTopics.length > 0 ? `Actionable advice for improving in: ${wrongTopics.join(", ")}` : "Encouragement to continue to the next challenge"}
4. A closing note about their learning journey

Keep it concise, 3-4 sentences maximum. Use a professional but warm tone.`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    return response.text();
  } catch {
    return getFallbackFeedback(score, totalQuestions, correctAnswers);
  }
}

function getFallbackFeedback(
  score: number,
  totalQuestions: number,
  correctAnswers: number
): string {
  if (score >= 90) {
    return `Outstanding performance! You scored ${correctAnswers}/${totalQuestions} (${score}%), demonstrating exceptional mastery. Your understanding of the subject matter is impressive. Keep challenging yourself with more advanced topics to continue growing.`;
  } else if (score >= 75) {
    return `Great job! You achieved ${correctAnswers}/${totalQuestions} (${score}%), showing solid comprehension. You have a strong foundation—focus on the few areas where you missed points to turn this into a perfect score.`;
  } else if (score >= 60) {
    return `Good effort! With ${correctAnswers}/${totalQuestions} (${score}%), you're on the right track. Review the topics you missed and try again. Consistent practice is the key to mastery.`;
  } else {
    return `Thanks for completing this assessment. You scored ${correctAnswers}/${totalQuestions} (${score}%). Don't be discouraged—this is a great starting point. Use the results to identify areas for focused study, and retake when ready.`;
  }
}

export async function generateAISuggestions(userSkills: string[]): Promise<string[]> {
  try {
    if (!process.env.GEMINI_API_KEY || userSkills.length === 0) {
      return defaultSuggestions();
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `Based on a developer's current skills: ${userSkills.join(", ")}, suggest 3 specific next skills or technologies they should learn to advance their career. Consider complementary technologies and emerging trends. Return exactly 3 items as a JSON array of strings, nothing else.`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text().trim();

    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.length === 3) {
        return parsed;
      }
    } catch {
      // If parsing fails, use fallback
    }

    return defaultSuggestions();
  } catch {
    return defaultSuggestions();
  }
}

function defaultSuggestions(): string[] {
  return [
    "Explore microservices architecture patterns",
    "Deepen knowledge of cloud-native technologies",
    "Practice system design for distributed systems",
  ];
}
