"use client";

import { useAuth } from "@/lib/auth/AuthProvider";

export default function EmployeePage() {
  const { user } = useAuth();
  const firstName = user?.name.split(" ")[0] ?? "there";

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="text-xl font-semibold tracking-tight text-fg">
        Hi, {firstName}
      </h1>
      <p className="text-sm text-muted">
        Employee dashboard will be built in Phase 6.
      </p>
    </div>
  );
}
