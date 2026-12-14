"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

export function ProposeIdeaButton() {
  const { user, loading } = useAuth();
  if (loading || !user) return null;

  return (
    <Link
      href="#join"
      className="inline-block rounded-md bg-blue-strong px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-blue"
    >
      Propose an Idea
    </Link>
  );
}
