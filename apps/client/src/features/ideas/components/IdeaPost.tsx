"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { Idea } from "@/features/ideas/types/idea";
import {
  addVote,
  getHasVoted,
  removeVote,
} from "@/features/ideas/services/idea.service";
import { FeaturedBadge } from "./FeaturedBadge";

interface IdeaPostProps {
  idea: Idea;
  commentsCount: number;
  dateLabel?: string;
  pinned?: boolean;
}

const HEART =
  "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z";

const actionClass =
  "flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium text-muted transition-colors hover:bg-paper hover:text-ink";

export function IdeaPost({
  idea,
  commentsCount,
  dateLabel,
  pinned = false,
}: IdeaPostProps) {
  const { user, loading } = useAuth();
  const [voted, setVoted] = useState(false);
  const [votes, setVotes] = useState(idea.votesCount);
  const [busy, setBusy] = useState(false);
  const [askLogin, setAskLogin] = useState(false);
  const loginHref = `/login?next=${encodeURIComponent(`/ideas/${idea.id}`)}`;

  useEffect(() => {
    if (!user) {
      setVoted(false);
      return;
    }
    getHasVoted(idea.id)
      .then(setVoted)
      .catch(() => setVoted(false));
  }, [idea.id, user]);

  const toggleVote = async () => {
    if (loading || busy) return;
    if (!user) {
      setAskLogin(true);
      return;
    }
    // Update immediately, roll back if the request fails.
    const next = !voted;
    setBusy(true);
    setVoted(next);
    setVotes((count) => count + (next ? 1 : -1));
    try {
      if (next) await addVote(idea.id);
      else await removeVote(idea.id);
    } catch {
      setVoted(!next);
      setVotes((count) => count + (next ? -1 : 1));
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="rounded-xl border border-line bg-white">
      <div className="p-5 sm:p-6">
        <header className="flex items-center gap-3">
          <Avatar name={idea.author} size={44} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{idea.author}</p>
            <p className="text-[13px] text-muted">
              {dateLabel ? `${dateLabel}, ` : ""}
              {idea.category}
            </p>
          </div>
          {pinned && <FeaturedBadge />}
        </header>

        <h1 className="mt-5 text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
          {idea.title}
        </h1>
        <p className="mt-3 whitespace-pre-line leading-relaxed text-ink/80">
          {idea.description}
        </p>
      </div>

      <footer className="px-5 pb-2 sm:px-6">
        <p className="flex items-center gap-4 pb-3 text-[13px] tabular-nums text-muted">
          <span>
            {votes} {votes === 1 ? "vote" : "votes"}
          </span>
          <span>
            {commentsCount} {commentsCount === 1 ? "comment" : "comments"}
          </span>
        </p>
        <div className="flex gap-1 border-t border-line py-1.5">
          <button
            type="button"
            onClick={toggleVote}
            aria-pressed={voted}
            className={`${actionClass} ${voted ? "!text-red-600" : "hover:!bg-red-50 hover:!text-red-600"}`}
          >
            <svg
              key={String(voted)}
              aria-hidden="true"
              viewBox="0 0 24 24"
              className={`size-5 stroke-current stroke-2 ${voted ? "heart-pop fill-red-600" : "fill-none"}`}
            >
              <path d={HEART} />
            </svg>
            {voted ? "Voted" : "Vote"}
          </button>
          <a href="#comments" className={actionClass}>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-5 fill-none stroke-current stroke-2"
            >
              <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />
            </svg>
            Comment
          </a>
        </div>

        {askLogin && !user && (
          <p
            role="status"
            className="mb-4 mt-2 rounded-lg bg-blue-soft px-3 py-2.5 text-sm text-ink"
          >
            Log in to vote on this idea.{" "}
            <Link
              href={loginHref}
              className="font-medium text-blue-strong underline underline-offset-4"
            >
              Log in
            </Link>{" "}
            or{" "}
            <Link
              href={`/register?next=${encodeURIComponent(`/ideas/${idea.id}`)}`}
              className="font-medium text-blue-strong underline underline-offset-4"
            >
              create an account
            </Link>
            .
          </p>
        )}
      </footer>
    </article>
  );
}
