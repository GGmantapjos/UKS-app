'use client'

import { useState } from 'react'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export function MonthlyBars({ data }: { data: { month: number; count: number }[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const counts = MONTHS.map((_, i) => data.find((d) => d.month === i + 1)?.count ?? 0)
  const max = Math.max(1, ...counts)

  return (
    <div>
      <div className="flex h-[196px] items-end gap-1.5">
        {counts.map((count, i) => {
          const pct = (count / max) * 100
          const active = hover === i
          return (
            <div
              key={i}
              className="group relative flex h-full flex-1 flex-col justify-end"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              {active ? (
                <span className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 animate-pop rounded-md border border-border bg-popover px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-popover-foreground shadow-float">
                  {count} kunjungan
                </span>
              ) : null}
              <div
                className="w-full rounded-t-md bg-primary/70 transition-colors duration-200 group-hover:bg-primary"
                style={{
                  height: `${Math.max(pct, count > 0 ? 4 : 1.5)}%`,
                  opacity: count > 0 ? 1 : 0.25,
                  animation: `rise 500ms cubic-bezier(0.22,0.61,0.36,1) ${i * 30}ms both`,
                }}
              />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex gap-1.5">
        {MONTHS.map((m, i) => (
          <span
            key={m}
            className={`flex-1 text-center text-[9px] font-medium transition-colors ${
              hover === i ? 'text-foreground' : 'text-muted-foreground'
            }`}
          >
            {m}
          </span>
        ))}
      </div>
    </div>
  )
}
