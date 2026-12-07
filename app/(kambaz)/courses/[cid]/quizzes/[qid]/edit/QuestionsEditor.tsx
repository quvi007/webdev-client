"use client";

import { useState } from "react";
import { FaPlus } from "react-icons/fa";
import type { Question, Quiz } from "../../../../../store/quizzesStore";
import { newQuestion } from "../../utils";
import QuestionEditor from "./QuestionEditor";
import QuestionPreview from "./QuestionPreview";

// The Questions tab. Questions live in the quiz draft; each one is shown
// either as a preview or, while open, as an editor. Nothing reaches the
// server until the tab's Save button (which saves without publishing).
export default function QuestionsEditor({
  draft,
  setDraft,
  openIds,
  setOpenIds,
  newIds,
  setNewIds,
  blockedReason,
  onSave,
  onCancel,
}: {
  draft: Quiz;
  setDraft: (quiz: Quiz) => void;
  openIds: string[]; // questions currently in edit mode
  setOpenIds: (ids: string[]) => void;
  newIds: string[]; // added but never saved with "Save Question"
  setNewIds: (ids: string[]) => void;
  blockedReason: string | null;
  onSave: () => Promise<void>;
  onCancel: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const questions = draft.questions;
  const setQuestions = (next: Question[]) => setDraft({ ...draft, questions: next });
  const close = (id: string) => {
    setOpenIds(openIds.filter((x) => x !== id));
    setNewIds(newIds.filter((x) => x !== id));
  };

  // New questions go at the bottom and open straight in edit mode.
  const addQuestion = () => {
    const q = newQuestion();
    setQuestions([...questions, q]);
    setOpenIds([...openIds, q._id]);
    setNewIds([...newIds, q._id]);
  };

  const updateQuestion = (q: Question) => {
    setQuestions(questions.map((x) => (x._id === q._id ? q : x)));
    close(q._id);
  };

  // Cancelling a brand-new question removes it; cancelling an edit of an
  // existing one just closes the editor (its copy is thrown away).
  const cancelQuestion = (id: string) => {
    if (newIds.includes(id)) setQuestions(questions.filter((x) => x._id !== id));
    close(id);
  };

  const deleteQuestion = (id: string) => {
    setQuestions(questions.filter((x) => x._id !== id));
    close(id);
  };

  const save = async () => {
    if (blockedReason) {
      setError(blockedReason);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSave();
    } catch {
      setError("Saving failed. Please try again.");
      setSaving(false);
    }
  };

  return (
    <div id="wd-quiz-questions-editor">
      {questions.length === 0 && (
        <p id="wd-quiz-no-questions" className="mb-4 rounded border border-dashed border-neutral-400 p-4 text-center text-neutral-600">
          This quiz has no questions yet. Click <b>New Question</b> to add one.
        </p>
      )}

      <ol className="m-0 list-none p-0">
        {questions.map((q, i) => (
          <li key={q._id} className="mb-4">
            {openIds.includes(q._id) ? (
              <QuestionEditor
                question={q}
                number={i + 1}
                isNew={newIds.includes(q._id)}
                onUpdate={updateQuestion}
                onCancel={() => cancelQuestion(q._id)}
              />
            ) : (
              <QuestionPreview
                question={q}
                number={i + 1}
                onEdit={() => setOpenIds([...openIds, q._id])}
                onDelete={() => deleteQuestion(q._id)}
              />
            )}
          </li>
        ))}
      </ol>

      <div className="mb-6 text-center">
        <button
          type="button"
          id="wd-quiz-new-question"
          onClick={addQuestion}
          className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm hover:bg-neutral-200"
        >
          <FaPlus /> New Question
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded border border-red-300 bg-red-50 p-2 text-sm text-red-700">{error}</p>
      )}

      <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-300 pt-4">
        <button type="button" id="wd-quiz-questions-cancel" onClick={onCancel} disabled={saving}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm">
          Cancel
        </button>
        <button type="button" id="wd-quiz-questions-save" onClick={save} disabled={saving}
          className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
          Save
        </button>
      </div>
    </div>
  );
}
