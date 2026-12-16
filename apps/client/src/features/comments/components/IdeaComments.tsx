"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { IdeaComment } from "@/features/ideas/types/idea";
import { formatDate } from "@/lib/format-date";
import {
  addComment,
  deleteComment,
  updateComment,
} from "@/features/ideas/services/idea.service";

interface IdeaCommentsProps {
  ideaId: string;
  initialComments: IdeaComment[];
  onCountChange: (delta: number) => void;
}

const actionClass =
  "rounded px-0.5 text-xs font-semibold text-muted transition-colors hover:text-ink";

export function IdeaComments({
  ideaId,
  initialComments,
  onCountChange,
}: IdeaCommentsProps) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const [comments, setComments] = useState(initialComments);
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const isAdmin = user?.role.toLowerCase() === "admin";
  const userName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username
    : "";
  const next = encodeURIComponent(pathname);

  const attempt = async (action: () => Promise<void>) => {
    setError("");
    try {
      await action();
    } catch {
      setError("Something went wrong. Please try again.");
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!user || !text) return;
    return attempt(async () => {
      const comment = await addComment(ideaId, text);
      setComments((list) => [comment, ...list]);
      setDraft("");
      onCountChange(1);
    });
  };

  const saveEdit = (event: FormEvent) => {
    event.preventDefault();
    const text = editText.trim();
    if (!text || !editingId) return;
    return attempt(async () => {
      const comment = await updateComment(editingId, text);
      setComments((list) =>
        list.map((item) => (item.id === comment.id ? comment : item)),
      );
      setEditingId(null);
    });
  };

  const remove = (id: string) =>
    attempt(async () => {
      await deleteComment(id);
      setComments((list) => list.filter((comment) => comment.id !== id));
      setConfirmId(null);
      onCountChange(-1);
    });

  return (
    <section
      id="comments"
      aria-labelledby="comments-title"
      className="scroll-mt-20"
    >
      <h2 id="comments-title" className="text-xl font-semibold tracking-tight">
        Comments{" "}
        <span className="font-normal tabular-nums text-muted">
          {comments.length}
        </span>
      </h2>

      {loading ? null : user ? (
        <form onSubmit={submit} className="mt-4 flex items-center gap-3">
          <Avatar name={userName} src={user.avatar} size={36} />
          <label className="flex h-11 flex-1 items-center rounded-xl border border-line bg-surface pl-4 pr-1.5 transition focus-within:border-blue focus-within:ring-4 focus-within:ring-blue/15">
            <span className="sr-only">Write a comment</span>
            <input
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Add a comment…"
              maxLength={1000}
              className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Post comment"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-strong text-white transition-colors hover:bg-blue disabled:bg-line disabled:text-muted"
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="size-4 fill-none stroke-current stroke-2"
              >
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          </label>
        </form>
      ) : (
        <p className="mt-4 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
          <Link
            href={`/login?next=${next}`}
            className="font-medium text-blue-strong underline underline-offset-4"
          >
            Log in
          </Link>{" "}
          or{" "}
          <Link
            href={`/register?next=${next}`}
            className="font-medium text-blue-strong underline underline-offset-4"
          >
            create an account
          </Link>{" "}
          to join the discussion.
        </p>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {comments.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">
          No comments yet. Start the discussion.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {comments.map((comment) => {
            const isOwner = !!user && user.id === comment.authorId;
            const editing = editingId === comment.id;
            const confirming = confirmId === comment.id;

            return (
              <li key={comment.id} className="group/comment flex gap-3">
                <Avatar
                  name={comment.authorUsername}
                  src={comment.authorAvatar}
                  size={36}
                />
                <div className="min-w-0 flex-1">
                  <div className="relative w-fit max-w-full">
                    {(isOwner || isAdmin) && !editing && !confirming && (
                      <div
                        role="group"
                        aria-label="Comment actions"
                        className="absolute -top-3 right-2 z-10 flex items-center gap-0.5 rounded-lg border border-line bg-surface p-0.5 shadow-sm ring-1 ring-black/5 opacity-100 transition-opacity sm:pointer-events-none sm:opacity-0 sm:group-hover/comment:pointer-events-auto sm:group-hover/comment:opacity-100 sm:group-focus-within/comment:pointer-events-auto sm:group-focus-within/comment:opacity-100"
                      >
                        {isOwner && (
                          <button
                            type="button"
                            aria-label="Edit comment"
                            title="Edit comment"
                            onClick={() => {
                              setEditingId(comment.id);
                              setEditText(comment.content);
                              setConfirmId(null);
                            }}
                            className="flex size-6 items-center justify-center rounded-md text-muted transition-colors hover:bg-page hover:text-ink"
                          >
                            <svg
                              aria-hidden
                              viewBox="0 0 24 24"
                              className="size-4 fill-none stroke-current stroke-2"
                            >
                              <path d="m16 4 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z" />
                            </svg>
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={
                            isOwner ? "Delete comment" : "Remove comment"
                          }
                          title={isOwner ? "Delete comment" : "Remove comment"}
                          onClick={() => setConfirmId(comment.id)}
                          className="flex size-6 items-center justify-center rounded-md text-muted transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <svg
                            aria-hidden
                            viewBox="0 0 24 24"
                            className="size-4 fill-none stroke-current stroke-2"
                          >
                            <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
                          </svg>
                        </button>
                      </div>
                    )}
                    <div className="w-fit max-w-full rounded-2xl bg-surface px-4 py-2.5 ring-1 ring-line">
                      <p className="text-sm font-semibold">
                        {comment.authorUsername}
                      </p>
                      {editing ? (
                        <form onSubmit={saveEdit} className="mt-1.5 flex gap-2">
                          <label className="flex-1">
                            <span className="sr-only">Edit comment</span>
                            <input
                              type="text"
                              value={editText}
                              onChange={(event) =>
                                setEditText(event.target.value)
                              }
                              maxLength={1000}
                              autoFocus
                              className="h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm outline-none focus:border-blue focus:ring-4 focus:ring-blue/15"
                            />
                          </label>
                          <button
                            type="submit"
                            disabled={!editText.trim()}
                            className="rounded-lg bg-blue-strong px-3 text-sm font-medium text-white transition-colors hover:bg-blue disabled:opacity-50"
                          >
                            Save
                          </button>
                        </form>
                      ) : (
                        <p className="whitespace-pre-line text-sm leading-relaxed">
                          {comment.content}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 px-3 text-xs text-muted">
                    <span>{formatDate(comment.createdAt)}</span>
                    {editing ? (
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className={actionClass}
                      >
                        Cancel
                      </button>
                    ) : confirming ? (
                      <>
                        <span>
                          {isOwner
                            ? "Delete this comment?"
                            : "Remove this comment?"}
                        </span>
                        <button
                          type="button"
                          onClick={() => remove(comment.id)}
                          className="rounded px-0.5 text-xs font-semibold text-red-700 hover:underline"
                        >
                          {isOwner ? "Delete" : "Remove"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmId(null)}
                          className={actionClass}
                        >
                          Cancel
                        </button>
                      </>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
