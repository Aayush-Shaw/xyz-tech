"use client";

import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";

type Props = ComponentProps<"textarea"> & {
  label: string;
  labelRight?: ReactNode;
  error?: string;
};

export function Textarea({
  label,
  labelRight,
  error,
  id,
  rows = 4,
  className = "",
  ...rest
}: Props) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={textareaId} className="text-sm font-medium text-fg">
          {label}
        </label>
        {labelRight}
      </div>
      <textarea
        id={textareaId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`w-full rounded-md border bg-raised px-3 py-2.5 text-base text-fg placeholder:text-faint transition-colors focus:outline-hidden focus:ring-2 ${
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
