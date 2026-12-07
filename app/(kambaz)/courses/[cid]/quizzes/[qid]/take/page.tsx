"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { AnswerMap, LatestAttempt, Quiz } from "../../../../../store/quizzesStore";
import { useIsFaculty } from "../../../../../account/AccountContext";
import * as client from "../../client";
import QuizTaker from "../../QuizTaker";
import { availabilityOf, formatDate, withShuffledChoices } from "../../utils";

// A student taking a quiz:
//   1. load the quiz and how many attempts are used
//   2. ask for the access code if the quiz has one
//   3. "start" on the server (checks the code, starts the clock)
//   4. answer, then submit (also automatically when time runs out)
// The checks here only decide what to show; the server repeats them all.
export default function TakeQuiz() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const isFaculty = useIsFaculty();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [latest, setLatest] = useState<LatestAttempt | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [started, setStarted] = useState(false);
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [accessCode, setAccessCode] = useState("");
  const [startError, setStartError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Starting = asking the server to begin this attempt. The server answers
  // with the time left, which becomes a deadline on this browser's clock.
  const begin = async (code?: string) => {
    const start = await client.startAttempt(qid, code);
    setAttemptNumber(start.attemptNumber);
    setDeadline(start.remainingSeconds === null ? null : Date.now() + start.remainingSeconds * 1000);
    setStarted(true);
  };

  useEffect(() => {
    if (isFaculty) return;
    let ignore = false;
    Promise.all([client.findQuizById(qid), client.findLatestAttempt(qid)])
      .then(async ([q, l]) => {
        if (ignore) return;
        setQuiz(q.shuffleAnswers ? withShuffledChoices(q) : q);
        setLatest(l);
        const canAttempt =
          availabilityOf(q).status === "AVAILABLE" && l.attemptsUsed < l.attemptsAllowed;
        // No access code: start straight away (they already clicked Start).
        if (canAttempt && !q.hasAccessCode) {
          const start = await client.startAttempt(qid);
          if (ignore) return;
          setAttemptNumber(start.attemptNumber);
          setDeadline(start.remainingSeconds === null ? null : Date.now() + start.remainingSeconds * 1000);
          setStarted(true);
        }
      })
      .catch(() => !ignore && setLoadError(true));
    return () => {
      ignore = true;
    };
  }, [qid, isFaculty]);

  const base = `/courses/${cid}/quizzes/${qid}`;
  const back = (
    <Link href={base} className="text-red-600">
      Back to the quiz
    </Link>
  );

  if (isFaculty) {
    return (
      <div id="wd-quiz-take">
        <p>Faculty don&apos;t take quizzes. Use <Link href={`${base}/preview`} className="text-red-600">Preview</Link> instead.</p>
      </div>
    );
  }
  if (loadError) {
    return (
      <div id="wd-quiz-take">
        <p>Quiz not found.</p>
        <Link href={`/courses/${cid}/quizzes`} className="text-red-600">Back to Quizzes</Link>
      </div>
    );
  }
  if (!quiz || !latest) return null;

  const availability = availabilityOf(quiz);
  if (availability.status !== "AVAILABLE") {
    return (
      <div id="wd-quiz-take">
        <p className="mb-2">
          {availability.status === "CLOSED"
            ? "This quiz is closed."
            : `This quiz is not available until ${formatDate(quiz.availableDate)}.`}
        </p>
        {back}
      </div>
    );
  }
  if (latest.attemptsUsed >= latest.attemptsAllowed) {
    return (
      <div id="wd-quiz-take">
        <p className="mb-2">
          You have used all {latest.attemptsAllowed} of your attempts for this quiz.{" "}
          <Link href={`${base}/results`} className="text-red-600">View your last attempt</Link>.
        </p>
        {back}
      </div>
    );
  }

  if (!started) {
    if (!quiz.hasAccessCode) return null; // starting automatically
    return (
      <form
        id="wd-quiz-access-code-form"
        className="max-w-sm"
        onSubmit={async (e) => {
          e.preventDefault();
          setStartError(null);
          try {
            await begin(accessCode);
          } catch (error) {
            setStartError(client.errorMessage(error, "Couldn't start the quiz."));
          }
        }}
      >
        <h2 className="mb-2 text-2xl font-semibold">{quiz.title}</h2>
        <p className="mb-3 text-neutral-700">This quiz requires an access code. Ask your instructor for it.</p>
        <label htmlFor="wd-quiz-access-code-input" className="mb-1 block text-sm font-medium">Access code</label>
        <input
          id="wd-quiz-access-code-input"
          value={accessCode}
          onChange={(e) => {
            setAccessCode(e.target.value);
            setStartError(null);
          }}
          autoFocus
          className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        />
        {startError && <p role="alert" className="mb-2 text-sm text-red-600">{startError}</p>}
        <div className="flex items-center gap-3">
          <button type="submit" className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white">
            Begin Quiz
          </button>
          {back}
        </div>
      </form>
    );
  }

  const submit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await client.submitAttempt(qid, answers);
      // replace(): pressing Back from the results shouldn't return to a
      // quiz that has already been submitted.
      router.replace(`${base}/results`);
    } catch (error) {
      setSubmitError(client.errorMessage(error, "Submitting failed. Please try again."));
      setSubmitting(false);
    }
  };

  return (
    <QuizTaker
      quiz={quiz}
      answers={answers}
      onAnswer={(questionId, value) => setAnswers({ ...answers, [questionId]: value })}
      onSubmit={submit}
      submitting={submitting}
      deadline={deadline}
      banner={
        <div className="mb-4 flex flex-wrap justify-between gap-2 rounded border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm">
          <span>
            Attempt <b>{attemptNumber}</b> of {latest.attemptsAllowed}
          </span>
          <span className="text-neutral-600">Once you submit, your answers can&apos;t be changed.</span>
        </div>
      }
      footer={
        submitError && (
          <p id="wd-quiz-submit-error" className="mt-3 rounded border border-red-300 bg-red-50 p-2 text-sm text-red-700">
            {submitError}{" "}
            <Link href={base} className="text-red-700 underline">Back to the quiz</Link>
          </p>
        )
      }
    />
  );
}
