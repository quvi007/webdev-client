"use client";

import { FaCheck, FaPencilAlt, FaTrash } from "react-icons/fa";
import type { Question } from "../../../../../store/quizzesStore";
import SafeHtml from "../../SafeHtml";
import { QUESTION_TYPE_LABELS } from "../../utils";

// How a question looks in the Questions tab when it isn't being edited.
// Faculty see the correct answer marked in green.
export default function QuestionPreview({
  question: q,
  number,
  onEdit,
  onDelete,
}: {
  question: Question;
  number: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const correctClass = "font-semibold text-green-700";
  return (
    <div className="wd-question-preview rounded border border-neutral-300 bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-neutral-300 bg-neutral-100 px-3 py-2">
        <div className="min-w-0 truncate">
          <b>Question {number}:</b> {q.title}
          <span className="ml-2 text-sm text-neutral-500">({QUESTION_TYPE_LABELS[q.type]})</span>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-sm">{q.points} pts</span>
          <button type="button" onClick={onEdit} className="wd-question-edit inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-2 py-1 text-sm hover:bg-neutral-50">
            <FaPencilAlt className="text-xs" /> Edit
          </button>
          <button type="button" onClick={onDelete} aria-label={`Delete question ${number}`} className="wd-question-delete rounded p-1.5 text-red-600 hover:bg-red-50">
            <FaTrash />
          </button>
        </div>
      </div>
      <div className="p-3">
        <SafeHtml html={q.question} className="mb-3" />
        {!q.question && <p className="mb-3 text-sm italic text-neutral-500">No question text yet.</p>}

        {q.type === "MULTIPLE_CHOICE" && (
          <ul className="m-0 list-none p-0">
            {q.choices.map((c) => (
              <li key={c._id} className={"flex items-center gap-2 py-0.5 " + (c.correct ? correctClass : "")}>
                <span className="w-4">{c.correct && <FaCheck />}</span>
                {c.text || <i className="text-neutral-400">(empty choice)</i>}
              </li>
            ))}
          </ul>
        )}

        {q.type === "TRUE_FALSE" && (
          <ul className="m-0 list-none p-0">
            {[true, false].map((value) => (
              <li key={String(value)} className={"flex items-center gap-2 py-0.5 " + (q.correctAnswer === value ? correctClass : "")}>
                <span className="w-4">{q.correctAnswer === value && <FaCheck />}</span>
                {value ? "True" : "False"}
              </li>
            ))}
          </ul>
        )}

        {q.type === "FILL_IN_BLANK" && (
          <div className="text-sm">
            <span className="text-neutral-600">Accepted answers: </span>
            <span className={correctClass}>{(q.possibleAnswers ?? []).join(", ") || "none yet"}</span>
            <span className="ml-2 text-neutral-500">
              ({q.caseSensitive ? "case sensitive" : "case insensitive"})
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
