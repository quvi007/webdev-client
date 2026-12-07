"use client";

import { useState, type ReactNode } from "react";
import type { AssignmentGroup, Quiz, QuizType } from "../../../../../store/quizzesStore";
import RichTextEditor from "../../RichTextEditor";
import NumberInput from "../../NumberInput";
import {
  ASSIGNMENT_GROUP_LABELS,
  QUIZ_TYPE_LABELS,
  fromDateTimeLocal,
  toDateTimeLocal,
} from "../../utils";

const inputClass = "w-full rounded border border-neutral-300 bg-white px-3 py-2";

// Returns a list of problems; an empty list means the draft can be saved.
function validate(quiz: Quiz): string[] {
  const errors: string[] = [];
  if (!quiz.title.trim()) errors.push("The quiz needs a title.");
  const t = (iso: string | null) => (iso ? new Date(iso).getTime() : null);
  const [available, due, until] = [t(quiz.availableDate), t(quiz.dueDate), t(quiz.untilDate)];
  if (available !== null && until !== null && available >= until)
    errors.push("“Available from” must be before “Until”.");
  if (available !== null && due !== null && due < available)
    errors.push("The due date can't be before “Available from”.");
  if (due !== null && until !== null && due > until)
    errors.push("The due date can't be after “Until”.");
  return errors;
}

