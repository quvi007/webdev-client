import type {
  AssignmentGroup,
  Choice,
  Question,
  QuestionType,
  Quiz,
  QuizType,
} from "../../../store/quizzesStore";

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};

// Ids are created in the browser so a new question/choice can be tracked
// (edited, removed) before it has ever been saved to the server.
export const newId = () => crypto.randomUUID();

export const newChoice = (text = ""): Choice => ({ _id: newId(), text, correct: false });

// A new question is multiple choice by default, with two empty choices.
export const newQuestion = (): Question => ({
  _id: newId(),
  type: "MULTIPLE_CHOICE",
  title: "New Question",
  points: 1,
  question: "",
  choices: [newChoice(), newChoice()],
  correctAnswer: true,
  possibleAnswers: [""],
  caseSensitive: false,
});

// Switching type keeps the shared fields (title, points, question text) and
// makes sure the new type has something to edit.
export function withType(q: Question, type: QuestionType): Question {
  const next = { ...q, type };
  if (type === "MULTIPLE_CHOICE" && next.choices.length === 0) {
    next.choices = [newChoice(), newChoice()];
  }
  if (type === "FILL_IN_BLANK" && !(next.possibleAnswers ?? []).length) {
    next.possibleAnswers = [""];
  }
  if (type === "TRUE_FALSE" && next.correctAnswer === undefined) {
    next.correctAnswer = true;
  }
  return next;
}

// Problems that must be fixed before "Update Question" is accepted.
export function validateQuestion(q: Question): string[] {
  const errors: string[] = [];
  if (!q.title.trim()) errors.push("The question needs a title.");
  if (!(q.points >= 0)) errors.push("Points can't be negative.");
  if (q.type === "MULTIPLE_CHOICE") {
    if (q.choices.length < 2) errors.push("Add at least two choices.");
    if (q.choices.some((c) => !c.text.trim())) errors.push("Every choice needs some text (or remove it).");
    if (q.choices.filter((c) => c.correct).length !== 1) errors.push("Select the one correct choice.");
  }
  if (q.type === "FILL_IN_BLANK") {
    if (!(q.possibleAnswers ?? []).some((a) => a.trim())) errors.push("Add at least one correct answer.");
  }
  return errors;
}

// Trim answers and drop empty fill-in-the-blank rows before saving.
export function cleanQuestion(q: Question): Question {
  return {
    ...q,
    title: q.title.trim(),
    choices: q.choices.map((c) => ({ ...c, text: c.text.trim() })),
    possibleAnswers: (q.possibleAnswers ?? []).map((a) => a.trim()).filter(Boolean),
  };
}

// Display labels for the stored enum values. Reused by Details and Editor.
export const QUIZ_TYPE_LABELS: Record<QuizType, string> = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
};

export const ASSIGNMENT_GROUP_LABELS: Record<AssignmentGroup, string> = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};

export const yesNo = (value: boolean) => (value ? "Yes" : "No");

export const formatTimeLimit = (minutes: number) =>
  minutes > 0 ? `${minutes} Minute${minutes === 1 ? "" : "s"}` : "No time limit";

// Small pure helpers shared by the quiz screens. "Pure" = same input, same
// output, no side effects, which makes them easy to reason about and test.

export type Availability =
  | { status: "CLOSED"; label: string }
  | { status: "AVAILABLE"; label: string }
  | { status: "NOT_YET"; label: string };

// Canvas style: "Dec 6 at 11:59 PM". Empty string when there's no date.
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const day = date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const time = date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return `${day} at ${time}`;
}

//   now > Until               -> Closed
//   now < Available           -> Not available until <Available>
//   otherwise (or no dates)   -> Available
export function availabilityOf(quiz: Quiz, now: Date = new Date()): Availability {
  if (quiz.untilDate && now > new Date(quiz.untilDate)) {
    return { status: "CLOSED", label: "Closed" };
  }
  if (quiz.availableDate && now < new Date(quiz.availableDate)) {
    return {
      status: "NOT_YET",
      label: `Not available until ${formatDate(quiz.availableDate)}`,
    };
  }
  return { status: "AVAILABLE", label: "Available" };
}

// <input type="datetime-local"> works with local time text such as
// "2026-12-24T09:30" (no timezone). The server stores real instants
// (ISO strings in UTC). These two convert between them.
export function toDateTimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

export function fromDateTimeLocal(value: string): string | null {
  if (!value) return null;
  const date = new Date(value); // parsed as local time
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export type QuizSort = "CREATED" | "NAME" | "DUE" | "AVAILABLE";

export const SORT_LABELS: Record<QuizSort, string> = {
  CREATED: "Date created",
  NAME: "Name",
  DUE: "Due date",
  AVAILABLE: "Available date",
};

// Missing dates sort last, so quizzes without a date don't jump to the top.
const byDate = (a: string | null, b: string | null) => {
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return new Date(a).getTime() - new Date(b).getTime();
};

// Returns a new array; never mutates the store's array.
export function sortQuizzes(quizzes: Quiz[], sort: QuizSort): Quiz[] {
  const copy = [...quizzes];
  switch (sort) {
    case "NAME":
      return copy.sort((a, b) =>
        a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: "base" }),
      );
    case "DUE":
      return copy.sort((a, b) => byDate(a.dueDate, b.dueDate));
    case "AVAILABLE":
      return copy.sort((a, b) => byDate(a.availableDate, b.availableDate));
    default:
      return copy; // server order = creation order
  }
}

export const pluralize = (n: number, word: string) =>
  `${n} ${word}${n === 1 ? "" : "s"}`;

// --- Taking a quiz (Step 10)

// "Shuffle Answers": a copy of the quiz with every multiple choice
// question's choices in random order (Fisher-Yates shuffle). Called once
// when the quiz loads, so the order stays put while the student answers.
export function withShuffledChoices(quiz: Quiz): Quiz {
  const shuffle = <T,>(items: T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  return {
    ...quiz,
    questions: quiz.questions.map((q) =>
      q.type === "MULTIPLE_CHOICE" ? { ...q, choices: shuffle(q.choices) } : q,
    ),
  };
}

// 754 seconds -> "12:34", 3725 -> "1:02:05"
export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const pad = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}

// Time between two ISO dates, e.g. "4 min 12 s" or "45 s".
export function formatDuration(fromIso: string | undefined, toIso: string | undefined): string {
  if (!fromIso || !toIso) return "";
  const seconds = Math.max(0, Math.round((new Date(toIso).getTime() - new Date(fromIso).getTime()) / 1000));
  const m = Math.floor(seconds / 60);
  return m > 0 ? `${m} min ${seconds % 60} s` : `${seconds} s`;
}
