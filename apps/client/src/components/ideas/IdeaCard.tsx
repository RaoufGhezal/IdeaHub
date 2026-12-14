import type { Idea } from "@/types/idea";
import { IdeaStats } from "./IdeaStats";

export function IdeaCard({ idea }: { idea: Idea }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-blue/50 hover:shadow-[0_16px_34px_-20px_rgba(17,24,39,0.3)] motion-reduce:transform-none">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-blue transition-transform duration-500 group-hover:scale-x-100 motion-reduce:transition-none"
      />
      <p className="text-xs font-bold text-blue-strong">{idea.category}</p>
      <h3 className="mt-3 font-display text-[1.7rem] leading-[1.12]">
        {idea.title}
      </h3>
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
        {idea.description}
      </p>
      <div className="mt-auto pt-6">
        <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
          <p className="flex min-w-0 items-center gap-2.5 text-[13px] font-semibold">
            <span
              aria-hidden
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-soft text-xs font-bold text-blue-strong"
            >
              {idea.author.charAt(0)}
            </span>
            <span className="truncate">{idea.author}</span>
          </p>
          <IdeaStats
            votes={idea.votesCount}
            comments={idea.commentsCount}
            className="shrink-0 text-muted"
          />
        </div>
      </div>
    </article>
  );
}
