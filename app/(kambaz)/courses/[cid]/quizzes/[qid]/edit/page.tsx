import { Suspense } from "react";
import QuizEditor from "./QuizEditor";

// QuizEditor reads ?tab= with useSearchParams. Next.js recommends putting
// components that do that inside a <Suspense> boundary.
export default function QuizEditorPage() {
  return (
    <Suspense fallback={null}>
      <QuizEditor />
    </Suspense>
  );
}
