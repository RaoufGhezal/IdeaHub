import type { Category, Idea } from "@/types/idea";

export type SortOption = "popular" | "recent";
export type CategoryFilter = Category | "All";

const engagement = (idea: Idea) => idea.votesCount + idea.commentsCount * 2;
const newestFirst = (a: Idea, b: Idea) =>
  Date.parse(b.createdAt) - Date.parse(a.createdAt);
const bestFirst = (a: Idea, b: Idea) =>
  engagement(b) - engagement(a) || newestFirst(a, b);

/** show approved ideas */
export const getPublicIdeas = (all: Idea[]) =>
  all.filter((i) => i.status === "approved");

/** show featured ideas first, then popular ones */
export function getHeroIdeas(publicIdeas: Idea[], count = 6): Idea[] {
  const featured = publicIdeas.filter((i) => i.isFeatured).sort(bestFirst);
  const others = publicIdeas.filter((i) => !i.isFeatured).sort(bestFirst);
  return [...featured, ...others].slice(0, count);
}

/** show unseen featured ideas first */
export function getFeaturedIdeas(
  publicIdeas: Idea[],
  shownIds: Set<string>,
  count = 4,
): Idea[] {
  const featured = publicIdeas.filter((i) => i.isFeatured).sort(newestFirst);
  const unseen = featured.filter((i) => !shownIds.has(i.id));
  const seen = featured.filter((i) => shownIds.has(i.id));
  return [...unseen, ...seen].slice(0, count);
}

export function filterIdeas(
  list: Idea[],
  {
    query,
    category,
    sort,
  }: { query: string; category: CategoryFilter; sort: SortOption },
): Idea[] {
  const q = query.trim().toLowerCase();
  return list
    .filter((i) => category === "All" || i.category === category)
    .filter(
      (i) => !q || `${i.title} ${i.description}`.toLowerCase().includes(q),
    )
    .sort(
      sort === "popular" ? (a, b) => b.votesCount - a.votesCount : newestFirst,
    );
}
