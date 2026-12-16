"use client";

import { Client } from "@stomp/stompjs";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/features/notifications/services/notification.service";
import type {
  Notification,
  NotificationType,
} from "@/features/notifications/types/notification";
import { getWebSocketUrl } from "@/lib/api";

const KINDS: Record<NotificationType, { path: string; tone: string }> = {
  NEW_COMMENT: {
    path: "M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z",
    tone: "bg-blue-soft text-blue-strong",
  },
  IDEA_APPROVED: {
    path: "M20 6 9 17l-5-5",
    tone: "bg-green-50 text-green-700",
  },
  IDEA_REJECTED: {
    path: "m18 6-12 12M6 6l12 12",
    tone: "bg-red-50 text-red-600",
  },
  NEW_IDEA: {
    path: "M12 5v14m-7-7h14",
    tone: "bg-blue-soft text-blue-strong",
  },
  NEW_VOTE: {
    path: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z",
    tone: "bg-red-50 text-red-600",
  },
};

interface NotificationsMenuProps {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

function relativeTime(value: string) {
  const elapsed = Date.now() - new Date(value).getTime();
  if (!Number.isFinite(elapsed)) return "";
  const minutes = Math.floor(Math.max(0, elapsed) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

export function NotificationsMenu({
  open,
  onToggle,
  onClose,
}: NotificationsMenuProps) {
  const router = useRouter();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);
  const unread = items.filter((item) => !item.read).length;

  useEffect(() => {
    let disposed = false;
    let refreshSequence = 0;
    const refresh = async () => {
      const sequence = ++refreshSequence;
      try {
        const notifications = await getNotifications();
        if (!disposed && sequence === refreshSequence) {
          setItems(notifications);
          setError("");
        }
      } catch {
        if (!disposed && sequence === refreshSequence) {
          setError("Could not load notifications.");
        }
      } finally {
        if (!disposed && sequence === refreshSequence) setLoading(false);
      }
    };

    void refresh();
    const client = new Client({
      brokerURL: getWebSocketUrl(),
      reconnectDelay: 5000,
      onConnect: () => {
        if (disposed) return;
        setConnected(true);
        client.subscribe("/user/queue/notifications", () => {
          void refresh();
        });
        void refresh();
      },
      onWebSocketClose: () => {
        if (!disposed) setConnected(false);
      },
      onStompError: () => {
        if (!disposed) setConnected(false);
      },
    });

    client.activate();
    return () => {
      disposed = true;
      void client.deactivate();
    };
  }, []);

  const markRead = async (item: Notification) => {
    if (!item.read) {
      try {
        const updated = await markNotificationAsRead(item.id);
        setItems((current) =>
          current.map((notification) =>
            notification.id === updated.id ? updated : notification,
          ),
        );
      } catch {
        setError("Could not update this notification.");
        return;
      }
    }

    onClose();
    if (item.link?.startsWith("/") && !item.link.startsWith("//")) {
      router.push(item.link);
    }
  };

  const markAllRead = async () => {
    try {
      await markAllNotificationsAsRead();
      setItems((current) =>
        current.map((notification) => ({ ...notification, read: true })),
      );
      setError("");
    } catch {
      setError("Could not mark notifications as read.");
    }
  };

  return (
    <div data-navbar-dismiss-boundary className="relative">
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
                onClick={markAllRead}
                className="rounded-md px-2 py-1 text-[13px] font-medium text-blue-strong transition-colors hover:bg-blue-soft"
              >
                Mark all as read
              </button>
            )}
          </div>

          {error && (
            <p role="alert" className="px-4 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          {!connected && (
            <p role="status" className="px-4 py-1 text-xs text-muted">
              Live updates reconnecting…
            </p>
          )}
          {loading ? (
            <p className="px-4 py-10 text-center text-sm text-muted">
              Loading notifications…
            </p>
          ) : items.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted">
              You’re all caught up.
            </p>
          ) : (
            <ul className="max-h-[22rem] overflow-y-auto px-2 pb-2">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => void markRead(item)}
                    className={`flex w-full items-start gap-3 rounded-xl px-2 py-2.5 text-left transition-colors ${item.read ? "hover:bg-paper" : "bg-blue-soft/50 hover:bg-blue-soft"}`}
                  >
                    <span
                      aria-hidden
                      className={`flex size-10 shrink-0 items-center justify-center rounded-full ${KINDS[item.type].tone}`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="size-[18px] fill-none stroke-current stroke-2"
                      >
                        <path d={KINDS[item.type].path} />
                      </svg>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-sm leading-snug ${item.read ? "text-ink/80" : "font-medium"}`}
                      >
                        {item.message}
                      </span>
                      <span
                        className={`mt-0.5 block text-[13px] ${item.read ? "text-muted" : "font-medium text-blue-strong"}`}
                      >
                        {relativeTime(item.createdAt)}
                      </span>
                    </span>
                    {!item.read && (
                      <>
                        <span className="sr-only">Unread</span>
                        <span
                          aria-hidden
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-blue-strong ring-2 ring-surface"
                        />
                      </>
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
