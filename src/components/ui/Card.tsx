import type { ReactNode } from "react";

type Props = {
  className?: string;
  children: ReactNode;
};

export function Card({ className = "", children }: Props) {
  return (
    <div className={`rounded-lg border border-line bg-surface p-4 ${className}`}>
      {children}
    </div>
  );
}
