"use client";

import { useId } from "react";

type AuthFieldProps = {
  label: string;
  name: string;
  type?: "text" | "email" | "password";
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  /** Erros de validação vindos do Laravel para este campo. */
  errors?: string[];
  hint?: string;
};

export function AuthField({
  label,
  name,
  type = "text",
  value,
  onChange,
  autoComplete,
  errors,
  hint,
}: AuthFieldProps) {
  const id = useId();
  const hasError = Boolean(errors?.length);

  return (
    <div>
      <label htmlFor={id} className="block text-sm text-muted">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${id}-error` : undefined}
        className={`mt-1.5 w-full rounded-xl border bg-surface px-3.5 py-2.5 text-foreground outline-none transition placeholder:text-subtle focus:ring-2 focus:ring-accent/40 ${
          hasError ? "border-notice-foreground/60" : "border-border"
        }`}
      />
      {hasError ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-notice-foreground">
          {errors?.[0]}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-subtle">{hint}</p>
      ) : null}
    </div>
  );
}
