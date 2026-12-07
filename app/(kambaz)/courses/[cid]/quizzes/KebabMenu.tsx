"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { IoEllipsisVertical } from "react-icons/io5";

export type MenuItem = {
  label: ReactNode;
  onClick: () => void;
  id?: string;
  danger?: boolean;
  active?: boolean; // shows a check mark (e.g. current sort)
};

// A "⋮" button that opens a small dropdown menu. It closes when you pick an
// item, click anywhere else on the page, or press Escape.
export default function KebabMenu({
  items,
  label = "Options",
  header,
  id,
}: {
  items: MenuItem[];
  label?: string;
  header?: string;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    // Cleanup runs when the menu closes or the component unmounts.
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        id={id}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="rounded p-1.5 text-xl text-neutral-700 hover:bg-neutral-200"
      >
        <IoEllipsisVertical />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-1 min-w-[170px] overflow-hidden rounded border border-neutral-300 bg-white py-1 text-sm shadow-lg"
        >
          {header && (
            <div className="px-3 py-1 text-xs font-semibold uppercase text-neutral-500">
              {header}
            </div>
          )}
          {items.map((item, i) => (
            <button
              key={i}
              id={item.id}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                item.onClick();
              }}
              className={
                "flex w-full items-center gap-2 px-3 py-1.5 text-left hover:bg-neutral-100 " +
                (item.danger ? "text-red-600" : "text-neutral-900")
              }
            >
              <span className="w-3">{item.active ? "✓" : ""}</span>
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
