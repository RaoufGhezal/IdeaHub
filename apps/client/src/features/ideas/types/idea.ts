export const CATEGORIES = ["cat1", "cat2", "cat3"] as const;

export type Category = (typeof CATEGORIES)[number];
export type SortOption = "popular" | "recent";
export type CategoryFilter = Category | "All";

export type IdeaStatus = "pending" | "approved" | "rejected" | "archived";

export interface Idea {
  id: string;
  title: string;
  description: string;
  category: Category;
  author: string;
  authorAvatar: string | null;
  status: IdeaStatus;
  rejectionReason?: string | null;
  isFeatured: boolean;
  votesCount: number;
  commentsCount: number;
  createdAt: string;
}

export interface IdeaComment {
  id: string;
  content: string;
  authorId: string;
  authorUsername: string;
  authorAvatar: string | null;
  createdAt: string;
  updatedAt: string;
}
