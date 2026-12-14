"use client";

import Link from "next/link";
import Image from "next/image";
import type { AuthUser } from "@/types/auth";

const LINKS = [
  { label: "Featured", href: "#featured" },
  { label: "Explore", href: "#explore" },
  { label: "About", href: "#about" },
];

interface UserMenuProps {
  user: AuthUser;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export function UserMenu({ user, open, onToggle, onClose }: UserMenuProps) {
  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username;
  const initials =
    `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}` ||
    user.username[0]?.toUpperCase() ||
    "?";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={`Account menu for ${name}`}
        className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-blue-soft text-sm font-bold text-blue-strong"
      >
        {user.avatar ? (
          <Image
            src={user.avatar}
            alt=""
            width={36}
            height={36}
            unoptimized
            className="size-full object-cover"
          />
        ) : (
          initials
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-lg border border-line bg-white text-ink shadow-xl">
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-sm font-bold">{name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <ul className="py-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={onClose}
                  className="block px-4 py-2.5 text-sm font-medium hover:bg-blue-soft"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
