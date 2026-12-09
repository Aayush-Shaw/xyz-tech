import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

export function TimelineSkeleton() {
  return (
    <div
      aria-busy="true"
      className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_21rem] md:items-start lg:grid-cols-[1fr_24rem]"
    >
      <aside className="space-y-4 md:col-start-2 md:row-start-1">
        <Card className="space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-8 w-24" />
          </div>
          <div className="space-y-2.5 border-t border-line pt-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        </Card>
        <Card className="space-y-3 border-brand/20">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-14 w-full" />
        </Card>
        <Card className="space-y-3 border-brand/20">
          <Skeleton className="h-4 w-36" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </Card>
      </aside>

      <section className="space-y-3 md:col-start-1 md:row-start-1">
        <Skeleton className="h-5 w-16" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="relative pl-6">
              <Skeleton className="absolute left-0 top-1.5 size-2.75 rounded-full" />
              <Card className="space-y-3">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-8" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
                <div className="space-y-1.5 border-t border-line pt-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
                <Skeleton className="h-3 w-36" />
              </Card>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
