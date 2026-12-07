"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import type { LatestAttempt, Quiz } from "../../../../store/quizzesStore";
import { useIsFaculty } from "../../../../account/AccountContext";
import * as client from "../client";
import SafeHtml from "../SafeHtml";
import {
  ASSIGNMENT_GROUP_LABELS,
  QUIZ_TYPE_LABELS,
  availabilityOf,
  formatDate,
  formatTimeLimit,
  pluralize,
  yesNo,
} from "../utils";

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const isFaculty = useIsFaculty();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let ignore = false;
    client
      .findQuizById(qid)
      .then((q) => !ignore && setQuiz(q))
      .catch(() => !ignore && setError(true));
    return () => {
      ignore = true;
    };
  }, [qid]);

  if (error) {
    return (
      <div id="wd-quiz-details">
        <p>Quiz not found.</p>
        <Link href={`/courses/${cid}/quizzes`}>Back to Quizzes</Link>
      </div>
    );
  }
  if (!quiz) return null;

  return isFaculty ? (
    <FacultyDetails quiz={quiz} cid={cid} />
  ) : (
    <StudentDetails quiz={quiz} cid={cid} />
  );
}

const buttonClass =
  "inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm text-neutral-900 no-underline hover:bg-neutral-200";

function FacultyDetails({ quiz, cid }: { quiz: Quiz; cid: string }) {
  const base = `/courses/${cid}/quizzes/${quiz._id}`;

  // [label, value] rows, in the order the spec lists them.
  const settings: [string, string][] = [
    ["Quiz Type", QUIZ_TYPE_LABELS[quiz.quizType]],
    ["Points", String(quiz.points)],
    ["Assignment Group", ASSIGNMENT_GROUP_LABELS[quiz.assignmentGroup]],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", formatTimeLimit(quiz.timeLimit)],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ["How Many Attempts", String(quiz.multipleAttempts ? quiz.howManyAttempts : 1)],
    ["Show Correct Answers", yesNo(quiz.showCorrectAnswers)],
    ["Access Code", quiz.accessCode || "None"],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
  ];

  return (
    <div id="wd-quiz-details" className="max-w-4xl">
      <div className="mb-4 flex flex-wrap justify-center gap-2 border-b border-neutral-300 pb-4">
        <Link href={`${base}/preview`} id="wd-quiz-preview-btn" className={buttonClass}>
          Preview
        </Link>
        <Link href={`${base}/edit`} id="wd-quiz-edit-btn" className={buttonClass}>
          <FaPencilAlt className="text-xs" /> Edit
        </Link>
      </div>

      <h2 className="mb-1 flex flex-wrap items-center gap-3 text-2xl font-semibold">
        {quiz.title}
        <span
          className={
            "rounded px-2 py-0.5 text-xs font-medium " +
            (quiz.published ? "bg-green-100 text-green-800" : "bg-neutral-200 text-neutral-700")
          }
        >
          {quiz.published ? "Published" : "Not published"}
        </span>
      </h2>
      <p className="mb-4 text-sm text-neutral-600">{pluralize(quiz.questionCount, "Question")}</p>
      <SafeHtml id="wd-quiz-description" html={quiz.description} className="mb-6 border-b border-neutral-200 pb-4" />

      <dl id="wd-quiz-settings" className="mb-6 grid grid-cols-[minmax(0,16rem)_1fr] gap-x-6 gap-y-2">
        {settings.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-right font-semibold">{label}</dt>
            <dd className="m-0">{value}</dd>
          </div>
        ))}
      </dl>

      <table id="wd-quiz-dates" className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b-2 border-neutral-300 text-left">
            <th className="p-2">Due</th>
            <th className="p-2">For</th>
            <th className="p-2">Available from</th>
            <th className="p-2">Until</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-neutral-200">
            <td className="p-2">{formatDate(quiz.dueDate) || "-"}</td>
            <td className="p-2">Everyone</td>
            <td className="p-2">{formatDate(quiz.availableDate) || "-"}</td>
            <td className="p-2">{formatDate(quiz.untilDate) || "-"}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// The spec says students only get a button to start the quiz. A few facts
// (due date, points, attempts) and their last attempt are shown too.
function StudentDetails({ quiz, cid }: { quiz: Quiz; cid: string }) {
  const [latest, setLatest] = useState<LatestAttempt | null>(null);

  useEffect(() => {
    let ignore = false;
    client.findLatestAttempt(quiz._id).then((l) => !ignore && setLatest(l));
    return () => {
      ignore = true;
    };
  }, [quiz._id]);

  const base = `/courses/${cid}/quizzes/${quiz._id}`;
  const availability = availabilityOf(quiz);
  const allowed = latest?.attemptsAllowed ?? (quiz.multipleAttempts ? quiz.howManyAttempts : 1);
  const used = latest?.attemptsUsed ?? 0;
  const attempt = latest?.attempt ?? null;

  let action;
  if (!latest) {
    action = null; // still loading
  } else if (used >= allowed) {
    action = (
      <p id="wd-quiz-no-attempts" className="text-neutral-700">
        You have used all of your attempts for this quiz.
      </p>
    );
  } else if (availability.status !== "AVAILABLE") {
    action = (
      <p id="wd-quiz-unavailable" className="text-neutral-700">
        {availability.status === "CLOSED"
          ? "This quiz is closed."
          : `This quiz is not available until ${formatDate(quiz.availableDate)}.`}
      </p>
    );
  } else {
    action = (
      <Link
        href={`${base}/take`}
        id="wd-quiz-start-btn"
        className="inline-block rounded bg-red-600 px-5 py-2 font-medium text-white no-underline hover:bg-red-700"
      >
        {attempt ? `Retake the Quiz (${allowed - used} left)` : "Start the Quiz"}
      </Link>
    );
  }

  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
      <div className="mb-4 flex flex-wrap gap-x-6 gap-y-1 border-y border-neutral-300 py-3 text-sm">
        <span><b>Due</b> {formatDate(quiz.dueDate) || "No due date"}</span>
        <span><b>Points</b> {quiz.points}</span>
        <span><b>Questions</b> {quiz.questionCount}</span>
        <span><b>Time Limit</b> {formatTimeLimit(quiz.timeLimit)}</span>
        <span><b>Allowed Attempts</b> {allowed}</span>
      </div>
      <SafeHtml id="wd-quiz-description" html={quiz.description} className="mb-6" />

      {attempt && (
        <div id="wd-quiz-last-attempt" className="mb-6 rounded border border-neutral-300 bg-neutral-50 p-3">
          <div className="mb-1 font-semibold">Your last attempt</div>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <span><b>Taken</b> {formatDate(attempt.submittedAt)}</span>
            <span><b>Score</b> {attempt.score} out of {attempt.totalPoints}</span>
            <span><b>Attempt</b> {attempt.attemptNumber} of {allowed}</span>
          </div>
          <Link href={`${base}/results`} id="wd-quiz-view-results" className="mt-2 inline-block text-sm text-red-600">
            View your answers
          </Link>
        </div>
      )}

      <div className="text-center">{action}</div>
    </div>
  );
}
