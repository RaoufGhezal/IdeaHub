/** Shown on ideas an admin has pinned. Pinned ideas sort first in Explore. */
export function FeaturedBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200 ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-3 fill-current stroke-current stroke-[1.5]"
      >
        <path d="M12 17v5M9 3h6l-1 7 3 3v2H7v-2l3-3Z" strokeLinejoin="round" />
      </svg>
      Featured
    </span>
  );
}
