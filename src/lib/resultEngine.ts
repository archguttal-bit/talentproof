export interface EvaluationResult {
  score: number;
  passingMarks: number;
  passed: boolean;
  grade: string;
}

export function evaluateResult(
  score: number,
  passingMarks: number
): EvaluationResult {
  const s = Number(score);
  const p = Number(passingMarks);

  if (Number.isNaN(s) || Number.isNaN(p)) {
    throw new Error("Invalid score or passing marks");
  }

  const passed = s >= p;
  const grade = getGrade(s, passed);

  return { score: s, passingMarks: p, passed, grade };
}

function getGrade(score: number, passed: boolean): string {
  if (!passed) {
    return "Fail";
  }
  if (score >= 90) { return "A+"; }
  if (score >= 80) { return "A"; }
  if (score >= 70) { return "B"; }
  if (score >= 60) { return "C"; }
  return "Pass";
}
