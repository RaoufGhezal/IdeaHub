"use client";

import { useEffect, useRef, useState } from "react";
import type { IdeaAction } from "./idea-actions";

export function ActionMenu({
  label,
  items,
  disabled,
  onSelect,
}: {
  label: string;
  items: IdeaAction[];
  disabled?: boolean;
  onSelect: (action: IdeaAction) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) =>
      event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (items.length === 0) return null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        className="flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-ink disabled:opacity-50"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-current">
          <circle cx="5" cy="12" r="1.6" />
          <circle cx="12" cy="12" r="1.6" />
          <circle cx="19" cy="12" r="1.6" />
        </svg>
      </button>
      {open && (
        <div
          role="menu"
          className="pop-in absolute right-0 top-10 z-20 w-52 rounded-xl border border-line bg-white p-1 shadow-[0_16px_40px_-16px_rgba(15,23,42,0.35)]"
        >
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSelect(item);
              }}
              className={`flex w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${item.tone === "danger" ? "text-red-700 hover:bg-red-50" : "hover:bg-paper"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
