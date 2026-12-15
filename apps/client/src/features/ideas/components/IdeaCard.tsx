import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import type { Idea } from "@/features/ideas/types/idea";
import { FeaturedBadge } from "./FeaturedBadge";
import { IdeaStats } from "./IdeaStats";

export function IdeaCard({ idea }: { idea: Idea }) {
  return (
    <Link
      href={`/ideas/${idea.id}`}
      className="block h-full rounded-xl focus-visible:outline-offset-4"
      aria-label={`Read idea: ${idea.title}`}
    >
      <article
        className={`flex h-full flex-col rounded-xl border bg-white p-5 transition-shadow duration-200 hover:shadow-[0_12px_32px_-16px_rgba(17,24,39,0.35)] ${idea.isFeatured ? "border-amber-200" : "border-line"}`}
      >
        <div className="flex min-h-6 items-center justify-between gap-3">
          <p className="text-[13px] font-medium text-blue-strong">
            {idea.category}
          </p>
          {idea.isFeatured && <FeaturedBadge />}
        </div>
        <h3 className="mt-3 text-xl font-semibold leading-snug tracking-tight">
          {idea.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
          {idea.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="flex min-w-0 items-center gap-2 text-[13px] font-medium">
            <Avatar name={idea.author} size={28} />
            <span className="truncate">{idea.author}</span>
          </p>
          <IdeaStats
            votes={idea.votesCount}
            comments={idea.commentsCount}
            className="shrink-0 text-muted"
          />
        </div>
      </article>
    </Link>
  );
}
