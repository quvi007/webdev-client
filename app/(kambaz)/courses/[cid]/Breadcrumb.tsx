"use client";

import { usePathname } from "next/navigation";

// /courses/<cid>/<section>/...  ->  "<Course name> > <Section>"
// Uses the section right after the course id, so deeper pages such as
// /courses/<cid>/quizzes/<qid>/edit still read "Quizzes" (not an id).
export default function Breadcrumb({
  course,
}: {
  course: { name: string } | undefined;
}) {
  const pathname = usePathname() ?? "";
  const section = pathname.split("/")[3] ?? "";
  const label = section.charAt(0).toUpperCase() + section.slice(1);
  return (
    <span>
      {course?.name} &gt; {label}
    </span>
  );
}
