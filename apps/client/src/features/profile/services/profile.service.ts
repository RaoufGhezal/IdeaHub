import type { Idea } from "@/features/ideas/types/idea";
import { api } from "@/lib/api";

interface Page<T> {
  content: T[];
}

interface ApiIdea {
  id: string;
  title: string;
  description: string;
  category: Idea["category"];
  authorUsername: string;
  authorAvatar: string | null;
  status: string;
  rejectionReason: string | null;
  isFeatured: boolean;
  voteCount: number;
  commentCount: number;
  createdAt: string;
}

const mapIdea = (idea: ApiIdea): Idea => ({
  id: idea.id,
  title: idea.title,
  description: idea.description,
  category: idea.category,
  author: idea.authorUsername,
  authorAvatar: idea.authorAvatar,
  status: idea.status.toLowerCase() as Idea["status"],
  rejectionReason: idea.rejectionReason,
  isFeatured: idea.isFeatured,
  votesCount: idea.voteCount,
  commentsCount: idea.commentCount,
  createdAt: idea.createdAt,
});

export interface Profile {
  id: string;
  username: string;
  firstName?: string | null;
  lastName?: string | null;
  email: string;
  avatar?: string | null;
  bio?: string | null;
}

export interface UpdateProfileInput {
  username: string;
  firstName: string;
  lastName: string;
  bio: string;
}

export interface IdeaInput {
  title: string;
  description: string;
  category: string;
}

export async function getProfile(): Promise<Profile> {
  const { data } = await api.get<Profile>("/api/users/me");
  return data;
}

export async function updateProfile(
  input: UpdateProfileInput,
): Promise<Profile> {
  const { data } = await api.patch<Profile>("/api/users/me", input);
  return data;
}

export async function uploadAvatar(file: File): Promise<Profile> {
  const body = new FormData();
  body.append("file", file);
  const { data } = await api.post<Profile>("/api/users/me/avatar", body);
  return data;
}

export async function removeAvatar(): Promise<void> {
  await api.delete("/api/users/me/avatar");
}

export async function getMyIdeas(): Promise<Idea[]> {
  const { data } = await api.get<Page<ApiIdea>>("/api/ideas/me", {
    params: { size: 100 },
  });
  return data.content.map(mapIdea);
}

export async function updateIdea(id: string, input: IdeaInput): Promise<Idea> {
  const { data } = await api.patch<ApiIdea>(`/api/ideas/${id}`, input);
  return mapIdea(data);
}

export async function deleteIdea(id: string): Promise<void> {
  await api.delete(`/api/ideas/${id}`);
}
