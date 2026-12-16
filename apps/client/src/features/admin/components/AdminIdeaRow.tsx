import { Avatar } from "@/components/ui/Avatar";
import { FeaturedBadge } from "@/features/ideas/components/FeaturedBadge";
import { IdeaStats } from "@/features/ideas/components/IdeaStats";
import { formatDate } from "@/lib/format-date";
import type { AdminIdea } from "../services/admin.service";
import { ActionMenu } from "./ActionMenu";
import { actionsFor, type IdeaAction } from "./idea-actions";

export const primaryButtonClass = (tone: IdeaAction["tone"]) => {
  const styles = {
    primary: "bg-blue-strong text-white hover:bg-blue",
    success: "bg-green-700 text-white hover:bg-green-800",
    danger: "border border-red-200 text-red-700 hover:bg-red-50",
    default: "border border-line hover:border-ink/30 hover:bg-paper",
  };

  return `h-9 shrink-0 rounded-lg px-4 text-sm font-medium transition-colors disabled:cursor-wait disabled:opacity-60 ${styles[tone]}`;
};

export function AdminIdeaRow({
  idea,
  busy,
  onOpen,
  onAction,
}: {
  idea: AdminIdea;
  busy: boolean;
  onOpen: () => void;
  onAction: (action: IdeaAction) => void;
}) {
  const { primary, more } = actionsFor(idea);

  return (
    <li className="flex flex-col gap-4 px-5 py-4 transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-paper/60 sm:flex-row sm:items-center sm:gap-6">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpen}
            className="min-w-0 truncate rounded text-left text-[15px] font-semibold tracking-tight hover:text-blue-strong"
          >
            {idea.title}
          </button>
          {idea.isFeatured && <FeaturedBadge />}
        </div>
        <p className="mt-0.5 line-clamp-1 text-sm text-muted">
          {idea.description}
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Avatar name={idea.author} src={idea.authorAvatar} size={20} />
            {idea.author}
          </span>
          <span>{idea.category}</span>
          <span>{formatDate(idea.createdAt)}</span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <IdeaStats
          votes={idea.votesCount}
          comments={idea.commentsCount}
          className="text-muted"
        />
        <div className="flex items-center gap-1">
          {primary && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onAction(primary)}
              className={primaryButtonClass(primary.tone)}
            >
              {primary.label}
            </button>
          )}
          <ActionMenu
            label={`More actions for ${idea.title}`}
            items={more}
            disabled={busy}
            onSelect={onAction}
          />
        </div>
      </div>
    </li>
  );
}
