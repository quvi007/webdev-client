"use client";

import { useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import type { Question, QuestionType } from "../../../../../store/quizzesStore";
import RichTextEditor from "../../RichTextEditor";
import NumberInput from "../../NumberInput";
import {
  QUESTION_TYPE_LABELS,
  cleanQuestion,
  newChoice,
  validateQuestion,
  withType,
} from "../../utils";

const HINTS: Record<QuestionType, string> = {
  MULTIPLE_CHOICE:
    "Enter your question and multiple answers, then select the one correct answer.",
  TRUE_FALSE: "Enter your question text, then select if True or False is the correct answer.",
  FILL_IN_BLANK:
    "Enter your question text, then define all possible correct answers for the blank. Students will see the question followed by a small text box to type their answer.",
};

const inputClass = "rounded border border-neutral-300 bg-white px-2 py-1";

// Edits a *local copy* of one question. Cancel just throws the copy away;
// "Update Question" hands the finished copy back to the Questions tab.
export default function QuestionEditor({
  question,
  number,
  isNew,
  onUpdate,
  onCancel,
}: {
  question: Question;
  number: number;
  isNew: boolean;
  onUpdate: (question: Question) => void;
  onCancel: () => void;
}) {
  const [q, setQ] = useState<Question>(question);
  const [errors, setErrors] = useState<string[]>([]);
  const set = <K extends keyof Question>(key: K, value: Question[K]) => setQ({ ...q, [key]: value });

  // --- multiple choice ---
  const setChoiceText = (id: string, text: string) =>
    set("choices", q.choices.map((c) => (c._id === id ? { ...c, text } : c)));
  // A radio group: marking one choice correct un-marks all the others.
  const markCorrect = (id: string) =>
    set("choices", q.choices.map((c) => ({ ...c, correct: c._id === id })));
  const removeChoice = (id: string) => set("choices", q.choices.filter((c) => c._id !== id));

  // --- fill in the blank ---
  const answers = q.possibleAnswers ?? [];
  const setAnswer = (i: number, text: string) =>
    set("possibleAnswers", answers.map((a, j) => (j === i ? text : a)));
  const removeAnswer = (i: number) => set("possibleAnswers", answers.filter((_, j) => j !== i));

  const update = () => {
    const problems = validateQuestion(q);
    setErrors(problems);
    if (problems.length === 0) onUpdate(cleanQuestion(q));
  };

  return (
    <div className="wd-question-editor rounded border-2 border-neutral-400 bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-300 bg-neutral-100 p-3">
        <span className="font-semibold">Q{number}</span>
        <input
          aria-label="Question title"
          value={q.title}
          onChange={(e) => set("title", e.target.value)}
          className={inputClass + " min-w-0 flex-1 sm:max-w-xs"}
          placeholder="Question title"
        />
        <select
          aria-label="Question type"
          value={q.type}
          onChange={(e) => setQ(withType(q, e.target.value as QuestionType))}
          className={inputClass}
        >
          {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((t) => (
            <option key={t} value={t}>{QUESTION_TYPE_LABELS[t]}</option>
          ))}
        </select>
        <label className="ml-auto flex items-center gap-1 text-sm">
          pts:
          <NumberInput value={q.points} min={0} onChange={(n) => set("points", n)} className="w-20" />
        </label>
      </div>

      <div className="p-3">
        <p className="mb-3 text-sm text-neutral-600">{HINTS[q.type]}</p>
        <div className="mb-1 text-sm font-semibold">Question:</div>
        <div className="mb-4">
          <RichTextEditor value={q.question} onChange={(html) => set("question", html)} minHeight={110} />
        </div>

        <div className="mb-2 text-sm font-semibold">Answers:</div>

        {q.type === "MULTIPLE_CHOICE" && (
          <div className="mb-2">
            {q.choices.map((c, i) => (
              <div key={c._id} className="mb-2 flex items-start gap-2">
                <label className={"flex w-40 shrink-0 items-center gap-2 pt-1 text-sm " + (c.correct ? "font-semibold text-green-700" : "text-neutral-700")}>
                  <input
                    type="radio"
                    name={`correct-${q._id}`}
                    checked={!!c.correct}
                    onChange={() => markCorrect(c._id)}
                    className="h-4 w-4"
                  />
                  {c.correct ? "Correct Answer" : "Possible Answer"}
                </label>
                <textarea
                  aria-label={`Choice ${i + 1}`}
                  value={c.text}
                  rows={1}
                  onChange={(e) => setChoiceText(c._id, e.target.value)}
                  className={inputClass + " min-w-0 flex-1 " + (c.correct ? "border-green-600" : "")}
                />
                <button type="button" onClick={() => removeChoice(c._id)} aria-label={`Remove choice ${i + 1}`}
                  className="rounded p-1.5 text-neutral-500 hover:bg-red-50 hover:text-red-600">
                  <FaTrash />
                </button>
              </div>
            ))}
            <button type="button" onClick={() => set("choices", [...q.choices, newChoice()])}
              className="inline-flex items-center gap-1 text-sm text-red-600 hover:underline">
              <FaPlus /> Add Another Answer
            </button>
          </div>
        )}

        {q.type === "TRUE_FALSE" && (
          <div className="mb-2">
            {[true, false].map((value) => (
              <label key={String(value)} className={"mb-2 flex items-center gap-2 " + (q.correctAnswer === value ? "font-semibold text-green-700" : "")}>
                <input
                  type="radio"
                  name={`tf-${q._id}`}
                  checked={q.correctAnswer === value}
                  onChange={() => set("correctAnswer", value)}
                  className="h-4 w-4"
                />
                {value ? "True" : "False"}
              </label>
            ))}
          </div>
        )}

        {q.type === "FILL_IN_BLANK" && (
          <div className="mb-2">
            {answers.map((answer, i) => (
              <div key={i} className="mb-2 flex items-center gap-2">
                <span className="w-40 shrink-0 text-sm text-neutral-700">Possible Answer</span>
                <input
                  aria-label={`Possible answer ${i + 1}`}
                  value={answer}
                  onChange={(e) => setAnswer(i, e.target.value)}
                  className={inputClass + " min-w-0 flex-1"}
                />
                <button type="button" onClick={() => removeAnswer(i)} aria-label={`Remove answer ${i + 1}`}
                  className="rounded p-1.5 text-neutral-500 hover:bg-red-50 hover:text-red-600">
                  <FaTrash />
                </button>
              </div>
            ))}
            <button type="button" onClick={() => set("possibleAnswers", [...answers, ""])}
              className="mb-3 inline-flex items-center gap-1 text-sm text-red-600 hover:underline">
              <FaPlus /> Add Another Answer
            </button>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!q.caseSensitive}
                onChange={(e) => set("caseSensitive", e.target.checked)} className="h-4 w-4" />
              Case sensitive (unchecked: &quot;Paris&quot; and &quot;paris&quot; both count)
            </label>
          </div>
        )}

        {errors.length > 0 && (
          <ul className="mt-3 list-disc rounded border border-red-300 bg-red-50 py-2 pr-3 pl-8 text-sm text-red-700">
            {errors.map((e) => <li key={e}>{e}</li>)}
          </ul>
        )}

        <div className="mt-4 flex justify-end gap-2 border-t border-neutral-200 pt-3">
          <button type="button" onClick={onCancel} className="wd-question-cancel rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm">
            Cancel
          </button>
          <button type="button" onClick={update} className="wd-question-update rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white">
            {isNew ? "Save Question" : "Update Question"}
          </button>
        </div>
      </div>
    </div>
  );
}
