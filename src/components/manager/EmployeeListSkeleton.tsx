import { Skeleton } from "@/components/ui/Skeleton";

export function EmployeeListSkeleton() {
  return (
    <div
      aria-busy="true"
      className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-3"
    >
      {Array.from({ length: 9 }).map((_, index) => (
        <div
          key={index}
          className="flex min-h-[62px] items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-4 w-28" />
          </div>
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="size-4" />
          </div>
        </div>
      ))}
    </div>
  );
}
