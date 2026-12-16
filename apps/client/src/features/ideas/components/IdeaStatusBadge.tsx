const STATUSES: Record<
  string,
  { label: string; className: string; path: string }
> = {
  approved: {
    label: "Approved",
    className: "bg-green-50 text-green-700 ring-green-200",
    path: "M20 6 9 17l-5-5",
  },
  pending: {
    label: "Pending review",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
    path: "M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-700 ring-red-200",
    path: "m18 6-12 12M6 6l12 12",
  },
  archived: {
    label: "Archived",
    className: "bg-paper text-muted ring-line",
    path: "M21 8v13H3V8M1 3h22v5H1zM10 12h4",
  },
};

export function IdeaStatusBadge({ status }: { status: string }) {
  const config = STATUSES[status] ?? STATUSES.pending;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${config.className}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-3 fill-none stroke-current stroke-2"
      >
        <path d={config.path} />
      </svg>
      {config.label}
    </span>
  );
}
