'use client'

import { useState } from 'react'

type Point = { month: string; handled: number; referred: number; pending: number }

const series = [
  { key: 'handled', label: 'Selesai', color: 'bg-success' },
  { key: 'pending', label: 'Dirawat', color: 'bg-warning' },
  { key: 'referred', label: 'Dirujuk', color: 'bg-destructive' },
] as const

function niceMax(value: number) {
  if (value <= 4) return 4
  const magnitude = Math.pow(10, Math.floor(Math.log10(value)))
  const normalized = value / magnitude
  const step = normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10
  return step * magnitude
}

export function MonthlyTrendChart({ data }: { data: Point[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const totals = data.map((d) => d.handled + d.pending + d.referred)
  const max = niceMax(Math.max(1, ...totals))

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-4">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={`size-2.5 rounded-full ${s.color}`} />
            {s.label}
          </span>
        ))}
        <span className="ml-auto text-xs text-muted-foreground">
          Maks. <span className="num font-medium text-foreground">{max}</span>
        </span>
      </div>

      <div className="relative">
        {/* grid lines */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="num w-6 text-right text-[10px] text-muted-foreground/70">
                {Math.round((max / 3) * (3 - i))}
              </span>
              <span className="h-px flex-1 bg-border/60" />
            </div>
          ))}
        </div>

        <div className="relative flex h-[228px] items-end gap-1 pl-8 sm:gap-2">
          {data.map((point, index) => {
            const total = totals[index]
            const height = total === 0 ? 0 : Math.max((total / max) * 100, 3)
            return (
              <div
                key={point.month}
                className="group relative flex h-full flex-1 flex-col justify-end pb-6"
                onMouseEnter={() => setHover(index)}
                onMouseLeave={() => setHover(null)}
              >
                <div
                  className="relative flex w-full flex-col justify-end overflow-hidden rounded-md transition-all duration-300"
                  style={{
                    height: `${height}%`,
                    animation: `rise 520ms cubic-bezier(0.22,0.61,0.36,1) ${index * 35}ms both`,
                  }}
                >
                  {series.map((s) => {
                    const value = point[s.key]
                    if (value === 0) return null
                    return (
                      <div
                        key={s.key}
                        className={`${s.color} w-full transition-opacity ${
                          hover === null || hover === index ? 'opacity-100' : 'opacity-45'
                        }`}
                        style={{ flexGrow: value }}
                      />
                    )
                  })}
                </div>

                <span
                  className={`absolute bottom-0 left-1/2 -translate-x-1/2 text-[10px] font-medium transition-colors ${
                    hover === index ? 'text-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {point.month}
                </span>

                {hover === index ? (
                  <div className="pointer-events-none absolute bottom-[calc(100%-1rem)] left-1/2 z-10 -translate-x-1/2 animate-pop rounded-lg border border-border bg-popover px-2.5 py-1.5 text-[11px] whitespace-nowrap text-popover-foreground shadow-float">
                    <p className="mb-0.5 font-semibold">{point.month}</p>
                    {series.map((s) => (
                      <p key={s.key} className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <span className={`size-1.5 rounded-full ${s.color}`} />
                          {s.label}
                        </span>
                        <span className="num font-medium">{point[s.key]}</span>
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
