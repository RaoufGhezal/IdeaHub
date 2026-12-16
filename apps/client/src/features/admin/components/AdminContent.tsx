"use client";

import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";
import { AdminDashboard } from "./AdminDashboard";

export function AdminContent() {
  const { user, ready } = useRequireAuth();
  const isAdmin = ready && user?.role.toLowerCase() === "admin";

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 pb-16 pt-28 sm:px-8 lg:px-10">
        {!ready ? (
          <p role="status" className="pt-8 text-sm text-muted">
            Loading…
          </p>
        ) : !isAdmin ? (
          <section className="mx-auto max-w-md pt-16 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
              Admins only
            </h1>
            <p className="mt-2 text-sm text-muted">
              You don’t have access to the admin dashboard.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-11 items-center rounded-lg bg-blue-strong px-5 text-sm font-semibold text-white transition-colors hover:bg-blue"
            >
              Back to home
            </Link>
          </section>
        ) : (
          <>
            <header className="mb-6">
              <p className="eyebrow">Community moderation</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Review queue
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                Approve, reject and feature what the community proposes.
              </p>
            </header>
            <AdminDashboard />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
