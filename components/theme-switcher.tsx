"use client"

import * as React from "react"
import { useTheme } from "@/providers/theme-provider"
import { MoonIcon, SunIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export function ThemeSwitcher({ className }: { className?: string }) {
  const { toggleTheme } = useTheme()

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const rect = event.currentTarget.getBoundingClientRect()
      toggleTheme({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      })
    },
    [toggleTheme]
  )

  return (
    <button
      onClick={handleClick}
      className={cn(
        "cursor-pointer bg-primary/5 p-2 text-accent-ink transition-colors hover:bg-primary/10",
        className
      )}
    >
      <SunIcon className="hidden size-4 [html.dark_&]:block" />
      <MoonIcon className="hidden size-4 [html.light_&]:block" />
      <span className="sr-only">Toggle theme</span>
    </button>
  )
}
