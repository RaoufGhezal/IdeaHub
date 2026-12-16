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
  "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-semibold text-muted transition-colors hover:bg-paper hover:text-ink";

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
  const isApproved = idea.status === "approved";
  const isVoted = Boolean(user) && voted;
  const loginHref = `/login?next=${encodeURIComponent(`/ideas/${idea.id}`)}`;

  useEffect(() => {
    if (!user) return;
    let active = true;
    getHasVoted(idea.id)
      .then((value) => {
        if (active) setVoted(value);
      })
      .catch(() => {
        if (active) setVoted(false);
      });
    return () => {
      active = false;
    };
  }, [idea.id, user]);

  const toggleVote = async () => {
    if (loading || busy) return;
    if (!user) {
      setAskLogin(true);
      return;
    }
    const next = !isVoted;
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
    <article className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_18px_40px_-36px_rgba(28,39,56,0.5)]">
      <div className="p-6 sm:p-8">
        <header className="flex items-center gap-3">
          <Avatar name={idea.author} src={idea.authorAvatar} size={44} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{idea.author}</p>
            <p className="text-[13px] text-muted">
              {dateLabel ? `${dateLabel}, ` : ""}
              {idea.category}
            </p>
          </div>
          {pinned && <FeaturedBadge />}
        </header>

        <h1 className="mt-7 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {idea.title}
        </h1>
        <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-ink/80 sm:text-base">
          {idea.description}
        </p>
        {!isApproved && (
          <div className="mt-4 rounded-lg bg-paper p-3 text-sm text-muted">
            <p className="font-medium capitalize text-ink">
              {idea.status === "pending" ? "Pending review" : idea.status}
            </p>
            {idea.rejectionReason && (
              <p className="mt-1">{idea.rejectionReason}</p>
            )}
          </div>
        )}
      </div>

      {isApproved && (
        <footer className="border-t border-line px-4 py-3 sm:px-6">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={toggleVote}
              aria-pressed={isVoted}
              aria-label={`${isVoted ? "Remove your vote" : "Vote for this idea"}, ${votes} ${votes === 1 ? "vote" : "votes"}`}
              className={`${actionClass} ${isVoted ? "!text-red-600" : "hover:!bg-red-50 hover:!text-red-600"}`}
            >
              <svg
                key={String(isVoted)}
                aria-hidden="true"
                viewBox="0 0 24 24"
                className={`size-5 stroke-current stroke-2 ${isVoted ? "heart-pop fill-red-600" : "fill-none"}`}
              >
                <path d={HEART} />
              </svg>
              <span aria-hidden>{isVoted ? "Voted" : "Vote"}</span>
              <span aria-hidden className="tabular-nums">
                {votes}
              </span>
            </button>
            <a
              href="#comments"
              aria-label={`Comments, ${commentsCount} ${commentsCount === 1 ? "comment" : "comments"}`}
              className={actionClass}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-5 fill-none stroke-current stroke-2"
              >
                <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />
              </svg>
              <span aria-hidden>Comment</span>
              <span aria-hidden className="tabular-nums">
                {commentsCount}
              </span>
            </a>
          </div>

          {askLogin && !user && (
            <p
              role="status"
              className="mx-1 mb-2 mt-2 rounded-lg bg-blue-soft px-3 py-2.5 text-sm text-ink"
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
      )}
    </article>
  );
}
