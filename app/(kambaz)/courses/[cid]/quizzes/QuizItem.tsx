"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaCheckCircle } from "react-icons/fa";
import { MdDoNotDisturbAlt } from "react-icons/md";
import { HiOutlineRocketLaunch } from "react-icons/hi2";
import type { AttemptSummary, Quiz } from "../../../store/quizzesStore";
import KebabMenu from "./KebabMenu";
import { availabilityOf, formatDate, pluralize } from "./utils";

export default function QuizItem({
  quiz,
  isFaculty,
  lastAttempt,
  onTogglePublish,
  onDelete,
}: {
  quiz: Quiz;
  isFaculty: boolean;
  lastAttempt?: AttemptSummary; // students only: their latest attempt
  onTogglePublish: () => void;
  onDelete: () => void;
}) {
  const router = useRouter();
  const detailsUrl = `/courses/${quiz.course}/quizzes/${quiz._id}`;
  const availability = availabilityOf(quiz);
  const due = formatDate(quiz.dueDate);

  return (
    <li
      className={
        "wd-quiz-list-item flex items-start gap-3 border-b border-neutral-300 bg-white p-3 last:border-b-0 border-l-[3px] " +
        (quiz.published ? "border-l-green-600" : "border-l-neutral-300")
      }
    >
      <HiOutlineRocketLaunch
        className={"mt-1 shrink-0 text-xl " + (quiz.published ? "text-green-700" : "text-neutral-400")}
      />
      <div className="min-w-0 flex-1">
        <Link
          href={detailsUrl}
          className="wd-quiz-title font-semibold text-neutral-900 no-underline hover:underline"
        >
          {quiz.title}
        </Link>
        <div className="wd-quiz-details mt-1 flex flex-wrap gap-x-2 text-sm text-neutral-600">
          <span
            className={
              "font-semibold " +
              (availability.status === "AVAILABLE" ? "text-green-700" : "text-neutral-800")
            }
          >
            {availability.label}
          </span>
          {due && (
            <>
              <span>|</span>
              <span>
                <b>Due</b> {due}
              </span>
            </>
          )}
          <span>|</span>
          <span>{quiz.points} pts</span>
          <span>|</span>
          <span>{pluralize(quiz.questionCount, "Question")}</span>
          {!isFaculty && (
            <>
              <span>|</span>
              <span className="wd-quiz-score">
                {lastAttempt ? (
                  <>
                    <b>Score</b> {lastAttempt.score}/{lastAttempt.totalPoints}
                  </>
                ) : (
                  "Not taken yet"
                )}
              </span>
            </>
          )}
        </div>
      </div>
      {isFaculty && (
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onTogglePublish}
            className="wd-quiz-publish rounded p-1.5 text-xl hover:bg-neutral-200"
            title={quiz.published ? "Published. Click to unpublish" : "Unpublished. Click to publish"}
            aria-label={quiz.published ? "Unpublish quiz" : "Publish quiz"}
          >
            {quiz.published ? (
              <FaCheckCircle className="text-green-600" />
            ) : (
              <MdDoNotDisturbAlt className="text-neutral-500" />
            )}
          </button>
          <KebabMenu
            label={`Options for ${quiz.title}`}
            items={[
              { label: "Edit", id: "wd-quiz-edit", onClick: () => router.push(detailsUrl) },
              { label: quiz.published ? "Unpublish" : "Publish", id: "wd-quiz-toggle-publish", onClick: onTogglePublish },
              { label: "Delete", id: "wd-quiz-delete", onClick: onDelete, danger: true },
            ]}
          />
        </div>
      )}
    </li>
  );
}
