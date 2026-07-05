import type { Question } from "@/lib/types";
import { evaluateResult } from "@/lib/resultEngine";
import { evaluateTextAnswersWithAI, evaluateMCQAnswers as evaluateMCQAnswersAI } from "@/lib/ai/answer-evaluator";

export interface EvaluationResult {
  score: number;
  passingMarks: number;
  totalQuestions: number;
  correctCount: number;
  textScore: number;
  mcqCorrect: number;
  mcqTotal: number;
  passed: boolean;
  grade: string;
  details: Array<{
    questionIndex: number;
    type: "text" | "mcq";
    correct: boolean;
    score?: number;
    maxScore?: number;
    feedback?: string;
  }>;
}

export async function evaluateSessionAttempt(
  customQuestions: Array<{ question: string; expectedAnswer?: string }>,
  textAnswers: (string | null | undefined)[],
  mcqQuestions: Question[],
  mcqAnswers: (number | null | undefined)[],
  passingMarks: number
): Promise<EvaluationResult> {
  const textQuestionData = customQuestions.map((q, i) => ({
    index: i,
    question: q.question,
    expectedAnswer: q.expectedAnswer,
  }));

  const { evaluations: textEvaluations, error: textError } = await evaluateTextAnswersWithAI(
    textQuestionData,
    textAnswers
  );

  // Requirement: each question carries 1 mark (maxScore = 1 per question)
  let textScore = 0;
  const textDetails: Array<{
    questionIndex: number;
    type: "text";
    correct: boolean;
    score: number;
    maxScore: number;
    feedback: string;
  }> = [];

  if (textError) {
    console.warn("AI text evaluation failed, using fallback:", textError);
    for (let i = 0; i < customQuestions.length; i++) {
      const isCorrect = (textAnswers[i]?.trim()?.length ?? 0) > 0;
      const score = isCorrect ? 1 : 0;
      textScore += score;

      textDetails.push({
        questionIndex: i,
        type: "text",
        correct: isCorrect,
        score,
        maxScore: 1,
        feedback: "AI evaluation unavailable",
      });
    }
  } else {
    textEvaluations.forEach((textEval) => {
      const isCorrect = textEval.isCorrect;
      const score = isCorrect ? 1 : 0;

      textScore += score;

      textDetails.push({
        questionIndex: textEval.questionIndex,
        type: "text",
        correct: isCorrect,
        score,
        maxScore: 1,
        feedback: textEval.feedback,
      });
    });
  }

  const mcqEvals = evaluateMCQAnswersAI(
    mcqQuestions.map((q, i) => ({ index: i, correctAnswer: q.correctAnswer })),
    mcqAnswers
  );

  let mcqCorrect = 0;
  const mcqDetails = mcqEvals.map((mcqEval) => {
    if (mcqEval.isCorrect) mcqCorrect++;
    return {
      questionIndex: mcqEval.questionIndex,
      type: "mcq" as const,
      correct: mcqEval.isCorrect,
      score: mcqEval.score,
      maxScore: mcqEval.maxScore,
      feedback: mcqEval.isCorrect ? "Correct answer" : "Incorrect answer",
    };
  });

  const totalQuestions = customQuestions.length + mcqQuestions.length;

  const correctCount = textDetails.filter((d) => d.correct).length + mcqCorrect;

  // RAW MARKS out of totalQuestions (each question contributes 1 raw point)
  const totalScoreRaw = textScore + mcqDetails.reduce((sum, d) => sum + d.score, 0);

  // Convert to OUT OF 100
  const totalQuestionsNum = Math.max(1, totalQuestions);
  const totalScore = Math.round((totalScoreRaw / totalQuestionsNum) * 100);

  const passingMarksNum = Number(passingMarks);


  const { passed, grade } = evaluateResult(totalScore, passingMarksNum);

  return {
    score: totalScore,
    passingMarks: passingMarksNum,
    totalQuestions,
    correctCount,
    textScore,
    mcqCorrect,
    mcqTotal: mcqQuestions.length,
    passed,
    grade,
    details: [...textDetails, ...mcqDetails],
  };
}