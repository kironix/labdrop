"use client"

import * as React from "react"
import {
  ThemeProvider as NextThemesProvider,
  useTheme as useNextTheme,
} from "next-themes"

export interface ThemeTransitionOrigin {
  x: number
  y: number
}

interface ThemeTransition {
  to: "light" | "dark"
  origin: ThemeTransitionOrigin
  id: number
}

interface ThemeContextValue {
  toggleTheme: (origin?: ThemeTransitionOrigin) => void
}

const ThemeContext = React.createContext<ThemeContextValue | undefined>(
  undefined
)

const VEIL_DURATION_MS = 650
const TOGGLE_LOCK_MS = VEIL_DURATION_MS + 60

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props}>
      <ThemeVeilProvider>{children}</ThemeVeilProvider>
    </NextThemesProvider>
  )
}

function ThemeVeilProvider({ children }: { children: React.ReactNode }) {
  const { resolvedTheme, setTheme } = useNextTheme()
  const [transition, setTransition] = React.useState<ThemeTransition | null>(
    null
  )
  const lockedRef = React.useRef(false)
  const flipTimerRef = React.useRef<number | null>(null)
  const endTimerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    if (!resolvedTheme) return
    document.documentElement.style.colorScheme = resolvedTheme
  }, [resolvedTheme])

  React.useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current)
      if (endTimerRef.current) window.clearTimeout(endTimerRef.current)
    }
  }, [])

  const toggleTheme = React.useCallback(
    (origin?: ThemeTransitionOrigin) => {
      if (lockedRef.current) return

      const current =
        resolvedTheme === "dark" || resolvedTheme === "light"
          ? resolvedTheme
          : "light"
      const next = current === "dark" ? "light" : "dark"

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setTheme(next)
        return
      }

      lockedRef.current = true
      const o: ThemeTransitionOrigin = origin ?? {
        x: typeof window !== "undefined" ? window.innerWidth - 60 : 0,
        y: 60,
      }
      const id = Date.now()
      setTransition({ to: next, origin: o, id })

      flipTimerRef.current = window.setTimeout(() => {
        setTheme(next)
        flipTimerRef.current = null
      }, VEIL_DURATION_MS * 0.5)

      endTimerRef.current = window.setTimeout(() => {
        setTransition((cur) => (cur && cur.id === id ? null : cur))
        lockedRef.current = false
        endTimerRef.current = null
      }, TOGGLE_LOCK_MS)
    },
    [resolvedTheme, setTheme]
  )

  return (
    <ThemeContext.Provider value={{ toggleTheme }}>
      {children}
      <ThemeVeil transition={transition} />
    </ThemeContext.Provider>
  )
}

function ThemeVeil({ transition }: { transition: ThemeTransition | null }) {
  if (!transition) return null

  const { to, origin, id } = transition
  const w = typeof window !== "undefined" ? window.innerWidth : 1920
  const h = typeof window !== "undefined" ? window.innerHeight : 1080
  const dx = Math.max(origin.x, w - origin.x)
  const dy = Math.max(origin.y, h - origin.y)
  const radius = Math.ceil(Math.sqrt(dx * dx + dy * dy)) + 40
  const isToDark = to === "dark"

  return (
    <div
      key={id}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-100 overflow-hidden"
    >
      <span
        className="theme-veil theme-veil--in"
        style={
          {
            "--veil-x": `${origin.x}px`,
            "--veil-y": `${origin.y}px`,
            "--veil-r": `${radius}px`,
            "--veil-color": isToDark
              ? "radial-gradient(circle at 50% 30%, oklch(0.4692 0.1643 5.63) 0%, oklch(0.27 0.09 5.63) 45%, oklch(0.145 0.025 5.63) 100%)"
              : "radial-gradient(circle at 50% 35%, oklch(1 0 0) 0%, oklch(0.97 0.025 5.63) 48%, oklch(0.91 0.065 5.63) 100%)",
          } as React.CSSProperties
        }
      />
    </div>
  )
}

export function useTheme() {
  const ctx = React.useContext(ThemeContext)

  if (!ctx) {
    return {
      toggleTheme: () => {},
    }
  }

  return ctx
}
