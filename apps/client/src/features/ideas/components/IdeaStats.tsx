export function IdeaStats({
  votes,
  comments,
  className = "",
  voted = false,
  voteDisabled = false,
  onVote,
}: {
  votes: number;
  comments: number;
  className?: string;
  voted?: boolean;
  voteDisabled?: boolean;
  onVote?: () => void;
}) {
  return (
    <div
      className={`flex items-center gap-3.5 text-[13px] font-medium tabular-nums ${className}`}
    >
      {onVote ? (
        <button
          type="button"
          onClick={onVote}
          disabled={voteDisabled}
          aria-label={`${voted ? "Remove vote" : "Vote"}; ${votes} total`}
          aria-pressed={voted}
          className={`pointer-events-auto flex items-center gap-1.5 transition-colors hover:text-red-600 disabled:cursor-wait disabled:opacity-60 ${voted ? "text-red-600" : ""}`}
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className={`size-3.5 stroke-current stroke-2 ${voted ? "fill-red-600" : "fill-none"}`}
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z" />
          </svg>
          {votes}
          <span className="sr-only"> votes</span>
        </button>
      ) : (
        <span className="flex items-center gap-1.5">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-3.5 fill-none stroke-current stroke-2"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z" />
          </svg>
          {votes}
          <span className="sr-only"> votes</span>
        </span>
      )}
      <span className="flex items-center gap-1.5">
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-3.5 fill-none stroke-current stroke-2"
        >
          <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />
        </svg>
        {comments}
        <span className="sr-only"> comments</span>
      </span>
    </div>
  );
}
