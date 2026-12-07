"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import type { AnswerMap, GradeResult, Quiz } from "../../../../../store/quizzesStore";
import { useIsFaculty } from "../../../../../account/AccountContext";
import * as client from "../../client";
import QuizTaker from "../../QuizTaker";
import QuizResults from "../../QuizResults";
import { withShuffledChoices } from "../../utils";

// Faculty answer the quiz exactly as a student would, then see the score
// and which questions they got wrong. The server grades it but stores
// nothing, so previews never count as attempts.
export default function QuizPreview() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const isFaculty = useIsFaculty();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState(false);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [result, setResult] = useState<GradeResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);

  // The timer starts when the preview starts (no server clock needed: a
  // preview isn't stored, so there's nothing to enforce).
  const startTimer = (q: Quiz) =>
    setDeadline(q.timeLimit > 0 ? Date.now() + q.timeLimit * 60 * 1000 : null);

  useEffect(() => {
    if (!isFaculty) return;
    let ignore = false;
    client
      .findQuizById(qid)
      .then((q) => {
        if (ignore) return;
        // Same as students: shuffled choices if "Shuffle Answers" is on.
        setQuiz(q.shuffleAnswers ? withShuffledChoices(q) : q);
        setDeadline(q.timeLimit > 0 ? Date.now() + q.timeLimit * 60 * 1000 : null);
      })
      .catch(() => !ignore && setError(true));
    return () => {
      ignore = true;
    };
  }, [qid, isFaculty]);

  const base = `/courses/${cid}/quizzes/${qid}`;
  // Previewing is read-only; editing happens in the Questions editor.
  const editQuizButton = (
    <Link
      href={`${base}/edit?tab=questions`}
      id="wd-quiz-preview-edit"
      className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm text-neutral-900 no-underline hover:bg-neutral-200"
    >
      <FaPencilAlt className="text-xs" /> Edit Quiz
    </Link>
  );

  if (!isFaculty) {
    return (
      <div id="wd-quiz-preview">
        <p>Only faculty can preview quizzes.</p>
        <Link href={base}>Back to the quiz</Link>
      </div>
    );
  }
  if (error) {
    return (
      <div id="wd-quiz-preview">
        <p>Quiz not found.</p>
        <Link href={`/courses/${cid}/quizzes`}>Back to Quizzes</Link>
      </div>
    );
  }
  if (!quiz) return null;

  const submit = async () => {
    setSubmitting(true);
    try {
      setResult(await client.previewQuiz(qid, answers));
      window.scrollTo({ top: 0 });
    } finally {
      setSubmitting(false);
    }
  };

  const banner = (
    <div className="mb-4 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
      This is a preview of the quiz. Answers are graded but <b>not saved</b>.
      {quiz.accessCode && (
        <> Students will be asked for the access code <b>{quiz.accessCode}</b> first.</>
      )}
    </div>
  );

  if (result) {
    return (
      <QuizResults
        quiz={quiz}
        result={result}
        showCorrectAnswers // faculty always see the right answers
        heading={banner}
        actions={
          <>
            {editQuizButton}
            <button
              type="button"
              id="wd-quiz-preview-again"
              onClick={() => {
                setAnswers({});
                setResult(null);
                startTimer(quiz);
              }}
              className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm hover:bg-neutral-200"
            >
              Preview Again
            </button>
            <Link href={base} className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm text-neutral-900 no-underline hover:bg-neutral-200">
              Back to Quiz Details
            </Link>
          </>
        }
      />
    );
  }

  return (
    <QuizTaker
      quiz={quiz}
      answers={answers}
      onAnswer={(questionId, value) => setAnswers({ ...answers, [questionId]: value })}
      onSubmit={submit}
      submitting={submitting}
      deadline={deadline}
      banner={banner}
      footer={<div className="mt-6">{editQuizButton}</div>}
    />
  );
}
