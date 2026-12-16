import type { Metadata } from "next";
import { AdminContent } from "@/features/admin/components/AdminContent";

export const metadata: Metadata = {
  title: "Admin dashboard | IdeaHub",
};

export default function AdminPage() {
  return <AdminContent />;
}
