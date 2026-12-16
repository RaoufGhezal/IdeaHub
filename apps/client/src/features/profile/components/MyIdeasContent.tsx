"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/Modal";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";
import { IdeaForm } from "@/features/ideas/components/IdeaForm";
import type { Idea } from "@/features/ideas/types/idea";
import { errorMessage } from "@/lib/error-message";
import {
  deleteIdea,
  getMyIdeas,
  updateIdea,
} from "../services/profile.service";
import { AccountShell, PanelSkeleton } from "./AccountShell";
import { MyIdeaCard } from "./MyIdeaCard";

type Filter = "all" | "approved" | "pending" | "rejected";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

function MyIdeasList() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">(
    "loading",
  );
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<Idea | null>(null);
  const [deleting, setDeleting] = useState<Idea | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    getMyIdeas()
      .then((data) => {
        if (!active) return;
        setIdeas(data);
        setStatus("ready");
      })
      .catch(() => active && setStatus("error"));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const counts = useMemo(() => {
    const result: Record<Filter, number> = {
      all: ideas.length,
      approved: 0,
      pending: 0,
      rejected: 0,
    };
    for (const idea of ideas) {
      if (idea.status in result) result[idea.status as Filter] += 1;
    }
    return result;
  }, [ideas]);

  const visible =
    filter === "all" ? ideas : ideas.filter((idea) => idea.status === filter);

  const confirmDelete = async () => {
    if (!deleting || deleteBusy) return;
    setDeleteBusy(true);
    setDeleteError("");
    try {
      await deleteIdea(deleting.id);
      setIdeas((list) => list.filter((idea) => idea.id !== deleting.id));
      setDeleting(null);
      setNotice("Idea deleted.");
    } catch (cause) {
      setDeleteError(errorMessage(cause, "Could not delete the idea."));
    } finally {
      setDeleteBusy(false);
    }
  };

  if (status === "loading")
    return (
      <div className="space-y-3">
        <PanelSkeleton className="h-36" />
        <PanelSkeleton className="h-36" />
      </div>
    );

  if (status === "error")
    return (
      <p role="alert" className="py-16 text-center text-sm text-red-700">
        Could not load your ideas. Refresh the page to try again.
      </p>
    );

  return (
    <>
      <div
        role="group"
        aria-label="Filter by status"
        className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
            className={`flex h-10 shrink-0 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors ${filter === item.value ? "border-blue-strong/30 bg-blue-soft text-blue-strong" : "border-line bg-surface text-ink/70 hover:border-ink/30 hover:text-ink"}`}
          >
            {item.label}
            <span
              className={`text-xs tabular-nums ${filter === item.value ? "text-white/70" : "text-muted"}`}
            >
              {counts[item.value]}
            </span>
          </button>
        ))}
      </div>

      <p
        role="status"
        className={`mt-4 text-sm font-medium text-green-700 ${notice ? "" : "sr-only"}`}
      >
        {notice}
      </p>

      {ideas.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center">
          <p className="text-lg font-semibold tracking-tight">
            You haven’t proposed any ideas yet.
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            Ideas you propose show up here with their review status, votes and
            comments.
          </p>
          <Link
            href="/propose"
            className="mt-6 inline-flex h-10 items-center rounded-lg bg-blue-strong px-5 text-sm font-medium text-white transition-colors hover:bg-blue"
          >
            Propose your first idea
          </Link>
        </div>
      ) : visible.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">
          No {filter} ideas.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {visible.map((idea) => (
            <li key={idea.id}>
              <MyIdeaCard
                idea={idea}
                onEdit={() => setEditing(idea)}
                onDelete={() => {
                  setDeleteError("");
                  setDeleting(idea);
                }}
              />
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Edit idea"
      >
        {editing && (
          <IdeaForm
            key={editing.id}
            initial={{
              title: editing.title,
              description: editing.description,
              category: editing.category,
            }}
            submitLabel="Save changes"
            onCancel={() => setEditing(null)}
            onSubmit={async (values) => {
              const updated = await updateIdea(editing.id, values);
              setIdeas((list) =>
                list.map((idea) =>
                  idea.id === editing.id
                    ? { ...idea, ...values, ...updated }
                    : idea,
                ),
              );
              setEditing(null);
              setNotice("Idea updated.");
            }}
          />
        )}
      </Modal>

      <Modal
        open={!!deleting}
        onClose={() => !deleteBusy && setDeleting(null)}
        title="Delete this idea?"
      >
        {deleting && (
          <>
            <p className="text-sm leading-relaxed text-muted">
              <span className="font-medium text-ink">“{deleting.title}”</span>{" "}
              will be permanently deleted, along with its votes and comments.
              This can’t be undone.
            </p>
            {deleteError && (
              <p
                role="alert"
                className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700"
              >
                {deleteError}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleting(null)}
                disabled={deleteBusy}
                className="h-10 rounded-lg px-4 text-sm font-medium text-muted transition-colors hover:text-ink disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleteBusy}
                className="h-10 rounded-lg bg-red-600 px-5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
              >
                {deleteBusy ? "Deleting…" : "Delete idea"}
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}

export function MyIdeasContent() {
  const { ready } = useRequireAuth();

  return (
    <AccountShell
      title="My ideas"
      description="Track your proposals, then edit or remove them."
    >
      {ready ? <MyIdeasList /> : <PanelSkeleton className="h-40" />}
    </AccountShell>
  );
}
