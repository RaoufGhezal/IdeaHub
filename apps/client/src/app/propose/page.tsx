import type { Metadata } from "next";
import { ProposeContent } from "@/features/ideas/components/ProposeContent";

export const metadata: Metadata = {
  title: "Propose an idea | IdeaHub",
};

export default function ProposePage() {
  return <ProposeContent />;
}
