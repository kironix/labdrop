import type { Transition, Variants } from "motion/react"

export const EASE_OUT = [0.22, 1, 0.36, 1] as const

export const quick: Transition = { duration: 0.18, ease: EASE_OUT }

export const enter: Transition = { duration: 0.42, ease: EASE_OUT }

export const fadeRise: Variants = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0, transition: enter },
  gone: { opacity: 0, y: -4, transition: quick },
}

export const fade: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: quick },
  gone: { opacity: 0, transition: quick },
}