// One labeled row of the form: label on the left, control on the right.
function Row({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="mb-4 grid grid-cols-1 gap-1 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <label htmlFor={htmlFor} className="pt-2 text-sm font-medium sm:text-right">
        {label}
      </label>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function Checkbox({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label htmlFor={id} className="mb-2 flex items-center gap-2">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4"
      />
      {label}
    </label>
  );
}

export default function DetailsEditor({
  draft,
  points,
  setDraft,
  blockedReason,
  onSave,
  onSaveAndPublish,
  onCancel,
}: {
  draft: Quiz;
  points: number;
  setDraft: (quiz: Quiz) => void;
  blockedReason: string | null;
  onSave: () => Promise<void>;
  onSaveAndPublish: () => Promise<void>;
  onCancel: () => void;
}) {
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  // set("title", "Quiz 1") -> copy of the draft with that one field changed.
  // The generic <K> makes TypeScript check the value matches the field.
  const set = <K extends keyof Quiz>(key: K, value: Quiz[K]) =>
    setDraft({ ...draft, [key]: value });

  const run = async (action: () => Promise<void>) => {
    const problems = validate(draft);
    if (blockedReason) problems.push(blockedReason);
    setErrors(problems);
    if (problems.length > 0) return;
    setSaving(true);
    try {
      await action();
    } catch {
      setErrors(["Saving failed. Please try again."]);
      setSaving(false);
    }
  };

  return (
    <form id="wd-quiz-details-editor" onSubmit={(e) => e.preventDefault()}>
      <div className="mb-4">
        <input
          id="wd-quiz-title"
          aria-label="Quiz title"
          value={draft.title}
          onChange={(e) => set("title", e.target.value)}
          className={inputClass + " text-lg"}
        />
      </div>
      <div className="mb-6">
        <div className="mb-1 text-sm font-medium">Quiz Instructions:</div>
        <RichTextEditor
          id="wd-quiz-description"
          value={draft.description}
          onChange={(html) => set("description", html)}
          placeholder="Describe the quiz for students"
        />
      </div>

      <Row label="Quiz Type" htmlFor="wd-quiz-type">
        <select
          id="wd-quiz-type"
          value={draft.quizType}
          onChange={(e) => set("quizType", e.target.value as QuizType)}
          className={inputClass + " max-w-xs"}
        >
          {(Object.keys(QUIZ_TYPE_LABELS) as QuizType[]).map((key) => (
            <option key={key} value={key}>{QUIZ_TYPE_LABELS[key]}</option>
          ))}
        </select>
      </Row>

      <Row label="Points">
        <div className="pt-2" title="The sum of the points of all questions">
          {points} <span className="text-sm text-neutral-500">(sum of question points)</span>
        </div>
      </Row>

      <Row label="Assignment Group" htmlFor="wd-quiz-group">
        <select
          id="wd-quiz-group"
          value={draft.assignmentGroup}
          onChange={(e) => set("assignmentGroup", e.target.value as AssignmentGroup)}
          className={inputClass + " max-w-xs"}
        >
          {(Object.keys(ASSIGNMENT_GROUP_LABELS) as AssignmentGroup[]).map((key) => (
            <option key={key} value={key}>{ASSIGNMENT_GROUP_LABELS[key]}</option>
          ))}
        </select>
      </Row>

      <Row label="Options">
        <div className="pt-2">
          <Checkbox id="wd-quiz-shuffle" label="Shuffle Answers" checked={draft.shuffleAnswers}
            onChange={(v) => set("shuffleAnswers", v)} />

          <div className="mb-2 flex flex-wrap items-center gap-3">
            <Checkbox id="wd-quiz-time-limit" label="Time Limit" checked={draft.timeLimit > 0}
              onChange={(v) => set("timeLimit", v ? 20 : 0)} />
            {draft.timeLimit > 0 && (
              <span className="mb-2 flex items-center gap-2">
                <NumberInput id="wd-quiz-time-limit-minutes" value={draft.timeLimit} min={1}
                  onChange={(n) => set("timeLimit", n)} className="w-20" />
                Minutes
              </span>
            )}
          </div>

          <div className="rounded border border-neutral-200 p-3 pb-1">
            <Checkbox id="wd-quiz-multiple-attempts" label="Allow Multiple Attempts" checked={draft.multipleAttempts}
              onChange={(v) =>
                setDraft({
                  ...draft,
                  multipleAttempts: v,
                  // "Multiple" means at least 2 when it's switched on.
                  howManyAttempts: v && draft.howManyAttempts < 2 ? 2 : draft.howManyAttempts,
                })
              } />
            {draft.multipleAttempts && (
              <label htmlFor="wd-quiz-how-many-attempts" className="mb-2 ml-6 flex items-center gap-2">
                How Many Attempts
                <NumberInput id="wd-quiz-how-many-attempts" value={draft.howManyAttempts} min={1}
                  onChange={(n) => set("howManyAttempts", n)} className="w-20" />
              </label>
            )}
          </div>

          <div className="mt-2">
            <Checkbox id="wd-quiz-show-correct" label="Show Correct Answers (after submitting)"
              checked={draft.showCorrectAnswers} onChange={(v) => set("showCorrectAnswers", v)} />
            <Checkbox id="wd-quiz-one-at-a-time" label="One Question at a Time"
              checked={draft.oneQuestionAtATime} onChange={(v) => set("oneQuestionAtATime", v)} />
            <Checkbox id="wd-quiz-webcam" label="Webcam Required (setting only, not enforced)"
              checked={draft.webcamRequired} onChange={(v) => set("webcamRequired", v)} />
            <Checkbox id="wd-quiz-lock" label="Lock Questions After Answering (with One Question at a Time)"
              checked={draft.lockQuestionsAfterAnswering} onChange={(v) => set("lockQuestionsAfterAnswering", v)} />
          </div>
        </div>
      </Row>

      <Row label="Access Code" htmlFor="wd-quiz-access-code">
        <input
          id="wd-quiz-access-code"
          value={draft.accessCode ?? ""}
          onChange={(e) => set("accessCode", e.target.value)}
          placeholder="Leave blank for no access code"
          className={inputClass + " max-w-xs"}
        />
      </Row>

      <Row label="Assign">
        <div className="rounded border border-neutral-300 p-4">
          <div className="mb-3">
            <div className="mb-1 text-sm font-semibold">Assign to</div>
            <div className="rounded border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm">Everyone</div>
          </div>
          <label htmlFor="wd-quiz-due" className="mb-1 block text-sm font-semibold">Due</label>
          <input id="wd-quiz-due" type="datetime-local" value={toDateTimeLocal(draft.dueDate)}
            onChange={(e) => set("dueDate", fromDateTimeLocal(e.target.value))} className={inputClass + " mb-3"} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="wd-quiz-available" className="mb-1 block text-sm font-semibold">Available from</label>
              <input id="wd-quiz-available" type="datetime-local" value={toDateTimeLocal(draft.availableDate)}
                onChange={(e) => set("availableDate", fromDateTimeLocal(e.target.value))} className={inputClass} />
            </div>
            <div>
              <label htmlFor="wd-quiz-until" className="mb-1 block text-sm font-semibold">Until</label>
              <input id="wd-quiz-until" type="datetime-local" value={toDateTimeLocal(draft.untilDate)}
                onChange={(e) => set("untilDate", fromDateTimeLocal(e.target.value))} className={inputClass} />
            </div>
          </div>
        </div>
      </Row>

      {errors.length > 0 && (
        <ul id="wd-quiz-errors" className="mb-4 list-disc rounded border border-red-300 bg-red-50 py-2 pr-3 pl-8 text-sm text-red-700">
          {errors.map((e) => <li key={e}>{e}</li>)}
        </ul>
      )}

      <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-300 pt-4">
        <button type="button" id="wd-quiz-cancel" onClick={onCancel} disabled={saving}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm">
          Cancel
        </button>
        <button type="button" id="wd-quiz-save-publish" onClick={() => run(onSaveAndPublish)} disabled={saving}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm">
          Save &amp; Publish
        </button>
        <button type="button" id="wd-quiz-save" onClick={() => run(onSave)} disabled={saving}
          className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
          Save
        </button>
      </div>
    </form>
  );
}
