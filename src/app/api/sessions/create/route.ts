import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateId } from "@/lib/utils";
import { generateQuestionsForSession } from "@/lib/ai/question-generator";
import type { Session } from "@/lib/types";

const TOTAL_QUESTIONS = 10;

function generateSessionCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function POST(request: Request) {
  try {
    console.log("[sessions/create] Received POST request");

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error("[sessions/create] Failed to parse request body:", parseError);
      return NextResponse.json(
        {
          error:
            parseError instanceof Error
              ? parseError.message
              : "Invalid JSON in request body",
        },
        { status: 400 }
      );
    }

    const { sessionName, customQuestions, passingMarks, subject, createdBy } =
      body as {
        sessionName?: string;
        customQuestions?: string | string[];
        passingMarks?: number;
        subject?: string;
        createdBy?: string;
      };

    console.log("[sessions/create] Parsed body:", {
      sessionName,
      subject,
      passingMarks,
      createdBy,
      customQuestionsType: typeof customQuestions,
      customQuestionsLength:
        typeof customQuestions === "string"
          ? customQuestions.length
          : Array.isArray(customQuestions)
            ? customQuestions.length
            : "N/A",
    });

    if (!sessionName || !subject || passingMarks == null) {
      return NextResponse.json(
        { error: "Session name, subject, and passing marks are required" },
        { status: 400 }
      );
    }

    const questions: string[] =
      typeof customQuestions === "string" && customQuestions.trim()
        ? customQuestions
            .split("\n")
            .map((q: string) => q.trim())
            .filter(Boolean)
        : Array.isArray(customQuestions)
          ? customQuestions.filter(
              (q): q is string => typeof q === "string" && q.trim().length > 0
            )
          : [];

    const customCount = questions.length;
    const aiCount = Math.max(0, TOTAL_QUESTIONS - customCount);

    console.log(
      `[sessions/create] Custom questions: ${customCount}, AI questions needed: ${aiCount}`
    );

    let aiQuestions: Awaited<
      ReturnType<typeof generateQuestionsForSession>
    >["questions"] = [];
    let aiWarning: string | undefined;

    if (aiCount > 0) {
      try {
        console.log(
          "[sessions/create] Generating AI questions for subject:",
          subject
        );
        const result = await generateQuestionsForSession(
          subject,
          aiCount,
          createdBy
        );
        if (result.error) {
          console.warn("[sessions/create] AI generation returned error:", result.error);
          aiWarning = result.error;
        } else {
          aiQuestions = result.questions;
          console.log(
            `[sessions/create] AI generated ${aiQuestions.length} questions`
          );
          if (result.warning) {
            console.warn("[sessions/create] AI generation warning:", result.warning);
            aiWarning = result.warning;
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("[sessions/create] AI question generation threw:", err);
        aiWarning = `AI question generation failed. Reason: ${msg}`;
      }
    }

    const session: Session = {
      id: generateId(),
      code: generateSessionCode(),
      sessionName,
      customQuestions: questions,
      aiQuestions,
      passingMarks: Number(passingMarks),
      subject,
      createdAt: new Date().toISOString(),
      createdBy: createdBy || "",
      participants: [],
    };

    console.log("[sessions/create] Writing session to database...");
    await db.sessions.create(session);
    console.log("[sessions/create] Session created successfully");

    return NextResponse.json({ session, warning: aiWarning }, { status: 201 });
  } catch (error) {
    console.error("[sessions/create] Unhandled error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : String(error),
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
