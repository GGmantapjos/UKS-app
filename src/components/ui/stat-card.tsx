import Link from "next/link"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { AnimatedNumber } from "@/components/ui/animated-number"

type StatTone = "primary" | "success" | "warning" | "danger" | "info" | "neutral"

const toneStyles: Record<StatTone, { tile: string; bar: string; text: string }> = {
  primary: {
    tile: "bg-primary/10 text-primary",
    bar: "bg-primary",
    text: "text-primary",
  },
  success: {
    tile: "bg-success/12 text-success",
    bar: "bg-success",
    text: "text-success",
  },
  warning: {
    tile: "bg-warning/20 text-warning-foreground dark:text-warning",
    bar: "bg-warning",
    text: "text-warning-foreground dark:text-warning",
  },
  danger: {
    tile: "bg-destructive/10 text-destructive",
    bar: "bg-destructive",
    text: "text-destructive",
  },
  info: {
    tile: "bg-info/10 text-info",
    bar: "bg-info",
    text: "text-info",
  },
  neutral: {
    tile: "bg-muted text-muted-foreground",
    bar: "bg-muted-foreground/40",
    text: "text-muted-foreground",
  },
}

type StatCardProps = {
  label: string
  value: number
  icon?: React.ReactNode
  hint?: string
  tone?: StatTone
  trend?: { value: number; label?: string }
  href?: string
  className?: string
  format?: "number" | "percent"
}

export function StatCard({
  label,
  value,
  icon,
  hint,
  tone = "primary",
  trend,
  href,
  className,
  format = "number",
}: StatCardProps) {
  const styles = toneStyles[tone]
  const positive = (trend?.value ?? 0) >= 0

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        {icon ? (
          <span className={cn("grid size-9 place-items-center rounded-xl", styles.tile)}>
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <p className="text-[30px] leading-none font-semibold text-foreground">
          <AnimatedNumber value={value} format={format} />
        </p>
        {trend ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
              positive
                ? "bg-success/10 text-success"
                : "bg-destructive/10 text-destructive"
            )}
          >
            {positive ? (
              <ArrowUpRight className="size-3" />
            ) : (
              <ArrowDownRight className="size-3" />
            )}
            {Math.abs(trend.value).toFixed(1)}%
          </span>
        ) : null}
      </div>
      {hint ? (
        <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
      ) : null}
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 bottom-0 h-0.5 scale-x-0 opacity-70 transition-transform duration-300 origin-left",
          styles.bar
        )}
        data-stat-bar
      />
    </>
  )

  const shell = cn(
    "surface surface-hover group relative block overflow-hidden p-5",
    "[&:hover_[data-stat-bar]]:scale-x-100",
    className
  )

  if (href) {
    return (
      <Link href={href} className={shell}>
        {body}
      </Link>
    )
  }

  return <div className={shell}>{body}</div>
}
