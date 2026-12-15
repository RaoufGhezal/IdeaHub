"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";

const DEFAULT_CLASS =
  "inline-flex items-center justify-center rounded-lg bg-blue-strong px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue";

/**
 * Always visible. Signed-out visitors go to login and come back to /propose
 * afterwards (they can switch to "Create an account" from there).
 */
export function ProposeIdeaButton({
  className = DEFAULT_CLASS,
  children = "Propose an idea",
  onClick,
}: {
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  const { user } = useAuth();
  const href = user ? "/propose" : "/login?next=%2Fpropose";

  return (
    <Link href={href} onClick={onClick} className={className}>
      {children}
    </Link>
  );
}
