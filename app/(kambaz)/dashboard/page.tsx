"use client";

import { useEffect, useState } from "react";
import CourseCard from "./CourseCard";
import {
    emptyCourse,
    useCoursesStore,
    type Course,
} from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import { useEnrollmentsStore } from "../store/enrollmentsStore";
import * as client from "../courses/client";
import * as enrollmentsClient from "../enrollments/client";

export default function Dashboard() {
    const courses = useCoursesStore((state) => state.courses);
    const setCourses = useCoursesStore((state) => state.setCourses);
    const addCourse = useCoursesStore((state) => state.addCourse);
    const deleteCourse = useCoursesStore((state) => state.deleteCourse);
    const updateCourse = useCoursesStore((state) => state.updateCourse);
    const [course, setCourse] = useState<Course>(emptyCourse);
    const { currentUser } = useAccountContext();
    const enrollments = useEnrollmentsStore((state) => state.enrollments);
    const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
    const addEnrollment = useEnrollmentsStore((state) => state.addEnrollment);
    const unenroll = useEnrollmentsStore((state) => state.unenroll);
    const [showAllCourses, setShowAllCourses] = useState(false);

    const isEnrolled = (courseId: string) =>
        !!currentUser &&
        enrollments.some(
            (enrollment) =>
                enrollment.user === currentUser._id && enrollment.course === courseId,
        );

    useEffect(() => {
        const load = async () => {
            if (!currentUser) {
                setCourses(await client.fetchAllCourses());
                return;
            }
            setCourses(await client.findMyCourses());
            setEnrollments(await enrollmentsClient.findEnrollmentsForUser());
        };
        load();
    }, [currentUser]);

    const loadCourses = async () => {
        setCourses(
            showAllCourses || !currentUser
                ? await client.fetchAllCourses()
                : await client.findMyCourses(),
        );
    };

    const onAddCourse = async () => {
        const newCourse = await client.createCourse(course);
        addCourse(newCourse);
        await loadCourses();
    };

    const onUpdateCourse = async () => {
        const saved = await client.updateCourse(course);
        updateCourse(saved);
        await loadCourses();
    };

    const onDeleteCourse = async (courseId: string) => {
        await client.deleteCourse(courseId);
        deleteCourse(courseId);
        await loadCourses();
    };

    const onEnroll = async (courseId: string) => {
        if (!currentUser) return;
        const enrollment = await enrollmentsClient.enrollUserInCourse(
            currentUser._id,
            courseId,
        );
        addEnrollment(enrollment);
        await loadCourses();
    };

    const onUnenroll = async (courseId: string) => {
        if (!currentUser) return;
        await enrollmentsClient.unenrollUserFromCourse(currentUser._id, courseId);
        unenroll(currentUser._id, courseId);
        await loadCourses();
    };

    const toggleAllCourses = async () => {
        const showAll = !showAllCourses;
        setShowAllCourses(showAll);
        setCourses(showAll ? await client.fetchAllCourses() : await client.findMyCourses());
    };

    return (
        <div id="wd-dashboard">
            <div className="flex items-center justify-between gap-2">
                <h1 id="wd-dashboard-title">Dashboard</h1>
                {currentUser && (
                    <button
                        type="button"
                        id="wd-enrollments-toggle"
                        className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                        onClick={toggleAllCourses}
                    >
                        Enrollments
                    </button>
                )}
            </div>
            <hr />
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
            <input
                className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
                value={course.number}
                onChange={(e) => setCourse({ ...course, number: e.target.value })}
                id="wd-course-number"
            />
            <input
                type="date"
                className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
                value={course.startDate}
                onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
                id="wd-course-start-date"
            />
            <hr />
            <h2 id="wd-dashboard-published">Published Courses ({courses.length})</h2>
            <hr />
            <div
                id="wd-dashboard-courses"
                className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
            >
                {courses.map((c) => (
                    <CourseCard
                        key={c._id}
                        course={c}
                        onEdit={() => setCourse(c)}
                        onDelete={() => onDeleteCourse(c._id)}
                        enrolled={currentUser ? isEnrolled(c._id) : undefined}
                        onEnroll={() => onEnroll(c._id)}
                        onUnenroll={() => onUnenroll(c._id)}
                    />
                ))}
            </div>
        </div>
    );
}