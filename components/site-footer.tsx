import { Config } from "@/config"

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-caption text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>Deleted drops are gone for good. There is nothing to recover.</p>
        <p>
          Built by{" "}
          <a
            href={Config.author.website}
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline-offset-4 hover:underline"
          >
            {Config.author.name}
          </a>
        </p>
      </div>
    </footer>
  )
}
