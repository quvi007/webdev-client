"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { FaLock, FaRegClock } from "react-icons/fa";
import type { AnswerMap, AnswerValue, Question, Quiz } from "../../../store/quizzesStore";
import SafeHtml from "./SafeHtml";
import { formatCountdown } from "./utils";

// Answering a quiz. Shared by faculty Preview and students taking a quiz.
// It only collects answers; grading happens on the server after Submit.
// It never needs the correct answers, so it works with the student view.
//
// Quiz settings it follows:
//   oneQuestionAtATime          -> one question per screen, Previous / Next
//   lockQuestionsAfterAnswering -> (with one at a time) no going back
//   deadline (from timeLimit)   -> countdown, auto-submits at 0:00
export default function QuizTaker({
  quiz,
  answers,
  onAnswer,
  onSubmit,
  submitting = false,
  deadline = null,
  banner,
  footer,
}: {
  quiz: Quiz;
  answers: AnswerMap;
  onAnswer: (questionId: string, value: AnswerValue) => void;
  onSubmit: () => void;
  submitting?: boolean;
  deadline?: number | null; // epoch milliseconds; null = no time limit
  banner?: ReactNode;
  footer?: ReactNode;
}) {
  const questions = quiz.questions;
  const oneAtATime = quiz.oneQuestionAtATime && questions.length > 1;
  const lock = oneAtATime && quiz.lockQuestionsAfterAnswering;
  const [current, setCurrent] = useState(0);
  const [timeUp, setTimeUp] = useState(false);
  const unanswered = questions.filter((q) => !isAnswered(answers[q._id])).length;

  const submit = () => {
    if (
      unanswered > 0 &&
      !window.confirm(
        `You have ${unanswered} unanswered question${unanswered === 1 ? "" : "s"}. Submit anyway?`,
      )
    ) {
      return;
    }
    onSubmit();
  };

  // With locking, questions before the current one can't be revisited.
  const canVisit = (i: number) => !lock || i >= current;
  const goTo = (i: number) => {
    if (i < 0 || i >= questions.length || !canVisit(i)) return;
    setCurrent(i);
    window.scrollTo({ top: 0 });
  };

  const visible = oneAtATime ? [questions[current]] : questions;

  return (
    <div id="wd-quiz-taker" className="max-w-3xl">
      {banner}
      <div className="mb-1 flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-2xl font-semibold">{quiz.title}</h2>
        {deadline !== null && (
          <Countdown
            deadline={deadline}
            onExpire={() => {
              // Time's up: submit what's there, no confirmation.
              setTimeUp(true);
              onSubmit();
            }}
          />
        )}
      </div>
      <SafeHtml html={quiz.description} className="mb-4 text-neutral-700" />
      {timeUp && (
        <p role="alert" className="mb-4 rounded border border-red-300 bg-red-50 p-2 text-sm text-red-700">
          Time&apos;s up! Your answers are being submitted.
        </p>
      )}
      <hr className="mb-4" />

      {questions.length === 0 && <p className="text-neutral-600">This quiz has no questions.</p>}

      {oneAtATime && (
        <nav aria-label="Questions" className="mb-4 flex flex-wrap items-center gap-1">
          {questions.map((q, i) => (
            <button
              key={q._id}
              type="button"
              onClick={() => goTo(i)}
              disabled={!canVisit(i)}
              aria-current={i === current ? "step" : undefined}
              title={!canVisit(i) ? "Locked" : isAnswered(answers[q._id]) ? "Answered" : "Not answered"}
              className={
                "flex h-8 min-w-8 items-center justify-center gap-1 rounded border px-2 text-sm " +
                (i === current
                  ? "border-red-600 bg-red-600 text-white"
                  : !canVisit(i)
                    ? "cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400"
                    : isAnswered(answers[q._id])
                      ? "border-neutral-400 bg-neutral-200"
                      : "border-neutral-300 bg-white")
              }
            >
              {!canVisit(i) && <FaLock className="text-[10px]" />}
              {i + 1}
            </button>
          ))}
        </nav>
      )}

      <ol className="m-0 list-none p-0">
        {visible.map((q) => {
          const i = questions.indexOf(q);
          return (
            <li key={q._id} className="mb-5">
              <QuestionToAnswer
                question={q}
                number={i + 1}
                value={answers[q._id]}
                onChange={(value) => onAnswer(q._id, value)}
              />
            </li>
          );
        })}
      </ol>

      {oneAtATime && (
        <div className="mb-4 flex justify-between">
          {lock ? (
            <span className="flex items-center gap-1 text-sm text-neutral-600">
              <FaLock className="text-xs" /> You can&apos;t go back after moving on.
            </span>
          ) : (
            <button type="button" onClick={() => goTo(current - 1)} disabled={current === 0}
              className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm disabled:opacity-40">
              ◀ Previous
            </button>
          )}
          {current < questions.length - 1 && (
            <button type="button" id="wd-quiz-next" onClick={() => goTo(current + 1)}
              className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm">
              Next ▶
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-neutral-300 pt-4">
        <span className="text-sm text-neutral-600">
          {questions.length - unanswered} of {questions.length} answered
        </span>
        <button
          type="button"
          id="wd-quiz-submit"
          onClick={submit}
          disabled={submitting || timeUp}
          className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit Quiz"}
        </button>
      </div>
      {footer}
    </div>
  );
}

const isAnswered = (v: AnswerValue | undefined) =>
  v !== undefined && !(typeof v === "string" && v.trim() === "");

// Ticks once a second and calls onExpire once when it reaches 0:00.
function Countdown({ deadline, onExpire }: { deadline: number; onExpire: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const expired = useRef(false);
  const remaining = Math.max(0, Math.ceil((deadline - now) / 1000));

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (remaining === 0 && !expired.current) {
      expired.current = true;
      onExpire();
    }
  }, [remaining, onExpire]);

  return (
    <div
      id="wd-quiz-timer"
      role="timer"
      aria-live="off"
      className={
        "sticky top-2 z-10 flex items-center gap-2 rounded border px-3 py-1.5 text-sm font-medium " +
        (remaining <= 60 ? "border-red-300 bg-red-50 text-red-700" : "border-neutral-300 bg-white")
      }
    >
      <FaRegClock /> Time remaining: <span className="tabular-nums">{formatCountdown(remaining)}</span>
    </div>
  );
}

function QuestionToAnswer({
  question: q,
  number,
  value,
  onChange,
}: {
  question: Question;
  number: number;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
}) {
  const name = `answer-${q._id}`;
  return (
    <div className="wd-quiz-question rounded border border-neutral-300 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-300 bg-neutral-100 px-3 py-2">
        <b>Question {number}</b>
        <span className="text-sm">{q.points} pts</span>
      </div>
      <div className="p-3">
        <SafeHtml html={q.question} className="mb-3" />

        {q.type === "MULTIPLE_CHOICE" &&
          q.choices.map((c) => (
            <label key={c._id} className="flex cursor-pointer items-center gap-2 border-t border-neutral-200 py-2 first-of-type:border-t-0">
              <input type="radio" name={name} checked={value === c._id} onChange={() => onChange(c._id)} className="h-4 w-4" />
              {c.text}
            </label>
          ))}

        {q.type === "TRUE_FALSE" &&
          [true, false].map((option) => (
            <label key={String(option)} className="flex cursor-pointer items-center gap-2 border-t border-neutral-200 py-2 first-of-type:border-t-0">
              <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} className="h-4 w-4" />
              {option ? "True" : "False"}
            </label>
          ))}

        {q.type === "FILL_IN_BLANK" && (
          <input
            aria-label={`Answer for question ${number}`}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
            className="w-full max-w-sm rounded border border-neutral-300 px-3 py-2"
            placeholder="Your answer"
          />
        )}
      </div>
    </div>
  );
}
