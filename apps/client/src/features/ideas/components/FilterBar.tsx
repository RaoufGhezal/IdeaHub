"use client";

import {
  CATEGORIES,
  type CategoryFilter,
  type SortOption,
} from "@/features/ideas/types/idea";

const OPTIONS: CategoryFilter[] = ["All", ...CATEGORIES];
const SORTS: { value: SortOption; label: string }[] = [
  { value: "popular", label: "Popular" },
  { value: "recent", label: "Recent" },
];

interface FilterBarProps {
  query: string;
  category: CategoryFilter;
  sort: SortOption;
  onQuery: (value: string) => void;
  onCategory: (value: CategoryFilter) => void;
  onSort: (value: SortOption) => void;
}

export function FilterBar({
  query,
  category,
  sort,
  onQuery,
  onCategory,
  onSort,
}: FilterBarProps) {
  return (
    <div id="categories" className="scroll-mt-20 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex h-11 flex-1 items-center gap-2.5 rounded-full border border-line bg-white pl-4 pr-2 transition focus-within:border-blue focus-within:ring-4 focus-within:ring-blue/15 sm:max-w-md">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-4 shrink-0 fill-none stroke-current stroke-2 text-muted"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <span className="sr-only">Search ideas by title or description</span>
          <input
            type="text"
            inputMode="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search ideas"
            className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQuery("")}
              aria-label="Clear search"
              className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-paper hover:text-ink"
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="size-4 fill-none stroke-current stroke-2"
              >
                <path d="m18 6-12 12M6 6l12 12" />
              </svg>
            </button>
          )}
        </label>

        <div
          role="group"
          aria-label="Sort by"
          className="flex self-start rounded-lg border border-line bg-surface p-1 sm:ml-auto"
        >
          {SORTS.map((s) => (
            <button
              key={s.value}
              type="button"
              aria-pressed={sort === s.value}
              onClick={() => onSort(s.value)}
              className={`h-9 rounded-md px-4 text-[13px] font-semibold transition-colors ${sort === s.value ? "bg-blue-soft text-blue-strong" : "text-muted hover:text-ink"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div
        role="group"
        aria-label="Category"
        className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={category === option}
            onClick={() => onCategory(option)}
            className={`h-9 shrink-0 rounded-lg border px-4 text-sm font-medium transition-colors ${category === option ? "border-blue-strong/30 bg-blue-soft text-blue-strong" : "border-line bg-surface text-ink/75 hover:border-ink/30 hover:text-ink"}`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
