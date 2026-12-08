"use client";

import { useId } from "react";
import type { ComponentProps } from "react";

import { ChevronDown } from "lucide-react";

type Props = ComponentProps<"select"> & {
  label: string;
  error?: string;
};

export function Select({
  label,
  error,
  id,
  className = "",
  children,
  ...rest
}: Props) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium text-fg">
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`h-11 md:h-10 w-full appearance-none rounded-md border bg-raised pl-3 pr-9 text-base text-fg transition-colors focus:outline-hidden focus:ring-2 ${
            error
              ? "border-danger focus:border-danger focus:ring-danger/50"
              : "border-line-strong focus:border-brand focus:ring-brand/50"
          } ${className}`}
          {...rest}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </div>
      {error ? (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
