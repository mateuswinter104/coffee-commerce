"use client";

import { useId } from "react";
import { input } from "@/lib/ui";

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
        className={`${input} mt-2 ${
          hasError ? "border-notice-foreground/60 focus:border-notice-foreground" : ""
        }`}
      />
      {hasError ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-notice-foreground">
          {errors?.[0]}
        </p>
      ) : hint ? (
        <p className="mt-2 text-xs text-subtle">{hint}</p>
      ) : null}
    </div>
  );
}
