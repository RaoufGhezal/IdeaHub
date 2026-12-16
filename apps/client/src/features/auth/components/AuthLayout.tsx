import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  footer?: ReactNode;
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
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Link
          href="/"
          aria-label="IdeaHub home"
          className="rounded focus-visible:outline-offset-4"
        >
          <Logo />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium text-muted transition-colors hover:text-ink"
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

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 pb-12 pt-3 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(25rem,0.95fr)] lg:gap-16 lg:px-8 lg:py-12">
        <section className="hidden max-w-xl lg:block">
          <p className="eyebrow">A community idea board</p>
          <h2 className="mt-5 max-w-[11ch] font-hero text-5xl font-normal leading-[1.02] tracking-tight text-balance xl:text-6xl">
            Put your idea on the table.
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            Share a proposal, get feedback, and see how the community responds.
          </p>
          <ol className="mt-10 max-w-md divide-y divide-line border-y border-line">
            {[
              ["01", "Put your idea into words"],
              ["02", "Get feedback from the community"],
              ["03", "Support ideas worth moving forward"],
            ].map(([number, label]) => (
              <li
                key={number}
                className="flex items-center gap-4 py-3.5 text-sm font-medium"
              >
                <span className="font-mono text-xs text-blue-strong">
                  {number}
                </span>
                {label}
              </li>
            ))}
          </ol>
        </section>

        <div className="mx-auto w-full max-w-xl">
          <div
            className={`w-full rounded-2xl border border-line bg-surface p-6 sm:p-9 ${size === "lg" ? "max-w-xl" : "max-w-md"} mx-auto`}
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
            <p className="mt-5 text-center text-sm text-muted">{footer}</p>
          )}
        </div>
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
