"use client";

import {
  useId,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

const base =
  "w-full rounded-lg border bg-surface text-sm outline-none transition placeholder:text-muted/70 focus:ring-4";
const tone = (error?: string) =>
  error
    ? "border-red-400 focus:border-red-500 focus:ring-red-100"
    : "border-line hover:border-ink/25 focus:border-blue focus:ring-blue/15";

function Meta({
  id,
  error,
  hint,
  counter,
}: {
  id: string;
  error?: string;
  hint?: string;
  counter?: string;
}) {
  if (!error && !hint && !counter) return null;
  return (
    <div className="mt-1.5 flex items-start justify-between gap-3 text-[13px]">
      <p id={id} className={error ? "text-red-700" : "text-muted"}>
        {error ?? hint}
      </p>
      {counter && (
        <span className="shrink-0 tabular-nums text-muted">{counter}</span>
      )}
    </div>
  );
}

type TextAreaFieldProps = {
  label: string;
  value: string;
  error?: string;
  hint?: string;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value">;

export function TextAreaField({
  label,
  value,
  error,
  hint,
  maxLength,
  rows = 4,
  className = "",
  ...props
}: TextAreaFieldProps) {
  const id = useId();
  const metaId = `${id}-meta`;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        rows={rows}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint || maxLength ? metaId : undefined}
        className={`${base} ${tone(error)} resize-y px-3.5 py-3 leading-relaxed ${className}`}
        {...props}
      />
      <Meta
        id={metaId}
        error={error}
        hint={hint}
        counter={maxLength ? `${value.length}/${maxLength}` : undefined}
      />
    </div>
  );
}

type SelectFieldProps = {
  label: string;
  error?: string;
  children: ReactNode;
} & SelectHTMLAttributes<HTMLSelectElement>;

export function SelectField({
  label,
  error,
  children,
  className = "",
  ...props
}: SelectFieldProps) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          className={`${base} ${tone(error)} h-11 appearance-none pl-3.5 pr-10 ${className}`}
          {...props}
        >
          {children}
        </select>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 fill-none stroke-muted stroke-2"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {error && <p className="mt-1.5 text-[13px] text-red-700">{error}</p>}
    </div>
  );
}
