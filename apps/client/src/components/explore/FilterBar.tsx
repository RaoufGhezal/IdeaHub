"use client";

import type { CategoryFilter, SortOption } from "@/lib/ideas";
import { CATEGORIES } from "@/types/idea";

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
    <div id="categories" className="scroll-mt-20">
      <label className="flex max-w-md items-center gap-3 rounded-md border border-line bg-white px-4 transition focus-within:border-blue focus-within:ring-4 focus-within:ring-blue-soft">
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-4 fill-none stroke-current stroke-2 text-muted"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        <span className="sr-only">Search ideas by title or description</span>
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search by title or description"
          className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted"
        />
      </label>

      <div className="mt-6 flex flex-col gap-4 border-b border-line md:flex-row md:items-end md:justify-between">
        <div
          role="group"
          aria-label="Category"
          className="-mx-1 flex gap-1 overflow-x-auto px-1 pt-1"
        >
          {OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={category === option}
              onClick={() => onCategory(option)}
              className={`relative shrink-0 px-3 py-3 text-sm font-semibold transition-colors focus-visible:-outline-offset-2 ${category === option ? "text-ink" : "text-muted hover:text-ink"}`}
            >
              {option}
              {category === option && (
                <span className="absolute inset-x-3 bottom-0 h-0.5 bg-blue" />
              )}
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label="Sort by"
          className="mb-2 flex self-start rounded-md border border-line bg-white p-0.5 md:self-auto"
        >
          {SORTS.map((s) => (
            <button
              key={s.value}
              type="button"
              aria-pressed={sort === s.value}
              onClick={() => onSort(s.value)}
              className={`rounded px-3.5 py-1.5 text-[13px] font-bold transition-colors ${sort === s.value ? "bg-blue-soft text-blue-strong" : "text-muted hover:text-ink"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
