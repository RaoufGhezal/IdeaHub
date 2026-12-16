"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { TextAreaField } from "@/components/ui/Fields";
import { errorMessage } from "@/lib/error-message";
import { timeAgo } from "../lib/time-ago";
import {
  getAllIdeas,
  setIdeaFeatured,
  setIdeaStatus,
  type AdminIdea,
  type IdeaStatus,
} from "../services/admin.service";
import {
  SHORTCUTS,
  actionsFor,
  type ActionKey,
  type IdeaAction,
} from "./idea-actions";
import { ReviewPane } from "./ReviewPane";

const TABS: { value: IdeaStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "archived", label: "Archived" },
];

const DONE: Record<ActionKey, string> = {
  approve: "Approved and published.",
  reject: "Rejected.",
  feature: "Featured. It’s pinned to the top of Explore.",
  unfeature: "Unfeatured.",
  unpublish: "Unpublished and returned to pending.",
  archive: "Archived.",
  restore: "Restored to pending.",
};

const EMPTY: Record<IdeaStatus, { title: string; text: string }> = {
  pending: {
    title: "Inbox zero",
    text: "Nothing is waiting for review right now.",
  },
  approved: { title: "No approved ideas", text: "Approved ideas appear here." },
  rejected: { title: "No rejected ideas", text: "Rejected ideas appear here." },
  archived: { title: "No archived ideas", text: "Archived ideas appear here." },
};

type Toast = { text: string; error?: boolean } | null;

