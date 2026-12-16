"use client";

import { useMemo, useState } from "react";
import { IdeaCard } from "@/features/ideas/components/IdeaCard";
import { filterIdeas } from "@/features/ideas/services/idea.service";
import type {
  CategoryFilter,
  Idea,
  SortOption,
} from "@/features/ideas/types/idea";
import { FilterBar } from "./FilterBar";

const PAGE_SIZE = 9;

interface ExploreIdeasProps {
  ideas: Idea[];
  status: "loading" | "error" | "ready";
}

export function ExploreIdeas({ ideas, status }: ExploreIdeasProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [sort, setSort] = useState<SortOption>("popular");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const results = useMemo(() => {
    const found = filterIdeas(ideas, { query, category, sort });
    return [
      ...found.filter((idea) => idea.isFeatured),
      ...found.filter((idea) => !idea.isFeatured),
    ];
  }, [ideas, query, category, sort]);
  const visible = results.slice(0, limit);

  const reset = () => {
    setQuery("");
    setCategory("All");
  };

  return (
    <section
      id="explore"
      aria-labelledby="explore-title"
      className="py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Community proposals</p>
            <h2
              id="explore-title"
              className="mt-2 text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking-tight"
            >
              What people are proposing
            </h2>
            <p className="mt-2 max-w-xl text-muted">
              Read, discuss, and vote on suggestions from your community.
            </p>
          </div>
          <p
            aria-live="polite"
            className="text-sm font-medium tabular-nums text-muted"
          >
            {status === "loading"
              ? "Finding ideas…"
              : status === "error"
                ? "Ideas unavailable"
                : `${results.length} ${results.length === 1 ? "idea" : "ideas"}`}
          </p>
        </header>

        <div className="mt-7">
          <FilterBar
            query={query}
            category={category}
            sort={sort}
            onQuery={setQuery}
            onCategory={setCategory}
            onSort={setSort}
          />
        </div>

        {status === "loading" ? (
          <ul
            aria-hidden
            className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }, (_, i) => (
              <li
                key={i}
                className="h-52 animate-pulse rounded-xl border border-line bg-surface motion-reduce:animate-none"
              />
            ))}
          </ul>
        ) : status === "error" ? (
          <p role="alert" className="py-16 text-center text-sm text-red-700">
            Could not load ideas. Refresh the page to try again.
          </p>
        ) : results.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-xl font-semibold tracking-tight">
              No ideas match your search.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-3 text-sm font-medium text-blue-strong underline underline-offset-4"
            >
              Clear search and category
            </button>
          </div>
        ) : (
          <ul
            key={`${category}-${sort}`}
            className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visible.map((idea, i) => (
              <li
                key={idea.id}
                className="rise"
                style={{ animationDelay: `${(i % PAGE_SIZE) * 40}ms` }}
              >
                <IdeaCard idea={idea} />
              </li>
            ))}
          </ul>
        )}

        {results.length > visible.length && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setLimit((n) => n + PAGE_SIZE)}
              className="rounded-lg border border-line bg-white px-5 py-3 text-sm font-medium transition-colors hover:border-ink/30"
            >
              Show more ideas
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
