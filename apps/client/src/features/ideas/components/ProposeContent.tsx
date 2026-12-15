"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useAuth } from "@/features/auth/hooks/useAuth";

/** Signed-out visitors are sent to login and returned here afterwards. */
export function ProposeContent() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=%2Fpropose");
  }, [loading, user, router]);

  return (
    <>
      <Navbar />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-20 pt-28">
        {loading || !user ? (
          <p role="status" className="text-sm text-muted">
            Loading…
          </p>
        ) : (
          <section aria-labelledby="propose-title">
            <h1
              id="propose-title"
              className="text-4xl font-semibold tracking-tight sm:text-5xl"
            >
              Propose an idea
            </h1>
            <p className="mt-4 max-w-lg leading-relaxed text-muted">
              The submission form is coming soon. Every idea is reviewed by an
              admin before it appears publicly. Until then, see what the
              community is sharing.
            </p>
            <Link
              href="/#explore"
              className="mt-8 inline-flex min-h-11 items-center rounded-lg bg-blue-strong px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-blue"
            >
              Explore ideas
            </Link>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
