"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPlus, FaSearch } from "react-icons/fa";
import { useQuizzesStore, type AttemptSummary, type Quiz } from "../../../store/quizzesStore";
import { useIsFaculty } from "../../../account/AccountContext";
import * as client from "./client";
import QuizItem from "./QuizItem";
import KebabMenu from "./KebabMenu";
import { SORT_LABELS, sortQuizzes, type QuizSort } from "./utils";

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const isFaculty = useIsFaculty();
  const quizzes = useQuizzesStore((state) => state.quizzes);
  const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
  const updateQuizInStore = useQuizzesStore((state) => state.updateQuiz);
  const deleteQuizFromStore = useQuizzesStore((state) => state.deleteQuiz);
  const [loaded, setLoaded] = useState(false);
  const [sort, setSort] = useState<QuizSort>("CREATED");
  const [search, setSearch] = useState("");
  const [quizToDelete, setQuizToDelete] = useState<Quiz | null>(null);
  // Students: { quizId: their latest attempt } for the "Score" column.
  const [lastAttempts, setLastAttempts] = useState<Record<string, AttemptSummary>>({});

  useEffect(() => {
    let ignore = false;
    Promise.all([
      client.findQuizzesForCourse(cid),
      isFaculty ? Promise.resolve({}) : client.findLatestAttemptsForCourse(cid),
    ]).then(([serverQuizzes, attempts]) => {
      if (ignore) return;
      setQuizzes(serverQuizzes);
      setLastAttempts(attempts);
      setLoaded(true);
    });
    return () => {
      ignore = true;
    };
  }, [cid, isFaculty, setQuizzes]);

  // The store may still hold another course's quizzes for a moment while
  // this course's list loads, so always filter by the current course.
  const courseQuizzes = loaded ? quizzes.filter((q) => q.course === cid) : [];
  const visible = sortQuizzes(
    courseQuizzes.filter((q) => q.title.toLowerCase().includes(search.trim().toLowerCase())),
    sort,
  );

  const onAddQuiz = async () => {
    const created = await client.createQuizForCourse(cid);
    // New quizzes open straight in the editor so they can be named and set up.
    router.push(`/courses/${cid}/quizzes/${created._id}/edit`);
  };

  const onTogglePublish = async (quiz: Quiz) => {
    const saved = await client.updateQuiz(quiz._id, { published: !quiz.published });
    updateQuizInStore(saved);
  };

  const onConfirmDelete = async () => {
    if (!quizToDelete) return;
    await client.deleteQuiz(quizToDelete._id);
    deleteQuizFromStore(quizToDelete._id);
    setQuizToDelete(null);
  };

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            id="wd-search-quiz"
            placeholder="Search for Quiz"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded border py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          {isFaculty && (
            <button
              id="wd-add-quiz"
              type="button"
              onClick={onAddQuiz}
              className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              <FaPlus /> Quiz
            </button>
          )}
          <KebabMenu
            id="wd-quiz-sort-menu"
            label="Sort quizzes"
            header="Sort by"
            items={(Object.keys(SORT_LABELS) as QuizSort[]).map((key) => ({
              label: SORT_LABELS[key],
              active: sort === key,
              onClick: () => setSort(key),
            }))}
          />
        </div>
      </div>

      <div className="border border-neutral-300">
        <h3
          id="wd-quizzes-title"
          className="m-0 flex items-center justify-between bg-neutral-200 p-3 text-lg font-semibold"
        >
          <span>Assignment Quizzes</span>
          {sort !== "CREATED" && (
            <span className="text-sm font-normal text-neutral-600">
              Sorted by {SORT_LABELS[sort].toLowerCase()}
            </span>
          )}
        </h3>
        {loaded && courseQuizzes.length === 0 && (
          <p id="wd-quizzes-empty" className="m-0 p-4 text-neutral-600">
            {isFaculty
              ? "No quizzes yet. Click + Quiz to add one."
              : "No quizzes are available yet."}
          </p>
        )}
        {loaded && courseQuizzes.length > 0 && visible.length === 0 && (
          <p className="m-0 p-4 text-neutral-600">No quizzes match “{search}”.</p>
        )}
        <ul id="wd-quiz-list" className="m-0 list-none p-0">
          {visible.map((quiz) => (
            <QuizItem
              key={quiz._id}
              quiz={quiz}
              isFaculty={isFaculty}
              lastAttempt={lastAttempts[quiz._id]}
              onTogglePublish={() => onTogglePublish(quiz)}
              onDelete={() => setQuizToDelete(quiz)}
            />
          ))}
        </ul>
      </div>

      {quizToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          id="wd-delete-quiz-dialog"
        >
          <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
            <div className="border-b border-neutral-200 px-4 py-3">
              <h3 className="m-0 text-lg font-semibold">Delete Quiz</h3>
            </div>
            <div className="px-4 py-3">
              Are you sure you want to delete <b>{quizToDelete.title}</b>?
            </div>
            <div className="flex justify-end gap-2 border-t border-neutral-200 px-4 py-3">
              <button
                type="button"
                id="wd-delete-quiz-no"
                onClick={() => setQuizToDelete(null)}
                className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                id="wd-delete-quiz-yes"
                onClick={onConfirmDelete}
                className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
