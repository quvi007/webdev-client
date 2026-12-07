"use client";

import { create } from "zustand";

// These mirror webdev-server/Kambaz/Quizzes/schema.ts.

export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
export type QuizType =
  | "GRADED_QUIZ"
  | "PRACTICE_QUIZ"
  | "GRADED_SURVEY"
  | "UNGRADED_SURVEY";
export type AssignmentGroup = "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";

export type Choice = {
  _id: string;
  text: string;
  correct?: boolean; // not sent to students
};

export type Question = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string; // HTML
  choices: Choice[];
  // The fields below are answers, so the server leaves them out for students.
  correctAnswer?: boolean;
  possibleAnswers?: string[];
  caseSensitive?: boolean;
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string; // HTML
  quizType: QuizType;
  assignmentGroup: AssignmentGroup;
  shuffleAnswers: boolean;
  timeLimit: number; // minutes, 0 = no limit
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: boolean;
  accessCode?: string; // faculty only
  hasAccessCode?: boolean; // students get this instead of the code
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string | null; // ISO date string
  availableDate: string | null;
  untilDate: string | null;
  published: boolean;
  questions: Question[];
  // Computed by the server on every read:
  points: number;
  questionCount: number;
};

// --- Answers and grading (mirrors webdev-server/Kambaz/Quizzes/grading.ts)

// MULTIPLE_CHOICE: choice _id, TRUE_FALSE: boolean, FILL_IN_BLANK: text
export type AnswerValue = string | boolean;
// While a quiz is being taken: questionId -> answer
export type AnswerMap = Record<string, AnswerValue>;

export type QuestionResult = {
  question: string; // question _id
  answer: AnswerValue | null; // null = unanswered
  correct: boolean;
  pointsEarned: number;
  pointsPossible: number;
};

export type GradeResult = {
  score: number;
  totalPoints: number;
  results: QuestionResult[];
};

// --- Student attempts (mirrors webdev-server/Kambaz/Attempts/schema.ts)

export type Attempt = {
  _id: string;
  quiz: string;
  course: string;
  user: string;
  attemptNumber: number;
  answers: QuestionResult[]; // graded answers
  score: number;
  totalPoints: number;
  startedAt?: string;
  submittedAt: string;
};

// POST /api/quizzes/:qid/attempts/start
export type AttemptStart = {
  attemptNumber: number;
  startedAt: string;
  remainingSeconds: number | null; // null = no time limit
};

// GET /api/quizzes/:qid/attempts/latest
export type LatestAttempt = {
  attempt: Attempt | null;
  attemptsUsed: number;
  attemptsAllowed: number;
  quiz: Quiz | null; // review copy: has answers only if Show Correct Answers
};

// One entry of GET /api/courses/:cid/attempts/latest (keyed by quiz id)
export type AttemptSummary = Pick<Attempt, "score" | "totalPoints" | "attemptNumber" | "submittedAt">;

type QuizzesStore = {
  quizzes: Quiz[];
  setQuizzes: (quizzes: Quiz[]) => void;
  addQuiz: (quiz: Quiz) => void;
  updateQuiz: (quiz: Quiz) => void;
  deleteQuiz: (quizId: string) => void;
};

export const useQuizzesStore = create<QuizzesStore>((set) => ({
  quizzes: [],
  setQuizzes: (quizzes) => set({ quizzes }),
  addQuiz: (quiz) => set((state) => ({ quizzes: [...state.quizzes, quiz] })),
  updateQuiz: (quiz) =>
    set((state) => ({
      quizzes: state.quizzes.map((q) => (q._id === quiz._id ? quiz : q)),
    })),
  deleteQuiz: (quizId) =>
    set((state) => ({
      quizzes: state.quizzes.filter((q) => q._id !== quizId),
    })),
}));
