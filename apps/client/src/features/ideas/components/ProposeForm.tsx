"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { TextAreaField } from "@/components/ui/Fields";
import { AuthInput } from "@/features/auth/components/AuthInputs";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { CATEGORIES } from "@/features/ideas/types/idea";
import { errorMessage } from "@/lib/error-message";
import { createIdea } from "../services/propose.service";

const TITLE_MIN = 5;
const TITLE_MAX = 100;
const DESCRIPTION_MIN = 20;
const DESCRIPTION_MAX = 1000;

export function ProposeForm({ onSuccess }: { onSuccess: () => void }) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const dirty = Boolean(title || category || description);
  const authorName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username
    : "";

  const titleError =
    attempted && title.trim().length < TITLE_MIN
      ? `Use at least ${TITLE_MIN} characters.`
      : undefined;
  const categoryError =
    attempted && !category ? "Choose a category." : undefined;
  const descriptionError =
    attempted && description.trim().length < DESCRIPTION_MIN
      ? `Write at least ${DESCRIPTION_MIN} characters so people can understand it.`
      : undefined;

  useEffect(() => {
    if (!dirty || submitting) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, submitting]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setAttempted(true);
    if (
      title.trim().length < TITLE_MIN ||
      !category ||
      description.trim().length < DESCRIPTION_MIN
    )
      return;

    setSubmitting(true);
    setError("");
    try {
      await createIdea({
        title: title.trim(),
        description: description.trim(),
        category,
      });
      onSuccess();
    } catch (cause) {
      setError(errorMessage(cause, "Could not submit your idea. Try again."));
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
      <form
        onSubmit={submit}
        noValidate
        className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_16px_36px_-32px_rgba(28,39,56,0.35)]"
      >
        <div className="space-y-6 p-6 sm:p-8">
          <AuthInput
            label="Title"
            name="title"
            placeholder="A short, clear name for your idea"
            maxLength={TITLE_MAX}
            autoFocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            error={titleError}
            labelAction={
              <span className="text-[13px] tabular-nums text-muted">
                {title.length}/{TITLE_MAX}
              </span>
            }
          />

          <div>
            <p id="category-label" className="mb-2 text-sm font-medium">
              Category
            </p>
            <div
              role="radiogroup"
              aria-labelledby="category-label"
              className="flex flex-wrap gap-2"
            >
              {CATEGORIES.map((option) => {
                const selected = category === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setCategory(option)}
                    className={`h-10 rounded-lg border px-4 text-sm font-medium transition-colors ${selected ? "border-blue-strong/30 bg-blue-soft text-blue-strong" : "border-line bg-surface text-ink/75 hover:border-ink/30 hover:text-ink"}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {categoryError && (
              <p role="alert" className="mt-1.5 text-[13px] text-red-700">
                {categoryError}
              </p>
            )}
          </div>

          <TextAreaField
            label="Description"
            name="description"
            rows={8}
            maxLength={DESCRIPTION_MAX}
            placeholder="What is it, who is it for, and why does it matter?"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            error={descriptionError}
          />
        </div>

        {error && (
          <p
            role="alert"
            className="border-t border-line bg-red-50 px-6 py-3 text-sm text-red-700 sm:px-8"
          >
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/60 px-6 py-4 sm:px-8">
          <p className="max-w-[16rem] text-[13px] leading-snug text-muted">
            An admin reviews every idea before it appears publicly.
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 rounded-lg bg-blue-strong px-5 text-sm font-medium text-white transition-colors hover:bg-blue disabled:cursor-wait disabled:opacity-60"
            >
              {submitting ? "Submitting…" : "Submit for review"}
            </button>
          </div>
        </div>
      </form>

      <aside className="hidden lg:block">
        <div className="sticky top-24 space-y-6">
          <div>
            <p className="mb-2 text-sm font-medium text-muted">Preview</p>
            <article className="flex flex-col rounded-xl border border-line bg-surface p-5">
              <p className="text-[13px] font-medium text-blue-strong">
                {category || "Category"}
              </p>
              <h3
                className={`mt-3 text-xl font-semibold leading-snug tracking-tight ${title ? "" : "text-muted/60"}`}
              >
                {title.trim() || "Your idea’s title"}
              </h3>
              <p
                className={`mt-2 line-clamp-3 text-sm leading-relaxed ${description ? "text-muted" : "text-muted/60"}`}
              >
                {description.trim() ||
                  "A few sentences that explain your idea will appear here."}
              </p>
              <p className="mt-5 flex items-center gap-2 text-[13px] font-medium">
                <Avatar name={authorName} src={user?.avatar} size={28} />
                <span className="truncate">{authorName}</span>
              </p>
            </article>
          </div>

          <div>
            <p className="text-sm font-medium">What makes a good idea</p>
            <ul className="mt-2 space-y-2 text-sm leading-relaxed text-muted">
              <li>Lead with the outcome, not the technology.</li>
              <li>Say who benefits and how.</li>
              <li>Keep it to one idea so people can vote on it clearly.</li>
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
