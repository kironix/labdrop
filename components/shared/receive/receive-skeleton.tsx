import { Skeleton } from "@/components/ui/skeleton"

export function ReceiveSkeleton() {
  return (
    <div
      className="flex flex-col gap-8"
      role="status"
      aria-label="Loading drop"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-72 max-w-full" />
        <Skeleton className="h-6 w-96 max-w-full" />
      </div>
      <div className="border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b px-4 py-4 sm:px-6">
          <div className="flex w-full max-w-[208px] gap-2">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="aspect-[7/9] flex-1" />
            ))}
          </div>
          <Skeleton className="h-4 w-44" />
        </div>
        <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
          <Skeleton className="size-4" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="flex flex-col-reverse gap-3 border-t px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-11 w-full sm:w-44" />
        </div>
      </div>
    </div>
  )
}
