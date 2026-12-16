export type NotificationType =
  "NEW_COMMENT" | "IDEA_APPROVED" | "IDEA_REJECTED" | "NEW_IDEA" | "NEW_VOTE";

export interface Notification {
  id: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  link: string | null;
}
