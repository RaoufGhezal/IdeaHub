"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

const TABS = [
  { href: "/profile", label: "Profile" },
  { href: "/my-ideas", label: "My ideas" },
];

export function AccountShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 pb-20 pt-28 sm:px-8 lg:px-10">
        <header>
          <p className="eyebrow">Your space</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-muted">{description}</p>
        </header>

        <nav
          aria-label="Account"
          className="mt-7 flex gap-6 border-b border-line"
        >
          {TABS.map((tab) => {
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-3 text-sm font-semibold transition-colors ${active ? "text-blue-strong" : "text-muted hover:text-ink"}`}
              >
                {tab.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-px h-0.5 bg-blue-strong" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6">{children}</div>
      </main>
      <Footer />
    </>
  );
}

export function PanelSkeleton({ className = "h-96" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`animate-pulse rounded-2xl border border-line bg-surface motion-reduce:animate-none ${className}`}
    />
  );
}
