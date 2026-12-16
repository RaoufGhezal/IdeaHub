import type { Metadata } from "next";
import { ProfileContent } from "@/features/profile/components/ProfileContent";

export const metadata: Metadata = {
  title: "Profile | IdeaHub",
};

export default function ProfilePage() {
  return <ProfileContent />;
}
