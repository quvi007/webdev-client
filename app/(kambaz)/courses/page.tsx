"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext, useIsFaculty } from "../account/AccountContext";
import type { Course } from "../store/coursesStore";
import * as client from "./client";

// Students browse every course here and enroll / unenroll themselves.
// Faculty don't enroll in courses, so they're sent back to the Dashboard.
export default function BrowseCourses() {
  const { currentUser } = useAccountContext();
  const isFaculty = useIsFaculty();
  const router = useRouter();
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);

  const fetchCourses = () =>
    Promise.all([client.fetchAllCourses(), client.findMyCourses()]);
  const showCourses = ([all, mine]: [Course[], Course[]]) => {
    setAllCourses(all);
    setEnrolledIds(mine.map((c) => c._id));
  };
  const reload = async () => showCourses(await fetchCourses());

  useEffect(() => {
    if (!currentUser) {
      router.replace("/account/signin");
      return;
    }
    if (isFaculty) {
      router.replace("/dashboard");
      return;
    }
    // If the user leaves before the request finishes, ignore the result.
    let ignore = false;
    fetchCourses().then((result) => {
      if (!ignore) showCourses(result);
    });
    return () => {
      ignore = true;
    };
  }, [currentUser, isFaculty, router]);

  if (!currentUser || isFaculty) return null;

  const enroll = async (courseId: string) => {
    await client.enrollIntoCourse("current", courseId);
    await reload();
  };
  const unenroll = async (courseId: string) => {
    await client.unenrollFromCourse("current", courseId);
    await reload();
  };

  return (
    <div id="wd-browse-courses">
      <h1 className="flex flex-wrap items-center justify-between gap-2">
        <span>Browse Courses ({allCourses.length})</span>
        <Link
          href="/dashboard"
          className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 no-underline"
        >
          Back to Dashboard
        </Link>
      </h1>
      <hr />
      <ul className="m-0 mt-3 list-none p-0">
        {allCourses.map((course) => {
          const enrolled = enrolledIds.includes(course._id);
          return (
            <li
              key={course._id}
              className="wd-browse-course mb-3 flex flex-wrap items-center gap-3 rounded border border-neutral-300 bg-white p-3"
            >
              <div className="min-w-0 flex-1">
                <div className="wd-browse-course-title font-semibold">
                  {course.number ? `${course.number} ` : ""}
                  {course.name}
                </div>
                <div className="truncate text-sm text-neutral-600">
                  {course.description}
                </div>
              </div>
              {enrolled && (
                <Link
                  href={`/courses/${course._id}/home`}
                  className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white no-underline"
                >
                  Go
                </Link>
              )}
              <button
                type="button"
                className={
                  "wd-enrollment-click rounded px-3 py-1.5 text-sm font-medium text-white " +
                  (enrolled ? "bg-red-600" : "bg-green-600")
                }
                onClick={() =>
                  enrolled ? unenroll(course._id) : enroll(course._id)
                }
              >
                {enrolled ? "Unenroll" : "Enroll"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
