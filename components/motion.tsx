"use client"

import * as React from "react"
import { AnimatePresence, motion, type HTMLMotionProps } from "motion/react"

import { EASE_OUT, enter, fade, fadeRise, quick } from "@/lib/motion"

export function Reveal({
  delay = 0,
  amount = 0.2,
  ...props
}: HTMLMotionProps<"div"> & { delay?: number; amount?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ ...enter, delay }}
      {...props}
    />
  )
}

export function RevealGroup({
  stagger = 0.06,
  amount = 0.2,
  ...props
}: HTMLMotionProps<"ul"> & { stagger?: number; amount?: number }) {
  return (
    <motion.ul
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount }}
      variants={{ shown: { transition: { staggerChildren: stagger } } }}
      {...props}
    />
  )
}

export function RevealItem(props: HTMLMotionProps<"li">) {
  return <motion.li variants={fadeRise} {...props} />
}

export function Swap({
  id,
  children,
  className,
  mode = "wait",
  rise = true,
}: {
  id: React.Key
  children: React.ReactNode
  className?: string
  mode?: "wait" | "popLayout" | "sync"
  rise?: boolean
}) {
  return (
    <AnimatePresence mode={mode} initial={false}>
      <motion.div
        key={id}
        className={className}
        variants={rise ? fadeRise : fade}
        initial="hidden"
        animate="shown"
        exit="gone"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

export function IconSwap({
  id,
  children,
}: {
  id: React.Key
  children: React.ReactNode
}) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={id}
        className="inline-flex"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.6 }}
        transition={quick}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  )
}

export function Presence({
  show,
  children,
  className,
}: {
  show: boolean
  children: React.ReactNode
  className?: string
}) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          className={className}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.24, ease: EASE_OUT }}
          style={{ overflow: "hidden" }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
