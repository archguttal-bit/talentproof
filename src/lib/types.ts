export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  avatar: string;
  role: string;
  position?: string;
  company?: string;
  bio: string;
  skills: string[];
  completedAssessments: string[];
  certificates: string[];
  createdAt: string;
}

export interface Question {
  id: string;
  type: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface Assessment {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  duration: number;
  totalQuestions: number;
  passingScore: number;
  icon: string;
  questions: Question[];
}

export interface Certificate {
  id: string;
  userId: string;
  assessmentId: string;
  assessmentTitle: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  issuedAt: string;
  certificateId: string;
  sessionId?: string;
}

export interface Violation {
  type: string;
  timestamp: number;
}

export interface Attempt {
  id: string;
  sessionId: string;
  candidateUserId: string;
  candidateEmail: string;
  candidateName: string;
  status: "in-progress" | "completed";
  startedAt: string;
  completedAt?: string;
  violations?: Violation[];
  forcedSubmission?: boolean;
}

export interface Evaluation {
  technical_knowledge: number;
  communication: number;
  confidence: number;
  feedback: string;
}

export interface InterviewRound {
  round: number;
  question: string;
  category: string;
  answer: string;
  evaluation: Evaluation;
}

export interface InterviewReport {
  technical_knowledge: number;
  communication: number;
  confidence: number;
  overall: number;
  strengths: string[];
  weaknesses: string[];
  summary: string;
}

export interface InterviewState {
  attemptId: string;
  sessionId: string;
  subject: string;
  customQuestions: string[];
  currentRound: number;
  totalRounds: number;
  rounds: InterviewRound[];
  report?: InterviewReport;
  status: "in-progress" | "completed";
  startedAt: string;
  completedAt?: string;
}

export interface Participant {
  email: string;
  name: string;
  score: number;
  passed: boolean;
  completedAt: string;
  forcedSubmission?: boolean;
  failedDueToCheating?: boolean;
  violationCount?: number;
}

export interface Session {
  id: string;
  code: string;
  sessionName: string;
  customQuestions: string[];
  aiQuestions: Question[];
  passingMarks: number;
  subject: string;
  createdAt: string;
  createdBy: string;
  participants: Participant[];
}
