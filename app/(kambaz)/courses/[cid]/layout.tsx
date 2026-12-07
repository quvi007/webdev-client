"use client";

import { ReactNode, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import { useCoursesStore, type Course } from "../../store/coursesStore";
import { useEnrollmentsStore } from "../../store/enrollmentsStore";
import { useAccountContext } from "../../account/AccountContext";
import * as enrollmentsClient from "../../enrollments/client";
import * as coursesClient from "../client";

export default function CoursesLayout({
    children,
}: Readonly<{
    children: ReactNode;
}>) {
    const { cid } = useParams();
    const courseId = typeof cid === "string" ? cid : "";
    const courses = useCoursesStore((state) => state.courses);
    const storedCourse = courses.find((c) => c._id === courseId);
    // The courses store is filled by the Dashboard. After a page refresh
    // inside a course it's empty, so fetch this one course ourselves.
    const [fetchedCourse, setFetchedCourse] = useState<Course | undefined>();
    const course = storedCourse ?? (fetchedCourse?._id === courseId ? fetchedCourse : undefined);
    const [showCourseNav, setShowCourseNav] = useState(true);
    const router = useRouter();
    const { currentUser } = useAccountContext();
    const enrollments = useEnrollmentsStore((state) => state.enrollments);
    const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
    const [enrollmentsLoaded, setEnrollmentsLoaded] = useState(false);

    useEffect(() => {
        if (!currentUser) return;
        enrollmentsClient.findEnrollmentsForUser().then((serverEnrollments) => {
            setEnrollments(serverEnrollments);
            setEnrollmentsLoaded(true);
        });
    }, [currentUser, setEnrollments]);

    useEffect(() => {
        if (storedCourse || !courseId) return;
        let ignore = false;
        coursesClient.findCourseById(courseId).then((c) => {
            if (!ignore && c) setFetchedCourse(c);
        });
        return () => {
            ignore = true;
        };
    }, [storedCourse, courseId]);

    const blocked =
        !!currentUser &&
        enrollmentsLoaded &&
        !enrollments.some(
            (e) => e.user === currentUser._id && e.course === courseId,
        );

    useEffect(() => {
        if (blocked) router.replace("/dashboard");
    }, [blocked, router]);

    if (blocked || (currentUser && !enrollmentsLoaded)) return null;

    return (
        <div id="wd-courses">
            <h2 className="text-2xl font-semibold text-red-600">
                <FaAlignJustify
                    className="me-4 mb-1 inline cursor-pointer text-xl"
                    onClick={() => setShowCourseNav(!showCourseNav)}
                    title="Toggle course navigation"
                />
                <Breadcrumb course={course} />
            </h2>
            <hr className="my-3" />
            <div className="flex gap-4">
                {showCourseNav ? (
                    <div className="hidden w-[140px] shrink-0 md:block">
                        <CourseNavigation cid={courseId} />
                    </div>
                ) : null}
                <div className="min-w-0 flex-1">{children}</div>
            </div>
        </div>
    );
}