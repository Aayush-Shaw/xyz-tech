"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

import { AppHeader } from "@/components/layout/AppHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { dashboardPathForRole, useAuth } from "@/lib/auth/AuthProvider";

export default function AppAreaLayout({ children }: { children: ReactNode }) {
  const { user, isReady } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const expectedPrefix = user ? dashboardPathForRole(user.role) : null;
  const isAuthorized = Boolean(
    isReady && user && expectedPrefix && pathname.startsWith(expectedPrefix),
  );

  useEffect(() => {
    if (!isReady) {
      return;
    }
    if (!user) {
      router.replace("/login");
      return;
    }
    if (expectedPrefix && !pathname.startsWith(expectedPrefix)) {
      router.replace(expectedPrefix);
    }
  }, [isReady, user, expectedPrefix, pathname, router]);

  if (!isAuthorized) {
    return (
      <div aria-busy="true" className="flex min-h-dvh flex-col bg-canvas">
        <div className="h-14 border-b border-line bg-surface">
          <div className="mx-auto flex h-full max-w-5xl items-center justify-between px-4 md:px-6">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="size-9 rounded-full" />
          </div>
        </div>
        <div className="mx-auto w-full max-w-5xl flex-1 space-y-4 px-4 py-6 md:px-6">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-6">
        {children}
      </main>
    </div>
  );
}
