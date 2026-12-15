import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  footer?: ReactNode;
  /** `lg` gives longer forms (register) room for two-column rows. */
  size?: "md" | "lg";
  children: ReactNode;
}

export function AuthLayout({
  title,
  subtitle,
  footer,
  size = "md",
  children,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-svh flex-1 flex-col bg-paper">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link
          href="/"
          className="-ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium text-muted transition-colors hover:bg-white hover:text-ink"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-4 fill-none stroke-current stroke-2"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back to home
        </Link>
      </div>

      <main className="flex flex-1 flex-col items-center px-4 pb-12 pt-2 sm:justify-center sm:px-6 sm:pb-20 sm:pt-0">
        <Link
          href="/"
          aria-label="IdeaHub home"
          className="mb-6 rounded focus-visible:outline-offset-4"
        >
          <Logo />
        </Link>

        <div
          className={`w-full rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04),0_12px_32px_-16px_rgba(17,24,39,0.12)] sm:p-9 ${size === "lg" ? "max-w-xl" : "max-w-md"}`}
        >
          <header className="text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {subtitle}
            </p>
          </header>

          <div className="mt-8">{children}</div>
        </div>

        {footer && (
          <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        )}
      </main>
    </div>
  );
}

export function AuthDivider({ label }: { label: string }) {
  return (
    <div className="my-6 flex items-center gap-3 text-[13px] text-muted">
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
      <span>{label}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </div>
  );
}
