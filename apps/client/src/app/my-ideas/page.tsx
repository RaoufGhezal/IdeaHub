import type { Metadata } from "next";
import { MyIdeasContent } from "@/features/profile/components/MyIdeasContent";

export const metadata: Metadata = {
  title: "My ideas | IdeaHub",
};

export default function MyIdeasPage() {
  return <MyIdeasContent />;
}
