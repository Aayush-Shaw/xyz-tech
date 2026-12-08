"use client";

import { useId } from "react";
import type { ComponentProps } from "react";

type Props = ComponentProps<"input"> & {
  label: string;
  error?: string;
};

export function Input({
  label,
  error,
  id,
  className = "",
  ...rest
}: Props) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-fg">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`h-11 md:h-10 w-full rounded-md border bg-raised px-3 text-base text-fg placeholder:text-faint transition-colors focus:outline-hidden focus:ring-2 ${
          error
            ? "border-danger focus:border-danger focus:ring-danger/50"
            : "border-line-strong focus:border-brand focus:ring-brand/50"
        } ${className}`}
        {...rest}
      />
      {error ? (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
