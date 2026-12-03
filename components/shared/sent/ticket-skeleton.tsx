import { Skeleton } from "@/components/ui/skeleton"

export function TicketSkeleton() {
  return (
    <div
      className="flex flex-col gap-8"
      role="status"
      aria-label="Loading drop"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-80 max-w-full" />
        <Skeleton className="h-6 w-full max-w-lg" />
      </div>
      <div className="grid overflow-hidden border bg-card md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex min-w-0 flex-col gap-6 p-5 sm:p-8">
          <div className="flex justify-between gap-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-12" />
          </div>
          <div className="flex w-full max-w-[392px] items-center gap-[4%]">
            {[0, 1].map((g) => (
              <div key={g} className="flex flex-1 gap-[3%]">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="aspect-[7/9] flex-1" />
                ))}
              </div>
            ))}
          </div>
          <Skeleton className="h-5 w-56 max-w-full" />
          <div className="grid grid-cols-3 gap-x-3 border-t pt-5 sm:gap-x-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="h-3 w-14" />
                <Skeleton className="h-5 w-16" />
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-center border-t p-5 sm:p-8 md:border-t-0 md:border-l">
          <Skeleton className="size-[176px]" />
        </div>
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-10 w-28" />
        <Skeleton className="h-10 w-24" />
      </div>
    </div>
  )
}
