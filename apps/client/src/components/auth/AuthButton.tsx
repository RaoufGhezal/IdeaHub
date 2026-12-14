"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { openAuth, type AuthMode } from "./open-auth";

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
    <button type="button" onClick={() => openAuth(mode)} className={className}>
      {children}
    </button>
  );
}
