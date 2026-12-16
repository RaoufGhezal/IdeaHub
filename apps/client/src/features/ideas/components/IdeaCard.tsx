"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { Idea } from "@/features/ideas/types/idea";
import {
  addVote,
  getHasVoted,
  removeVote,
} from "@/features/ideas/services/idea.service";
import { FeaturedBadge } from "./FeaturedBadge";
import { IdeaStats } from "./IdeaStats";

export function IdeaCard({ idea }: { idea: Idea }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [voted, setVoted] = useState(false);
  const [votes, setVotes] = useState(idea.votesCount);
  const [busy, setBusy] = useState(false);
  const isVoted = Boolean(user) && voted;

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
      router.push(`/login?next=${encodeURIComponent("/#explore")}`);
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
    <article
      className={`relative flex h-full flex-col rounded-xl border bg-surface p-5 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-blue-strong/35 hover:shadow-[0_16px_34px_-24px_rgba(28,39,56,0.32)] sm:p-6 ${idea.isFeatured ? "border-amber-300/70" : "border-line"}`}
    >
      <div className="flex min-h-6 items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-wide text-blue-strong">
          {idea.category}
        </p>
        {idea.isFeatured && <FeaturedBadge />}
      </div>
      <h3 className="mt-3 text-[1.3rem] font-semibold leading-snug tracking-tight">
        <Link
          href={`/ideas/${idea.id}`}
          aria-label={`Read idea: ${idea.title}`}
          className="after:absolute after:inset-0 after:z-0 after:content-['']"
        >
          {idea.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
        {idea.description}
      </p>
      <div className="pointer-events-none relative z-10 mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 sm:pt-5">
        <p className="flex min-w-0 items-center gap-2 text-[13px] font-medium">
          <Avatar name={idea.author} src={idea.authorAvatar} size={28} />
          <span className="truncate">{idea.author}</span>
        </p>
        <IdeaStats
          votes={votes}
          comments={idea.commentsCount}
          className="shrink-0 text-muted"
          voted={isVoted}
          voteDisabled={loading || busy}
          onVote={toggleVote}
        />
      </div>
    </article>
  );
}
