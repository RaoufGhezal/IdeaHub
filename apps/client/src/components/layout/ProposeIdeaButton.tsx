"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";

const DEFAULT_CLASS =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-strong px-4 text-sm font-semibold text-white transition-colors hover:bg-blue";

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
