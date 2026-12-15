"use client";

import { useState } from "react";

type Kind = "comment" | "approved" | "vote";

const KINDS: Record<Kind, { path: string; tone: string }> = {
  comment: {
    path: "M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z",
    tone: "bg-blue-soft text-blue-strong",
  },
  approved: {
    path: "M20 6 9 17l-5-5",
    tone: "bg-green-50 text-green-700",
  },
  vote: {
    path: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z",
    tone: "bg-red-50 text-red-600",
  },
};

const INITIAL: {
  id: number;
  kind: Kind;
  text: string;
  time: string;
  read: boolean;
}[] = [
  {
    id: 1,
    kind: "comment",
    text: "Lina commented on your idea “Peer study circles”.",
    time: "5 min ago",
    read: false,
  },
  {
    id: 2,
    kind: "approved",
    text: "Your idea “Open-air film nights” was approved.",
    time: "2 h ago",
    read: false,
  },
  {
    id: 3,
    kind: "vote",
    text: "Yacine voted for your idea.",
    time: "Yesterday",
    read: true,
  },
];

interface NotificationsMenuProps {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export function NotificationsMenu({
  open,
  onToggle,
  onClose,
}: NotificationsMenuProps) {
  const [items, setItems] = useState(INITIAL);
  const unread = items.filter((item) => !item.read).length;

  const markRead = (id?: number) =>
    setItems((list) =>
      list.map((item) =>
        id === undefined || item.id === id ? { ...item, read: true } : item,
      ),
    );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls="notifications-panel"
        aria-label={`Notifications, ${unread} unread`}
        className={`relative flex size-10 items-center justify-center rounded-full transition-colors hover:bg-current/10 ${open ? "bg-current/10" : ""}`}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-[22px] fill-none stroke-current stroke-[1.8]"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
        </svg>
        {unread > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-semibold leading-none text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <section
          id="notifications-panel"
          role="dialog"
          aria-label="Notifications"
          className="pop-in fixed inset-x-3 top-[4.25rem] overflow-hidden rounded-2xl border border-line bg-white text-ink shadow-[0_24px_60px_-20px_rgba(15,23,42,0.35)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-[22rem]"
        >
          <div className="flex items-center justify-between px-4 pb-2 pt-4">
            <h2 className="text-base font-semibold tracking-tight">
              Notifications
            </h2>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => markRead()}
                className="rounded-md px-2 py-1 text-[13px] font-medium text-blue-strong transition-colors hover:bg-blue-soft"
              >
                Mark all as read
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted">
              You’re all caught up.
            </p>
          ) : (
            <ul className="max-h-[22rem] overflow-y-auto px-2 pb-2">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      markRead(item.id);
                      onClose();
                    }}
                    className="flex w-full items-start gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-paper"
                  >
                    <span
                      aria-hidden
                      className={`flex size-10 shrink-0 items-center justify-center rounded-full ${KINDS[item.kind].tone}`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="size-[18px] fill-none stroke-current stroke-2"
                      >
                        <path d={KINDS[item.kind].path} />
                      </svg>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-sm leading-snug ${item.read ? "text-ink/80" : "font-medium"}`}
                      >
                        {item.text}
                      </span>
                      <span
                        className={`mt-0.5 block text-[13px] ${item.read ? "text-muted" : "font-medium text-blue-strong"}`}
                      >
                        {item.time}
                      </span>
                    </span>
                    {!item.read && (
                      <span
                        aria-label="Unread"
                        className="mt-4 size-2.5 shrink-0 rounded-full bg-blue"
                      />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
