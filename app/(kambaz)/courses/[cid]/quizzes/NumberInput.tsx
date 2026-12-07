"use client";

import { useState } from "react";

// A number box that lets you clear it and type freely. A plain
// <input type="number" value={n}> fights you: deleting the "2" in "20"
// would immediately become 0 (or the minimum). This keeps the typed text
// locally, reports only valid numbers, and snaps back on blur if the box
// was left empty or invalid.
export default function NumberInput({
  id,
  value,
  onChange,
  min = 0,
  step = 1,
  className = "",
}: {
  id?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  step?: number;
  className?: string;
}) {
  const [text, setText] = useState(String(value));
  // If the value is changed from outside (e.g. reset), show the new value.
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    setText(String(value));
  }

  return (
    <input
      id={id}
      type="number"
      min={min}
      step={step}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        const n = Number(e.target.value);
        if (e.target.value !== "" && Number.isFinite(n) && n >= min) {
          setLastValue(n);
          onChange(n);
        }
      }}
      onBlur={() => setText(String(value))}
      className={"rounded border border-neutral-300 px-2 py-1 " + className}
    />
  );
}
