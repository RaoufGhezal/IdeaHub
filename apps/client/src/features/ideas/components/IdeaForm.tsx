"use client";

import { useState, type FormEvent } from "react";
import { SelectField, TextAreaField } from "@/components/ui/Fields";
import { AuthInput } from "@/features/auth/components/AuthInputs";
import { CATEGORIES } from "@/features/ideas/types/idea";
import { errorMessage } from "@/lib/error-message";

export interface IdeaFormValues {
  title: string;
  description: string;
  category: string;
}

const TITLE_MAX = 100;
const DESCRIPTION_MAX = 1000;

interface IdeaFormProps {
  initial: IdeaFormValues;
  submitLabel: string;
  onSubmit: (values: IdeaFormValues) => Promise<void>;
  onCancel: () => void;
}

export function IdeaForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: IdeaFormProps) {
  const [values, setValues] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const title = values.title.trim();
  const description = values.description.trim();
  const changed =
    title !== initial.title.trim() ||
    description !== initial.description.trim() ||
    values.category !== initial.category;
  const valid = title.length > 0 && description.length > 0;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting || !valid || !changed) return;
    setSubmitting(true);
    setError("");
    try {
      await onSubmit({ title, description, category: values.category });
    } catch (cause) {
      setError(errorMessage(cause, "Could not save the idea. Try again."));
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <AuthInput
        label="Title"
        name="title"
        maxLength={TITLE_MAX}
        required
        autoFocus
        value={values.title}
        onChange={(event) =>
          setValues((current) => ({ ...current, title: event.target.value }))
        }
      />
      <SelectField
        label="Category"
        name="category"
        value={values.category}
        onChange={(event) =>
          setValues((current) => ({ ...current, category: event.target.value }))
        }
      >
        {CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </SelectField>
      <TextAreaField
        label="Description"
        name="description"
        rows={6}
        maxLength={DESCRIPTION_MAX}
        required
        value={values.description}
        onChange={(event) =>
          setValues((current) => ({
            ...current,
            description: event.target.value,
          }))
        }
      />

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="h-10 rounded-lg px-4 text-sm font-medium text-muted transition-colors hover:text-ink disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting || !valid || !changed}
          className="h-10 rounded-lg bg-blue-strong px-5 text-sm font-medium text-white transition-colors hover:bg-blue disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
