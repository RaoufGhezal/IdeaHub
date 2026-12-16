import Link from "next/link";
import { FeaturedBadge } from "@/features/ideas/components/FeaturedBadge";
import { IdeaStatusBadge } from "@/features/ideas/components/IdeaStatusBadge";
import { IdeaStats } from "@/features/ideas/components/IdeaStats";
import type { Idea } from "@/features/ideas/types/idea";
import { formatDate } from "@/lib/format-date";

const action =
  "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-muted transition-colors";

export function MyIdeaCard({
  idea,
  onEdit,
  onDelete,
}: {
  idea: Idea;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const canEdit = idea.status === "pending";

  return (
    <article className="rounded-xl border border-line bg-surface p-5 transition-[transform,border-color,box-shadow] hover:-translate-y-0.5 hover:border-blue-strong/30 hover:shadow-[0_16px_34px_-24px_rgba(28,39,56,0.32)] sm:p-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <IdeaStatusBadge status={idea.status} />
        {idea.isFeatured && <FeaturedBadge />}
        <p className="text-[13px] text-muted">
          {idea.category}
          <span aria-hidden> · </span>
          {formatDate(idea.createdAt)}
        </p>
      </div>

      <h2 className="mt-3 text-lg font-semibold leading-snug tracking-tight">
        <Link href={`/ideas/${idea.id}`} className="hover:text-blue-strong">
          {idea.title}
        </Link>
      </h2>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
        {idea.description}
      </p>

      {idea.status === "rejected" && idea.rejectionReason && (
        <div className="mt-3 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">
          <p className="font-medium">Why it was rejected</p>
          <p className="mt-0.5">{idea.rejectionReason}</p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <IdeaStats
          votes={idea.votesCount}
          comments={idea.commentsCount}
          className="text-muted"
        />
        <div className="-mr-2 flex items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            disabled={!canEdit}
            title={canEdit ? undefined : "Only pending ideas can be edited."}
            className={`${action} hover:bg-paper hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-muted`}
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="size-4 fill-none stroke-current stroke-2"
            >
              <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
            Edit
          </button>
          <button
            type="button"
            onClick={onDelete}
            className={`${action} hover:bg-red-50 hover:text-red-700`}
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="size-4 fill-none stroke-current stroke-2"
            >
              <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" />
            </svg>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
