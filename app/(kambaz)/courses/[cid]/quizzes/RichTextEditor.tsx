"use client";

import Editor from "react-simple-wysiwyg";

// WYSIWYG ("what you see is what you get") editor for the quiz description
// and question text. It edits HTML: `value` in, new HTML out via onChange.
export default function RichTextEditor({
  id,
  value,
  onChange,
  placeholder,
  minHeight = 160,
}: {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}) {
  return (
    <div className="wd-rich-text-editor bg-white">
      <Editor
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        containerProps={{ style: { minHeight, resize: "vertical", overflow: "auto" } }}
      />
    </div>
  );
}
