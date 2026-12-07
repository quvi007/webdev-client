"use client";

import type { ReactNode } from "react";
import { FaCheck, FaTimes } from "react-icons/fa";
import type { GradeResult, Question, QuestionResult, Quiz } from "../../../store/quizzesStore";
import SafeHtml from "./SafeHtml";

// A graded attempt: score at the top, then every question with the answer
// that was given, marked green ✓ (right) or red ✗ (wrong).
// When `showCorrectAnswers` is on (and the quiz includes the answers),
// the right answer is pointed out too.
export default function QuizResults({
  quiz,
  result,
  showCorrectAnswers,
  heading,
  actions,
}: {
  quiz: Quiz;
  result: GradeResult;
  showCorrectAnswers: boolean;
  heading?: ReactNode;
  actions?: ReactNode;
}) {
  const byQuestion = new Map(result.results.map((r) => [r.question, r]));
  const wrong = result.results.filter((r) => !r.correct).length;
  // Only the questions that were graded in this attempt. If faculty add a
  // question later, it isn't shown as "unanswered" in old results.
  const gradedQuestions = quiz.questions.filter((q) => byQuestion.has(q._id));

  return (
    <div id="wd-quiz-results" className="max-w-3xl">
      {heading}
      <h2 className="mb-1 text-2xl font-semibold">{quiz.title}</h2>
      <div id="wd-quiz-score" className="mb-4 flex flex-wrap items-baseline gap-x-4 border-y border-neutral-300 py-3">
        <span className="text-xl">
          Score: <b>{result.score}</b> out of {result.totalPoints}
        </span>
        <span className="text-sm text-neutral-600">
          {wrong === 0 ? "Every answer is correct." : `${wrong} question${wrong === 1 ? "" : "s"} answered incorrectly.`}
        </span>
      </div>
      {actions && <div className="mb-4 flex flex-wrap gap-2">{actions}</div>}

      <ol className="m-0 list-none p-0">
        {gradedQuestions.map((q, i) => (
          <li key={q._id} className="mb-5">
            <GradedQuestion
              question={q}
              number={i + 1}
              result={byQuestion.get(q._id)}
              showCorrectAnswers={showCorrectAnswers}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}

function Mark({ correct }: { correct: boolean }) {
  return correct ? (
    <FaCheck className="shrink-0 text-green-600" aria-label="correct" />
  ) : (
    <FaTimes className="shrink-0 text-red-600" aria-label="incorrect" />
  );
}

function GradedQuestion({
  question: q,
  number,
  result,
  showCorrectAnswers,
}: {
  question: Question;
  number: number;
  result: QuestionResult | undefined;
  showCorrectAnswers: boolean;
}) {
  const correct = !!result?.correct;
  const answer = result?.answer ?? null;

  // One option row (multiple choice / true-false). A plain function that
  // returns JSX, not a component, so React doesn't re-create it each render.
  const option = (key: string, label: string, chosen: boolean, isRight?: boolean) => {
    const reveal = showCorrectAnswers && isRight;
    return (
      <div
        key={key}
        className={
          "flex items-center gap-2 rounded px-2 py-1.5 " +
          (chosen ? (correct ? "bg-green-50 font-semibold text-green-800" : "bg-red-50 font-semibold text-red-800") : "") +
          (!chosen && reveal ? " text-green-700" : "")
        }
      >
        <span className="flex w-4 justify-center">{chosen && <Mark correct={correct} />}</span>
        <input type="radio" checked={chosen} readOnly disabled className="h-4 w-4" />
        <span>{label}</span>
        {chosen && <span className="text-xs font-normal">(your answer)</span>}
        {reveal && !chosen && <span className="text-xs">(correct answer)</span>}
      </div>
    );
  };

  return (
    <div
      className={
        "wd-graded-question rounded border-2 bg-white " +
        (correct ? "border-green-500" : "border-red-400")
      }
    >
      <div className={"flex items-center justify-between px-3 py-2 " + (correct ? "bg-green-50" : "bg-red-50")}>
        <span className="flex items-center gap-2 font-semibold">
          <Mark correct={correct} /> Question {number}
          {answer === null && <span className="text-sm font-normal text-neutral-600">(not answered)</span>}
        </span>
        <span className="text-sm">
          {result?.pointsEarned ?? 0} / {q.points} pts
        </span>
      </div>
      <div className="p-3">
        <SafeHtml html={q.question} className="mb-3" />

        {q.type === "MULTIPLE_CHOICE" &&
          q.choices.map((c) => (
            option(c._id, c.text, answer === c._id, c.correct)
          ))}

        {q.type === "TRUE_FALSE" &&
          [true, false].map((value) =>
            option(String(value), value ? "True" : "False", answer === value, q.correctAnswer === value),
          )}

        {q.type === "FILL_IN_BLANK" && (
          <div>
            <div
              className={
                "flex items-center gap-2 rounded px-2 py-1.5 " +
                (correct ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800")
              }
            >
              <Mark correct={correct} />
              Your answer: <b>{typeof answer === "string" && answer.trim() ? answer : "(blank)"}</b>
            </div>
            {showCorrectAnswers && q.possibleAnswers && q.possibleAnswers.length > 0 && (
              <div className="mt-2 text-sm text-green-700">
                Correct answer{q.possibleAnswers.length === 1 ? "" : "s"}: {q.possibleAnswers.join(", ")}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
