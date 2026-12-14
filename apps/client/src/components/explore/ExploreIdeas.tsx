"use client";

import { useMemo, useState } from "react";
import { IdeaCard } from "@/components/ideas/IdeaCard";
import { ProposeIdeaButton } from "@/components/layout/ProposeIdeaButton";
import { Reveal } from "@/components/ui/Reveal";
import { filterIdeas, type CategoryFilter, type SortOption } from "@/lib/ideas";
import type { Idea } from "@/types/idea";
import { FilterBar } from "./FilterBar";

const PAGE_SIZE = 9;

export function ExploreIdeas({ ideas }: { ideas: Idea[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [sort, setSort] = useState<SortOption>("popular");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const results = useMemo(
    () => filterIdeas(ideas, { query, category, sort }),
    [ideas, query, category, sort],
  );
  const visible = results.slice(0, limit);

  const reset = () => {
    setQuery("");
    setCategory("All");
  };

  return (
    <section
      id="explore"
      aria-labelledby="explore-title"
      className="py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="explore-title"
              className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-none"
            >
              Explore Ideas
            </h2>
            <p className="mt-3 text-muted">
              Find inspiration and discover what the community is creating.
            </p>
          </div>
          <div>
            <ProposeIdeaButton />
          </div>
        </Reveal>

        <FilterBar
          query={query}
          category={category}
          sort={sort}
          onQuery={setQuery}
          onCategory={setCategory}
          onSort={setSort}
        />

        <p aria-live="polite" className="sr-only">
          {results.length} ideas found
        </p>

        {results.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-display text-3xl">No ideas match yet.</p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 text-sm font-bold text-blue-strong underline underline-offset-4"
            >
              Clear search and category
            </button>
          </div>
        ) : (
          <ul
            key={`${category}-${sort}`}
            className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visible.map((idea, i) => (
              <li
                key={idea.id}
                className="rise"
                style={{ animationDelay: `${(i % PAGE_SIZE) * 50}ms` }}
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
              className="rounded-md border border-line bg-white px-5 py-3 text-sm font-bold transition-colors hover:border-blue hover:text-blue-strong"
            >
              Show more ideas
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
