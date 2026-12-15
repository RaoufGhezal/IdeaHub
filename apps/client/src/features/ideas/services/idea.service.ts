import type {
  CategoryFilter,
  Idea,
  IdeaComment,
  SortOption,
} from "@/features/ideas/types/idea";
import { api } from "@/lib/api";

interface Page<T> {
  content: T[];
  totalElements: number;
}

interface ApiIdea {
  id: string;
  title: string;
  description: string;
  category: Idea["category"];
  authorUsername: string;
  status: string;
  isFeatured: boolean;
  voteCount: number;
  commentCount: number;
  createdAt: string;
}

interface ApiComment {
  id: string;
  content: string;
  authorId: string;
  authorUsername: string;
  createdAt: string;
  updatedAt: string;
}

const mapIdea = (idea: ApiIdea): Idea => ({
  id: idea.id,
  title: idea.title,
  description: idea.description,
  category: idea.category,
  author: idea.authorUsername,
  status: idea.status.toLowerCase() as Idea["status"],
  isFeatured: idea.isFeatured,
  votesCount: idea.voteCount,
  commentsCount: idea.commentCount,
  createdAt: idea.createdAt,
});

export async function getIdeas(
  params: {
    search?: string;
    category?: string;
    sort?: SortOption;
    page?: number;
    size?: number;
  } = {},
) {
  const { data } = await api.get<Page<ApiIdea>>("/api/ideas", { params });
  return { ...data, content: data.content.map(mapIdea) };
}

export async function getIdea(id: string) {
  const { data } = await api.get<ApiIdea>(`/api/ideas/${id}`);
  return mapIdea(data);
}

export async function getComments(id: string): Promise<IdeaComment[]> {
  const { data } = await api.get<ApiComment[]>(`/api/ideas/${id}/comments`);
  return data;
}

export async function addComment(id: string, content: string) {
  const { data } = await api.post<ApiComment>(`/api/ideas/${id}/comments`, {
    content,
  });
  return data;
}

export async function updateComment(id: string, content: string) {
  const { data } = await api.patch<ApiComment>(`/api/comments/${id}`, {
    content,
  });
  return data;
}

export async function deleteComment(id: string) {
  await api.delete(`/api/comments/${id}`);
}

export async function getHasVoted(id: string) {
  const { data } = await api.get<boolean>(`/api/ideas/${id}/votes/me`);
  return data;
}

export async function addVote(id: string) {
  await api.post(`/api/ideas/${id}/votes`);
}

export async function removeVote(id: string) {
  await api.delete(`/api/ideas/${id}/votes/me`);
}

const engagement = (idea: Idea) => idea.votesCount + idea.commentsCount * 2;
const newestFirst = (a: Idea, b: Idea) =>
  Date.parse(b.createdAt) - Date.parse(a.createdAt);
const bestFirst = (a: Idea, b: Idea) =>
  engagement(b) - engagement(a) || newestFirst(a, b);

/** show featured ideas first, then popular ones */
export function getHeroIdeas(publicIdeas: Idea[], count = 6): Idea[] {
  const featured = publicIdeas.filter((i) => i.isFeatured).sort(bestFirst);
  const others = publicIdeas.filter((i) => !i.isFeatured).sort(bestFirst);
  return [...featured, ...others].slice(0, count);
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
