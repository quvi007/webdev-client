"use client";

import DOMPurify from "dompurify";

// Shows HTML written in the rich text editor (descriptions, questions).
//
// React escapes text by default; showing real HTML needs
// dangerouslySetInnerHTML, which is "dangerous" because a saved
// <script> or <img onerror="..."> would run in every viewer's browser
// (an XSS attack). DOMPurify removes anything executable first and keeps
// harmless formatting such as <b>, <ul>, <a>.
export default function SafeHtml({
  html,
  className,
  id,
}: {
  html: string | undefined;
  className?: string;
  id?: string;
}) {
  // DOMPurify needs a browser DOM. On the server it can't clean anything,
  // so render nothing there rather than unsanitized HTML.
  if (!html || !DOMPurify.isSupported) return null;
  return (
    <div
      id={id}
      className={"wd-safe-html " + (className ?? "")}
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }}
    />
  );
}