export function AdminDashboard() {
  const [ideas, setIdeas] = useState<AdminIdea[]>([]);
  const [load, setLoad] = useState<"loading" | "error" | "ready">("loading");
  const [tab, setTab] = useState<IdeaStatus>("pending");
  const [query, setQuery] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<AdminIdea | null>(null);
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState<Toast>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let active = true;
    getAllIdeas()
      .then((data) => {
        if (!active) return;
        setIdeas(data);
        setLoad("ready");
      })
      .catch(() => active && setLoad("error"));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const counts = useMemo(() => {
    const result: Record<IdeaStatus, number> = {
      pending: 0,
      approved: 0,
      rejected: 0,
      archived: 0,
    };
    for (const idea of ideas) {
      result[idea.status] += 1;
    }
    return result;
  }, [ideas]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = ideas.filter(
      (idea) =>
        idea.status === tab &&
        (!featuredOnly || idea.isFeatured) &&
        (!needle ||
          `${idea.title} ${idea.author} ${idea.description}`
            .toLowerCase()
            .includes(needle)),
    );
    const time = (idea: AdminIdea) => new Date(idea.createdAt).getTime();
    return list.sort((a, b) =>
      tab === "pending" ? time(a) - time(b) : time(b) - time(a),
    );
  }, [ideas, tab, query, featuredOnly]);

  const activeId = visible.some((idea) => idea.id === selectedId)
    ? selectedId
    : isDesktop
      ? (visible[0]?.id ?? null)
      : null;
  const active = visible.find((idea) => idea.id === activeId) ?? null;

  const apply = useCallback(
    async (idea: AdminIdea, key: ActionKey, why?: string) => {
      if (busyId) return;
      setBusyId(idea.id);
      try {
        let server: Partial<AdminIdea> = {};
        let local: Partial<AdminIdea> = {};
        switch (key) {
          case "approve":
            server = await setIdeaStatus(idea.id, "approved");
            local = { status: "approved", rejectionReason: null };
            break;
          case "reject":
            server = await setIdeaStatus(idea.id, "rejected", why);
            local = {
              status: "rejected",
              rejectionReason: why,
              isFeatured: false,
            };
            break;
          case "unpublish":
          case "restore":
            server = await setIdeaStatus(
              idea.id,
              "pending",
              undefined,
              idea.status,
            );
            local = { status: "pending", isFeatured: false };
            break;
          case "archive":
            server = await setIdeaStatus(idea.id, "archived");
            local = { status: "archived", isFeatured: false };
            break;
          case "feature":
          case "unfeature":
            server = await setIdeaFeatured(idea.id, key === "feature");
            local = { isFeatured: key === "feature" };
            break;
        }

        if (local.status && local.status !== tab) {
          const index = visible.findIndex((item) => item.id === idea.id);
          const next = visible[index + 1] ?? visible[index - 1] ?? null;
          setSelectedId(isDesktop ? (next?.id ?? null) : null);
        }
        setIdeas((list) =>
          list.map((item) =>
            item.id === idea.id ? { ...item, ...local, ...server } : item,
          ),
        );
        setToast({ text: DONE[key] });
      } catch (cause) {
        setToast({
          text: errorMessage(cause, "That didn’t work. Try again."),
          error: true,
        });
      } finally {
        setBusyId(null);
      }
    },
    [busyId, tab, visible, isDesktop],
  );

  const onAction = useCallback(
    (idea: AdminIdea, action: IdeaAction) => {
      if (action.key === "reject") {
        setReason("");
        setRejecting(idea);
        return;
      }
      void apply(idea, action.key);
    },
    [apply],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }
      if (document.querySelector("dialog[open]")) return;

      const key = event.key.toLowerCase();
      if (["j", "k", "arrowdown", "arrowup"].includes(key)) {
        if (visible.length === 0) return;
        event.preventDefault();
        const index = visible.findIndex((idea) => idea.id === activeId);
        const step = key === "j" || key === "arrowdown" ? 1 : -1;
        const next = Math.min(
          visible.length - 1,
          Math.max(0, (index < 0 ? 0 : index) + step),
        );
        setSelectedId(visible[next].id);
        document
          .getElementById(`idea-${visible[next].id}`)
          ?.scrollIntoView({ block: "nearest" });
        return;
      }
      if (!active) return;
      const { primary, more } = actionsFor(active);
      const action = [primary, ...more].find(
        (item) => item && SHORTCUTS[item.key].toLowerCase() === key,
      );
      if (action) {
        event.preventDefault();
        onAction(active, action);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, activeId, active, onAction]);

  if (load === "loading")
    return (
      <div
        aria-hidden
        className="h-[32rem] animate-pulse rounded-2xl border border-line bg-surface motion-reduce:animate-none"
      />
    );

  if (load === "error")
    return (
      <p role="alert" className="py-16 text-center text-sm text-red-700">
        Could not load ideas. Refresh the page to try again.
      </p>
    );

  const showList = isDesktop || !active;
  const showDetail = isDesktop || !!active;
  const empty = EMPTY[tab];

  return (
    <>
      <nav
        aria-label="Status"
        className="-mx-5 flex gap-6 overflow-x-auto border-b border-line px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {TABS.map((item) => {
          const selected = tab === item.value;
          return (
            <button
              key={item.value}
              type="button"
              aria-current={selected ? "page" : undefined}
              onClick={() => setTab(item.value)}
              className={`relative flex shrink-0 items-center gap-2 py-3 text-sm font-semibold transition-colors ${selected ? "text-blue-strong" : "text-muted hover:text-ink"}`}
            >
              {item.label}
              <span
                className={`rounded-full px-1.5 text-xs tabular-nums ${item.value === "pending" && counts.pending > 0 ? "bg-amber-100 text-amber-800" : "bg-paper text-muted"}`}
              >
                {counts[item.value]}
              </span>
              {selected && (
                <span className="absolute inset-x-0 -bottom-px h-0.5 bg-blue-strong" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_16px_38px_-34px_rgba(28,39,56,0.4)] lg:grid lg:h-[calc(100svh-19rem)] lg:min-h-[30rem] lg:grid-cols-[23rem_minmax(0,1fr)]">
        {showList && (
          <section
            aria-label="Ideas"
            className="flex min-h-0 flex-col border-line lg:border-r"
          >
            <div className="flex items-center gap-2 border-b border-line p-3">
              <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-paper/60 px-3 transition focus-within:border-blue focus-within:bg-surface focus-within:ring-4 focus-within:ring-blue/15">
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className="size-4 shrink-0 fill-none stroke-current stroke-2 text-muted"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
                <span className="sr-only">Search ideas or authors</span>
                <input
                  type="text"
                  inputMode="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search"
                  className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
                />
              </label>
              <button
                type="button"
                aria-pressed={featuredOnly}
                aria-label="Featured only"
                title="Featured only"
                onClick={() => setFeaturedOnly((value) => !value)}
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${featuredOnly ? "border-amber-300 bg-amber-50 text-amber-800" : "border-line text-muted hover:border-ink/30 hover:text-ink"}`}
              >
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className={`size-4 stroke-current stroke-2 ${featuredOnly ? "fill-current" : "fill-none"}`}
                >
                  <path
                    d="M12 17v5M9 3h6l-1 7 3 3v2H7v-2l3-3Z"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            {visible.length === 0 ? (
              <p className="px-6 py-12 text-center text-sm text-muted">
                {query || featuredOnly
                  ? "No ideas match your filters."
                  : empty.title}
              </p>
            ) : (
              <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
                {visible.map((idea) => {
                  const selected = idea.id === activeId;
                  return (
                    <li key={idea.id} id={`idea-${idea.id}`}>
                      <button
                        type="button"
                        aria-current={selected ? "true" : undefined}
                        onClick={() => setSelectedId(idea.id)}
                        className={`block w-full border-l-2 px-4 py-3.5 text-left transition-colors ${selected ? "border-blue-strong bg-blue-soft/50" : "border-transparent hover:bg-paper/70"}`}
                      >
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="truncate text-sm font-semibold">
                            {idea.title}
                          </span>
                          <span className="shrink-0 text-xs text-muted">
                            {timeAgo(idea.createdAt)}
                          </span>
                        </span>
                        <span className="mt-1 flex items-center gap-2 text-[13px] text-muted">
                          <span className="truncate">
                            {idea.author}, {idea.category}
                          </span>
                          {idea.isFeatured && (
                            <svg
                              aria-label="Featured"
                              role="img"
                              viewBox="0 0 24 24"
                              className="size-3.5 shrink-0 fill-amber-500 stroke-amber-500 stroke-[1.5]"
                            >
                              <path
                                d="M12 17v5M9 3h6l-1 7 3 3v2H7v-2l3-3Z"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}

        {showDetail &&
          (active ? (
            <ReviewPane
              key={active.id}
              idea={active}
              busy={busyId === active.id}
              onAction={(action) => onAction(active, action)}
              onBack={() => setSelectedId(null)}
            />
          ) : (
            <div className="flex min-h-[20rem] flex-col items-center justify-center px-6 text-center">
              <p className="text-lg font-semibold tracking-tight">
                {empty.title}
              </p>
              <p className="mt-1 text-sm text-muted">{empty.text}</p>
            </div>
          ))}
      </div>

      <p className="mt-3 hidden text-[13px] text-muted lg:block">
        Shortcuts: J and K to move, then the letter on each button to act.
      </p>

      <Modal
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        title="Reject idea"
      >
        {rejecting && (
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              const why = reason.trim();
              if (!why) return;
              const target = rejecting;
              setRejecting(null);
              await apply(target, "reject", why);
            }}
            className="space-y-4"
          >
            <p className="text-sm leading-relaxed text-muted">
              The author sees this reason next to “
              <span className="font-medium text-ink">{rejecting.title}</span>”.
            </p>
            <TextAreaField
              label="Reason"
              rows={4}
              maxLength={300}
              autoFocus
              required
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Explain what needs to change."
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejecting(null)}
                className="h-10 rounded-lg px-4 text-sm font-medium text-muted transition-colors hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!reason.trim()}
                className="h-10 rounded-lg bg-red-600 px-5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Reject idea
              </button>
            </div>
          </form>
        )}
      </Modal>

      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4"
      >
        {toast && (
          <p
            className={`rounded-full px-4 py-2.5 text-sm font-medium text-white shadow-[0_12px_32px_-12px_rgba(15,23,42,0.6)] ${toast.error ? "bg-red-600" : "bg-ink"}`}
          >
            {toast.text}
          </p>
        )}
      </div>
    </>
  );
}
