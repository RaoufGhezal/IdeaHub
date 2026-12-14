export const CATEGORIES = [
  "Technology",
  "Education",
  "Events",
  "Community",
  "Innovation",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type IdeaStatus = "pending" | "approved" | "rejected" | "archived";

export interface Idea {
  id: string;
  title: string;
  description: string;
  category: Category;
  author: string;
  status: IdeaStatus;
  isFeatured: boolean;
  votesCount: number;
  commentsCount: number;
  /** ISO 8601 */
  createdAt: string;
}
