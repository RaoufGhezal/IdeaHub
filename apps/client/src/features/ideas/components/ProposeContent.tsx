"use client";

import { useState } from "react";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";
import { ProposeForm } from "./ProposeForm";

function Submitted({ onAnother }: { onAnother: () => void }) {
  return (
    <section
      aria-labelledby="submitted-title"
      className="mx-auto max-w-md rounded-2xl border border-line bg-white px-6 py-12 text-center sm:px-10"
    >
      <span
        aria-hidden
        className="mx-auto flex size-14 items-center justify-center rounded-full bg-green-50 text-green-700"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-7 fill-none stroke-current stroke-2"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>
      <h1
        id="submitted-title"
        className="mt-5 text-2xl font-semibold tracking-tight"
      >
        Idea submitted
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        It’s now pending review. Once an admin approves it, it appears in
        Explore. You can follow its status or edit it any time.
      </p>
      <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Link
          href="/my-ideas"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-strong px-5 text-sm font-medium text-white transition-colors hover:bg-blue"
        >
          View my ideas
        </Link>
        <button
          type="button"
          onClick={onAnother}
          className="h-10 rounded-lg border border-line px-5 text-sm font-medium transition-colors hover:border-ink/30"
        >
          Propose another
        </button>
      </div>
    </section>
  );
}

export function ProposeContent() {
  const { ready } = useRequireAuth();
  const [submitted, setSubmitted] = useState(false);
  const [formKey, setFormKey] = useState(0);

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-28 sm:px-8 lg:px-10">
        {!ready ? (
          <p role="status" className="pt-8 text-sm text-muted">
            Loading…
          </p>
        ) : submitted ? (
          <div className="pt-8">
            <Submitted
              onAnother={() => {
                setFormKey((key) => key + 1);
                setSubmitted(false);
              }}
            />
          </div>
        ) : (
          <>
            <header className="mb-8 max-w-2xl">
              <p className="eyebrow">Add to the conversation</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Propose an idea
              </h1>
              <p className="mt-2 text-muted">
                Share something you’d like to see happen. The community can vote
                and discuss it once it’s approved.
              </p>
            </header>
            <ProposeForm key={formKey} onSuccess={() => setSubmitted(true)} />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
