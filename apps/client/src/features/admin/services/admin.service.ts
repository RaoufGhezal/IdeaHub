import type { Idea } from "@/features/ideas/types/idea";
import { api } from "@/lib/api";

interface Page<T> {
  content: T[];
  totalPages: number;
}

interface ApiIdea {
  id: string;
  title: string;
  description: string;
  category: Idea["category"];
  status: string;
  isFeatured: boolean;
  rejectionReason: string | null;
  createdAt: string;
  authorUsername: string;
  authorAvatar: string | null;
  voteCount: number;
  commentCount: number;
}

export type IdeaStatus = Idea["status"];
export type AdminIdea = Omit<Idea, "status"> & { status: IdeaStatus };

const mapIdea = (idea: ApiIdea): AdminIdea => ({
  id: idea.id,
  title: idea.title,
  description: idea.description,
  category: idea.category,
  status: idea.status.toLowerCase() as IdeaStatus,
  isFeatured: idea.isFeatured,
  rejectionReason: idea.rejectionReason,
  createdAt: idea.createdAt,
  author: idea.authorUsername,
  authorAvatar: idea.authorAvatar,
  votesCount: idea.voteCount,
  commentsCount: idea.commentCount,
});

export async function getAllIdeas(): Promise<AdminIdea[]> {
  const ideas: AdminIdea[] = [];
  let page = 0;
  let totalPages = 1;

  while (page < totalPages) {
    const { data } = await api.get<Page<ApiIdea>>("/api/admin/ideas", {
      params: { page, size: 100 },
    });
    ideas.push(...data.content.map(mapIdea));
    totalPages = data.totalPages;
    page += 1;
  }

  return ideas;
}

export async function setIdeaStatus(
  id: string,
  status: IdeaStatus,
  reason?: string,
  previousStatus?: IdeaStatus,
): Promise<AdminIdea> {
  let response;
  switch (status) {
    case "approved":
      response = await api.patch<ApiIdea>(`/api/admin/ideas/${id}/approve`);
      break;
    case "rejected":
      response = await api.patch<ApiIdea>(`/api/admin/ideas/${id}/reject`, {
        reason,
      });
      break;
    case "archived":
      response = await api.patch<ApiIdea>(`/api/admin/ideas/${id}/archive`);
      break;
    case "pending":
      if (previousStatus === "approved") {
        response = await api.patch<ApiIdea>(`/api/admin/ideas/${id}/unpublish`);
      } else if (previousStatus === "archived") {
        response = await api.patch<ApiIdea>(`/api/admin/ideas/${id}/restore`);
      } else {
        throw new Error(
          "Only approved or archived ideas can be returned to pending.",
        );
      }
      break;
  }

  return mapIdea(response.data);
}

export async function setIdeaFeatured(
  id: string,
  featured: boolean,
): Promise<AdminIdea> {
  const response = featured
    ? await api.patch<ApiIdea>(`/api/admin/ideas/${id}/feature`)
    : await api.delete<ApiIdea>(`/api/admin/ideas/${id}/feature`);
  return mapIdea(response.data);
}
