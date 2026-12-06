"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

type AnimatedNumberProps = {
  value: number
  duration?: number
  format?: "number" | "percent"
  className?: string
}

/**
 * Count-up animation for KPI values. Pure CSS/rAF, no dependencies.
 * Falls back to the final value when the user prefers reduced motion.
 */
export function AnimatedNumber({
  value,
  duration = 650,
  format = "number",
  className,
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(0)
  const frame = useRef<number | null>(null)

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (reduce) {
      setDisplay(value)
      return
    }

    const start = performance.now()
    const from = 0

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(from + (value - from) * eased)
      if (progress < 1) frame.current = requestAnimationFrame(tick)
    }

    frame.current = requestAnimationFrame(tick)
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current)
    }
  }, [value, duration])

  const rendered =
    format === "percent"
      ? `${display.toFixed(1)}%`
      : Math.round(display).toLocaleString("id-ID")

  return <span className={cn("num", className)}>{rendered}</span>
}
