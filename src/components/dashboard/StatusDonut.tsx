type Slice = { label: string; value: number; className: string; stroke: string }

export function StatusDonut({
  handled,
  pending,
  referred,
}: {
  handled: number
  pending: number
  referred: number
}) {
  const total = handled + pending + referred
  const r = 62
  const c = 2 * Math.PI * r

  const slices: Slice[] = [
    { label: 'Selesai', value: handled, className: 'bg-success', stroke: 'var(--color-success)' },
    { label: 'Dirawat', value: pending, className: 'bg-warning', stroke: 'var(--color-warning)' },
    { label: 'Dirujuk', value: referred, className: 'bg-destructive', stroke: 'var(--color-destructive)' },
  ]

  let offset = 0

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center lg:flex-col">
      <div className="relative size-[168px] shrink-0">
        <svg viewBox="0 0 160 160" className="size-full -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={r}
            fill="none"
            stroke="var(--color-muted)"
            strokeWidth="16"
          />
          {total > 0 &&
            slices.map((slice) => {
              const length = (slice.value / total) * c
              const dash = `${length} ${c - length}`
              const el = (
                <circle
                  key={slice.label}
                  cx="80"
                  cy="80"
                  r={r}
                  fill="none"
                  stroke={slice.stroke}
                  strokeWidth="16"
                  strokeLinecap="butt"
                  strokeDasharray={dash}
                  strokeDashoffset={-offset}
                  className="transition-all duration-700"
                />
              )
              offset += length
              return el
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="num text-2xl font-semibold text-foreground">{total}</span>
          <span className="text-[10px] font-medium tracking-[0.1em] text-muted-foreground uppercase">
            Kunjungan
          </span>
        </div>
      </div>

      <ul className="w-full space-y-2.5">
        {slices.map((slice) => (
          <li key={slice.label} className="flex items-center gap-2 text-sm">
            <span className={`size-2.5 rounded-full ${slice.className}`} />
            <span className="text-muted-foreground">{slice.label}</span>
            <span className="num ml-auto font-medium text-foreground">{slice.value}</span>
            <span className="num w-10 text-right text-xs text-muted-foreground">
              {total > 0 ? Math.round((slice.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
