"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { LatestAttempt } from "../../../../../store/quizzesStore";
import { useIsFaculty } from "../../../../../account/AccountContext";
import * as client from "../../client";
import QuizResults from "../../QuizResults";
import { availabilityOf, formatDate, formatDuration } from "../../utils";

// A student's LAST attempt only: when it was taken, the score, and the
// answers they gave (read-only - submitted answers can't be changed).
export default function QuizAttemptResults() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const isFaculty = useIsFaculty();
  const [latest, setLatest] = useState<LatestAttempt | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (isFaculty) return;
    let ignore = false;
    client
      .findLatestAttempt(qid)
      .then((l) => !ignore && setLatest(l))
      .catch(() => !ignore && setError(true));
    return () => {
      ignore = true;
    };
  }, [qid, isFaculty]);

  const base = `/courses/${cid}/quizzes/${qid}`;
  const backButton = (
    <Link href={base} className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm text-neutral-900 no-underline hover:bg-neutral-200">
      Back to Quiz Details
    </Link>
  );

  if (isFaculty) {
    return (
      <div id="wd-quiz-results">
        <p>Faculty see results by <Link href={`${base}/preview`} className="text-red-600">previewing</Link> the quiz.</p>
      </div>
    );
  }
  if (error) {
    return (
      <div id="wd-quiz-results">
        <p>Quiz not found.</p>
        <Link href={`/courses/${cid}/quizzes`} className="text-red-600">Back to Quizzes</Link>
      </div>
    );
  }
  if (!latest) return null;

  const { attempt, quiz, attemptsUsed, attemptsAllowed } = latest;
  if (!attempt || !quiz) {
    return (
      <div id="wd-quiz-results">
        <p className="mb-3">You haven&apos;t taken this quiz yet.</p>
        {backButton}
      </div>
    );
  }

  const canRetake = attemptsUsed < attemptsAllowed && availabilityOf(quiz).status === "AVAILABLE";

  return (
    <QuizResults
      quiz={quiz}
      result={{ score: attempt.score, totalPoints: attempt.totalPoints, results: attempt.answers }}
      showCorrectAnswers={quiz.showCorrectAnswers}
      heading={
        <div className="mb-4 rounded border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm">
          Your last attempt: <b>Attempt {attempt.attemptNumber}</b> of {attemptsAllowed}, submitted{" "}
          <b>{formatDate(attempt.submittedAt)}</b>
          {attempt.startedAt && <>, time taken {formatDuration(attempt.startedAt, attempt.submittedAt)}</>}
        </div>
      }
      actions={
        <>
          {canRetake && (
            <Link
              href={`${base}/take`}
              id="wd-quiz-retake"
              className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white no-underline hover:bg-red-700"
            >
              Retake the Quiz ({attemptsAllowed - attemptsUsed} left)
            </Link>
          )}
          {backButton}
        </>
      }
    />
  );
}
