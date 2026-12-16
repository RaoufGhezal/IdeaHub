"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { AuthUser } from "@/features/auth/types/auth";

interface UserMenuProps {
  user: AuthUser;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const ICONS = {
  profile:
    "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  ideas:
    "M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2Z",
  admin: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
};

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-[18px] shrink-0 fill-none stroke-current stroke-[1.8]"
    >
      <path d={path} />
    </svg>
  );
}

function LinkItem({
  href,
  icon,
  label,
  onClick,
}: {
  href: string;
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-paper"
    >
      <Icon path={icon} />
      {label}
    </Link>
  );
}

export function UserMenu({ user, open, onToggle, onClose }: UserMenuProps) {
  const { logout } = useAuth();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username;
  const isAdmin = user.role.toLowerCase() === "admin";

  const signOut = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setError("");
    try {
      await logout();
      onClose();
      router.replace("/");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not log out. Try again.",
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div data-navbar-dismiss-boundary className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${name}`}
        className={`rounded-full ring-2 transition ${open ? "ring-blue" : "ring-transparent hover:ring-current/20"}`}
      >
        <Avatar name={name} src={user.avatar} size={36} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Account"
          className="pop-in absolute right-0 top-12 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-white p-2 text-ink shadow-[0_24px_60px_-20px_rgba(15,23,42,0.35)]"
        >
          <div className="flex items-center gap-3 px-3 py-3">
            <Avatar name={name} src={user.avatar} size={44} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{name}</p>
              <p className="truncate text-[13px] text-muted">{user.email}</p>
            </div>
          </div>

          <div className="my-1 border-t border-line" />
          <div className="space-y-0.5 py-1">
            <LinkItem
              href="/profile"
              icon={ICONS.profile}
              label="Profile"
              onClick={onClose}
            />
            <LinkItem
              href="/my-ideas"
              icon={ICONS.ideas}
              label="My ideas"
              onClick={onClose}
            />
            {isAdmin && (
              <LinkItem
                href="/admin"
                icon={ICONS.admin}
                label="Admin dashboard"
                onClick={onClose}
              />
            )}
          </div>

          {error && (
            <p
              role="alert"
              className="mx-1 mb-1 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <div className="my-1 border-t border-line" />
          <button
            type="button"
            role="menuitem"
            onClick={signOut}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-paper disabled:cursor-wait disabled:opacity-60"
          >
            <Icon path={ICONS.logout} />
            {loggingOut ? "Logging out…" : "Log out"}
          </button>
        </div>
      )}
    </div>
  );
}
