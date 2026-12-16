import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { FeaturedBadge } from "@/features/ideas/components/FeaturedBadge";
import { IdeaStats } from "@/features/ideas/components/IdeaStats";
import { IdeaStatusBadge } from "@/features/ideas/components/IdeaStatusBadge";
import { formatDate } from "@/lib/format-date";
import { timeAgo } from "../lib/time-ago";
import type { AdminIdea } from "../services/admin.service";
import { ActionButton } from "./ActionButton";
import { actionsFor, type IdeaAction } from "./idea-actions";

export function ReviewPane({
  idea,
  busy,
  onAction,
  onBack,
}: {
  idea: AdminIdea;
  busy: boolean;
  onAction: (action: IdeaAction) => void;
  onBack: () => void;
}) {
  const { primary, more } = actionsFor(idea);
  const actions = primary ? [primary, ...more] : more;

  return (
    <article className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="-ml-2 mr-1 inline-flex h-9 items-center gap-1 rounded-lg px-2 text-sm font-medium text-muted transition-colors hover:bg-paper hover:text-ink lg:hidden"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-4 fill-none stroke-current stroke-2"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back
        </button>
        <IdeaStatusBadge status={idea.status} />
        {idea.isFeatured && <FeaturedBadge />}
        <div className="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto">
          {actions.map((action) => (
            <ActionButton
              key={action.key}
              action={action}
              busy={busy}
              onClick={() => onAction(action)}
            />
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-[1.75rem]">
            {idea.title}
          </h2>

          <div className="mt-4 flex items-center gap-3">
            <Avatar name={idea.author} src={idea.authorAvatar} size={36} />
            <div className="min-w-0 text-sm">
              <p className="truncate font-medium">{idea.author}</p>
              <p className="text-[13px] text-muted">
                <span title={formatDate(idea.createdAt)}>
                  Submitted {timeAgo(idea.createdAt)}
                </span>
                , in {idea.category}
              </p>
            </div>
          </div>

          <p className="mt-6 whitespace-pre-line text-[15px] leading-relaxed text-ink/85">
            {idea.description}
          </p>

          {idea.status === "rejected" && idea.rejectionReason && (
            <div className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
              <p className="font-medium">Rejection reason</p>
              <p className="mt-0.5 leading-relaxed">{idea.rejectionReason}</p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <IdeaStats
              votes={idea.votesCount}
              comments={idea.commentsCount}
              className="text-muted"
            />
            <Link
              href={`/ideas/${idea.id}`}
              className="text-sm font-medium text-blue-strong underline-offset-4 hover:underline"
            >
              Open public page
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
