"use client";

import { useState } from "react";

const INITIAL = [
  {
    id: 1,
    text: "Lina commented on your idea “Peer study circles”.",
    time: "5 min ago",
    read: false,
  },
  {
    id: 2,
    text: "Your idea “Open-air film nights” was approved.",
    time: "2 h ago",
    read: false,
  },
  {
    id: 3,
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
  const unread = items.filter((notification) => !notification.read).length;

  const markRead = (id?: number) =>
    setItems((list) =>
      list.map((notification) =>
        id === undefined || notification.id === id
          ? { ...notification, read: true }
          : notification,
      ),
    );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={`Notifications, ${unread} unread`}
        className="relative flex size-9 items-center justify-center"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-5 fill-none stroke-current stroke-[1.8]"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
        </svg>
        {unread > 0 && (
          <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-blue-strong text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-[4.25rem] overflow-hidden rounded-lg border border-line bg-white text-ink shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-80">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-bold">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => markRead()}
                className="text-xs font-bold text-blue-strong"
              >
                Mark all as read
              </button>
            )}
          </div>
          <ul className="max-h-80 divide-y divide-line overflow-y-auto">
            {items.map((notification) => (
              <li key={notification.id}>
                <button
                  type="button"
                  onClick={() => {
                    markRead(notification.id);
                    onClose();
                  }}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-paper ${notification.read ? "" : "bg-blue-soft/60"}`}
                >
                  <span
                    aria-hidden
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${notification.read ? "bg-transparent" : "bg-blue"}`}
                  />
                  <span>
                    <span className="block text-sm leading-snug">
                      {notification.text}
                    </span>
                    <span className="mt-1 block text-xs text-muted">
                      {notification.time}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
