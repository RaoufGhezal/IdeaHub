import { api } from "@/lib/api";
import type { Notification } from "@/features/notifications/types/notification";

export async function getNotifications() {
  const { data } = await api.get<Notification[]>("/api/notifications");
  return data;
}

export async function markNotificationAsRead(id: string) {
  const { data } = await api.patch<Notification>(
    `/api/notifications/${id}/read`,
  );
  return data;
}

export async function markAllNotificationsAsRead() {
  await api.patch<number>("/api/notifications/read-all");
}
