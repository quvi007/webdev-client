"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { FaCheckCircle } from "react-icons/fa";
import { MdDoNotDisturbAlt } from "react-icons/md";
import type { Quiz } from "../../../../../store/quizzesStore";
import { useIsFaculty } from "../../../../../account/AccountContext";
import * as client from "../../client";
import DetailsEditor from "./DetailsEditor";
import QuestionsEditor from "./QuestionsEditor";

type Tab = "details" | "questions";

// The editor keeps its own copy of the quiz (the "draft"). Typing only
// changes the draft; nothing reaches the server until a Save button is
// clicked, which is what makes Cancel possible. Both tabs edit the same
// draft, so switching tabs never loses unsaved changes.
export default function QuizEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab: Tab = searchParams.get("tab") === "questions" ? "questions" : "details";
  const isFaculty = useIsFaculty();
  const [draft, setDraft] = useState<Quiz | null>(null);
  const [error, setError] = useState(false);
  // Which questions are open in an editor, and which were just added. Kept
  // here (not in the Questions tab) so both tabs can see them.
  const [openIds, setOpenIds] = useState<string[]>([]);
  const [newIds, setNewIds] = useState<string[]>([]);

  useEffect(() => {
    if (!isFaculty) return;
    let ignore = false;
    client
      .findQuizById(qid)
      .then((q) => !ignore && setDraft(q))
      .catch(() => !ignore && setError(true));
    return () => {
      ignore = true;
    };
  }, [qid, isFaculty]);

  const listUrl = `/courses/${cid}/quizzes`;
  const detailsUrl = `${listUrl}/${qid}`;

  if (!isFaculty) {
    return (
      <div id="wd-quiz-editor">
        <p>Only faculty can edit quizzes.</p>
        <Link href={detailsUrl}>Back to the quiz</Link>
      </div>
    );
  }
  if (error) {
    return (
      <div id="wd-quiz-editor">
        <p>Quiz not found.</p>
        <Link href={listUrl}>Back to Quizzes</Link>
      </div>
    );
  }
  if (!draft) return null;

  // Points always follows the questions in the draft, so it updates live
  // while questions are edited (Step 7) - before anything is saved.
  const points = draft.questions.reduce((sum, q) => sum + (q.points || 0), 0);

  // The URL holds the tab (?tab=questions) so a link can open a tab directly
  // (Preview's "Edit Quiz" button will). replace() swaps the URL without
  // adding a history entry and keeps this component (and the draft) alive.
  const goToTab = (next: Tab) =>
    router.replace(next === "questions" ? `${pathname}?tab=questions` : pathname, {
      scroll: false,
    });

  // An open question editor holds changes that aren't in the draft yet, so
  // saving the quiz now would silently drop them.
  const blockedReason = openIds.length
    ? "Finish the open question first: click Save/Update Question or Cancel."
    : null;

  const save = async (extra: Partial<Quiz> = {}) => {
    // The server ignores computed / protected fields (points, _id, ...).
    const saved = await client.updateQuiz(qid, { ...draft, ...extra });
    setDraft(saved);
    return saved;
  };

  return (
    <div id="wd-quiz-editor" className="max-w-4xl">
      <div className="mb-3 flex items-center justify-end gap-4 text-sm">
        <span id="wd-quiz-editor-points">
          <b>Points</b> {points}
        </span>
        {draft.published ? (
          <span className="inline-flex items-center gap-1 text-green-700">
            <FaCheckCircle /> Published
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-neutral-600">
            <MdDoNotDisturbAlt /> Not Published
          </span>
        )}
      </div>

      <div role="tablist" className="mb-4 flex border-b border-neutral-300">
        {(["details", "questions"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`wd-quiz-tab-${t}`}
            aria-selected={tab === t}
            onClick={() => goToTab(t)}
            className={
              "-mb-px border px-4 py-2 text-sm " +
              (tab === t
                ? "rounded-t border-neutral-300 border-b-white bg-white font-semibold text-neutral-900"
                : "border-transparent text-red-600 hover:text-red-800")
            }
          >
            {t === "details" ? "Details" : "Questions"}
          </button>
        ))}
      </div>

      {/* Both tabs stay mounted; the inactive one is only hidden, so its
          state (open question editors, error messages) survives a switch. */}
      <div hidden={tab !== "details"}>
        <DetailsEditor
          draft={draft}
          points={points}
          setDraft={setDraft}
          blockedReason={blockedReason}
          onCancel={() => router.push(listUrl)}
          onSave={async () => {
            await save();
            router.push(detailsUrl);
          }}
          onSaveAndPublish={async () => {
            await save({ published: true });
            router.push(listUrl);
          }}
        />
      </div>
      <div hidden={tab !== "questions"}>
        <QuestionsEditor
          draft={draft}
          setDraft={setDraft}
          openIds={openIds}
          setOpenIds={setOpenIds}
          newIds={newIds}
          setNewIds={setNewIds}
          blockedReason={blockedReason}
          onCancel={() => router.push(listUrl)}
          onSave={async () => {
            // Saves the questions (and any detail edits) without publishing.
            await save();
            router.push(detailsUrl);
          }}
        />
      </div>
    </div>
  );
}
