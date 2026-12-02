import type { Metadata, Viewport } from "next"

import "@fontsource-variable/onest"
import "@fontsource-variable/unbounded"
import "@fontsource-variable/jetbrains-mono"
import "@/styles/globals.css"

import { Config } from "@/config"
import { Providers } from "@/providers"

export const metadata: Metadata = {
  title: {
    template: `%s | ${Config.title}`,
    default: `${Config.title} — ${Config.tagLine}`,
  },
  applicationName: Config.title,
  description: Config.description,
  metadataBase: new URL(Config.website),
  keywords: [...Config.keywords],
  authors: [{ name: Config.author.name, url: Config.author.website }],
  creator: Config.author.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    title: Config.title,
    description: Config.description,
    siteName: Config.title,
  },
  twitter: {
    card: "summary",
    title: Config.title,
    description: Config.description,
  },
  // Drops are private and short-lived; only the home page is worth indexing
  robots: { index: true, follow: false },
  referrer: "no-referrer",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#141414" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <a
          href="#main-content"
          className="bg-background text-foreground focus:ring-ring sr-only fixed top-4 left-4 z-100 border px-3 py-2 focus:not-sr-only focus:ring-2 focus:outline-none"
        >
          Skip to main content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
