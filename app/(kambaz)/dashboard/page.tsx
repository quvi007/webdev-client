"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CourseCard from "./CourseCard";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import { useAccountContext, useIsFaculty } from "../account/AccountContext";
import * as client from "../courses/client";

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const { currentUser } = useAccountContext();
  const isFaculty = useIsFaculty();

  // "My courses" = courses I'm enrolled in. Creating a course enrolls its
  // creator, so for faculty this is exactly the courses they created.
  const reload = async () => {
    setCourses(currentUser ? await client.findMyCourses() : []);
  };

  useEffect(() => {
    let ignore = false;
    (currentUser ? client.findMyCourses() : Promise.resolve([])).then((mine) => {
      if (!ignore) setCourses(mine);
    });
    return () => {
      ignore = true;
    };
  }, [currentUser, setCourses]);

  const onAddCourse = async () => {
    await client.createCourse(course);
    await reload();
  };

  const onUpdateCourse = async () => {
    await client.updateCourse(course);
    await reload();
  };

  const onDeleteCourse = async (courseId: string) => {
    await client.deleteCourse(courseId);
    await reload();
  };

  if (!currentUser) {
    return (
      <div id="wd-dashboard">
        <h1 id="wd-dashboard-title">Dashboard</h1>
        <hr />
        <p className="mt-3">
          <Link href="/account/signin" className="text-red-600">
            Sign in
          </Link>{" "}
          to see your courses.
        </p>
      </div>
    );
  }

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title">Dashboard</h1>
      <hr />
      {isFaculty && (
        <>
          <h5 className="flex flex-wrap items-center gap-2">
            New Course
            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
              id="wd-add-new-course-click"
              onClick={onAddCourse}
            >
              Add
            </button>
            <button
              type="button"
              className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
              id="wd-update-course-click"
              onClick={onUpdateCourse}
            >
              Update
            </button>
          </h5>
          <input
            className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.name}
            onChange={(e) => setCourse({ ...course, name: e.target.value })}
            id="wd-course-name"
          />
          <textarea
            className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            rows={3}
            value={course.description}
            onChange={(e) =>
              setCourse({ ...course, description: e.target.value })
            }
            id="wd-course-description"
          />
          <hr />
        </>
      )}
      <h2
        id="wd-dashboard-published"
        className="flex flex-wrap items-center justify-between gap-2"
      >
        <span>My Courses ({courses.length})</span>
        {!isFaculty && (
          <Link
            href="/courses"
            id="wd-browse-courses-link"
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white no-underline"
          >
            Browse courses
          </Link>
        )}
      </h2>
      <hr />
      {courses.length === 0 && (
        <p id="wd-dashboard-empty" className="mt-3 text-neutral-600">
          {isFaculty
            ? "You haven't created any courses yet. Use New Course above to add one."
            : "You aren't enrolled in any courses yet. Click Browse courses to find one."}
        </p>
      )}
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {courses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            canEdit={isFaculty}
            onEdit={() => setCourse(c)}
            onDelete={() => onDeleteCourse(c._id)}
          />
        ))}
      </div>
    </div>
  );
}
