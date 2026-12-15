"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { AuthMode } from "@/features/auth/types/auth";

interface AuthButtonProps {
  mode: AuthMode;
  signedInHref?: string;
  className?: string;
  children: ReactNode;
}

export function AuthButton({
  mode,
  signedInHref,
  className,
  children,
}: AuthButtonProps) {
  const { user } = useAuth();

  if (user) {
    return signedInHref ? (
      <Link href={signedInHref} className={className}>
        {children}
      </Link>
    ) : null;
  }

  return (
    <Link href={`/${mode}`} className={className}>
      {children}
    </Link>
  );
}
