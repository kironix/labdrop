import { PinDisplay } from "@/components/pin"

import { CodeEntry } from "./code-entry"

export function DropGone({
  code,
  message = "This drop has expired or been destroyed",
}: {
  code?: string
  message?: string
}) {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        {code && (
          <div className="relative w-full max-w-[272px] opacity-35">
            <PinDisplay code={code} size="md" />
          </div>
        )}
        <h1 className="text-2xl font-medium">{message}</h1>
        <p className="max-w-prose text-muted-foreground">
          Drops burn after they are opened or when their time runs out, and
          nothing is kept. Check the code on the other screen, or ask for a new
          drop.
        </p>
      </div>

      <section
        aria-labelledby="retry-heading"
        className="flex max-w-sm flex-col gap-4 border bg-card p-4 sm:p-6"
      >
        <h2 id="retry-heading" className="text-base font-medium">
          Try another code
        </h2>
        <CodeEntry />
      </section>
    </div>
  )
}
