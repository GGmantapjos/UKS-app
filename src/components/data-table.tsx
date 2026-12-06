"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ChevronUp,
  Eye,
  Pencil,
  Search,
  Trash2,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/ui/page-header"

export type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "primary"

export type ActionIcon = "eye" | "pencil" | "trash"

export type Cell =
  | string
  | number
  | null
  | undefined
  | {
      value?: string | number | null
      /** Secondary line under the value. */
      sub?: string
      href?: string
      badge?: Tone
      tone?: Tone
      mono?: boolean
      strong?: boolean
      actions?: { href: string; label: string; icon?: ActionIcon; tone?: "default" | "danger" }[]
    }

export type Column = {
  key: string
  header: string
  align?: "left" | "right" | "center"
  hideBelow?: "sm" | "md" | "lg" | "xl"
  sortable?: boolean
  width?: string
  /** Skip this column in the mobile card layout (desktop table still shows it). */
  hideOnCard?: boolean
}

export type Row = { id: string } & Record<string, Cell>

type DataTableProps = {
  columns: Column[]
  rows: Row[]
  toolbar?: React.ReactNode
  searchable?: boolean
  searchPlaceholder?: string
  pageSize?: number
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: { href: string; label: string }
  className?: string
  pageSizeOptions?: number[]
  /** Column used as the card heading on mobile. Defaults to the first column. */
  mobilePrimary?: string
  /** Render without the card surface, for use inside an existing SectionCard. */
  plain?: boolean
  /** Hide the built-in page footer (for server-controlled pagination). */
  hidePagination?: boolean
}

const hideClasses: Record<NonNullable<Column["hideBelow"]>, string> = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
  xl: "hidden xl:table-cell",
}

const alignClasses = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
}

const toneText: Record<Tone, string> = {
  success: "text-success",
  warning: "text-warning-foreground dark:text-warning",
  danger: "text-destructive",
  info: "text-info",
  neutral: "text-muted-foreground",
  primary: "text-primary",
}

const badgeVariant: Record<
  Tone,
  "success" | "warning" | "destructive" | "info" | "neutral" | "primarySoft"
> = {
  success: "success",
  warning: "warning",
  danger: "destructive",
  info: "info",
  neutral: "neutral",
  primary: "primarySoft",
}

const actionIcons = {
  eye: Eye,
  pencil: Pencil,
  trash: Trash2,
}

function cellValue(cell: Cell): string {
  if (cell === null || cell === undefined) return ""
  if (typeof cell === "string" || typeof cell === "number") return String(cell)
  return cell.value === null || cell.value === undefined ? "" : String(cell.value)
}

function cellSearchText(cell: Cell): string {
  if (cell === null || cell === undefined) return ""
  if (typeof cell === "string" || typeof cell === "number") return String(cell)
  return [cell.value, cell.sub, cell.badge, cell.tone].filter(Boolean).join(" ")
}

function isObjectCell(cell: Cell): cell is Extract<Cell, object> {
  return cell !== null && typeof cell === "object"
}

function CellContent({
  cell,
  prominent = false,
}: {
  cell: Cell
  prominent?: boolean
}) {
  const value = cellValue(cell)
  const isObj = isObjectCell(cell)

  if (isObj && cell.badge) {
    return <Badge variant={badgeVariant[cell.badge]}>{value || "—"}</Badge>
  }

  if (isObj && cell.href) {
    return (
      <Link
        href={cell.href}
        className={cn(
          "font-medium text-foreground transition-colors hover:text-primary hover:underline",
          prominent ? "text-[15px]" : ""
        )}
      >
        {value || "—"}
      </Link>
    )
  }

  return (
    <span
      className={cn(
        "block",
        isObj && cell.mono && "num text-[13px]",
        (prominent || (isObj && cell.strong)) && "font-medium",
        prominent && "text-[15px] text-foreground",
        isObj && cell.tone && toneText[cell.tone],
        value ? "" : "text-muted-foreground"
      )}
    >
      {value || "—"}
    </span>
  )
}

function ActionLinks({
  cell,
  compact = false,
  alignRight = false,
}: {
  cell: Extract<Cell, object>
  compact?: boolean
  alignRight?: boolean
}) {
  if (!cell.actions) return null
  return (
    <div className={cn("flex items-center gap-1", alignRight && "justify-end")}>
      {cell.actions.map((action) => {
        const Icon = action.icon ? actionIcons[action.icon] : null
        return (
          <Link
            key={action.href + action.label}
            href={action.href}
            title={action.label}
            aria-label={action.label}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg text-xs font-medium transition-colors",
              compact ? "w-8 justify-center px-0" : "px-2",
              action.tone === "danger"
                ? "text-destructive hover:bg-destructive/10"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {Icon ? <Icon className="size-3.5" /> : null}
            {compact ? (
              <span className="sr-only">{action.label}</span>
            ) : (
              <span className="hidden sm:inline">{action.label}</span>
            )}
          </Link>
        )
      })}
    </div>
  )
}

export function DataTable({
  columns,
  rows,
  toolbar,
  searchable = true,
  searchPlaceholder = "Cari…",
  pageSize = 10,
  emptyTitle = "Belum ada data",
  emptyDescription,
  emptyAction,
  className,
  pageSizeOptions = [10, 25, 50],
  mobilePrimary,
  plain = false,
  hidePagination = false,
}: DataTableProps) {
  const [query, setQuery] = useState("")
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(pageSize)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((row) =>
      columns.some((col) => cellSearchText(row[col.key]).toLowerCase().includes(q))
    )
  }, [rows, columns, query])

  const sorted = useMemo(() => {
    if (!sortKey) return filtered
    const dir = sortDir === "asc" ? 1 : -1
    return [...filtered].sort((a, b) => {
      const av = cellValue(a[sortKey])
      const bv = cellValue(b[sortKey])
      const an = Number(av.replace(/[^\d.-]/g, ""))
      const bn = Number(bv.replace(/[^\d.-]/g, ""))
      const bothNumeric =
        av.trim() !== "" && bv.trim() !== "" && !Number.isNaN(an) && !Number.isNaN(bn)
      if (bothNumeric) return (an - bn) * dir
      return av.localeCompare(bv, "id", { numeric: true }) * dir
    })
  }, [filtered, sortKey, sortDir])

  const total = sorted.length
  const totalPages = Math.max(1, Math.ceil(total / size))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * size
  const visible = sorted.slice(start, start + size)

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortKey(key)
      setSortDir("asc")
    }
    setPage(1)
  }

  const hasToolbar = Boolean(toolbar) || searchable
  const primaryKey = mobilePrimary ?? columns.find((c) => c.key !== "actions")?.key
  const primaryColumn = columns.find((c) => c.key === primaryKey)
  const actionColumn = columns.find((c) => c.key === "actions")
  const detailColumns = columns.filter(
    (col) => col.key !== primaryKey && col.key !== actionColumn?.key && !col.hideOnCard
  )

  return (
    <div className={cn(plain ? "overflow-hidden" : "surface overflow-hidden", className)}>
      {hasToolbar ? (
        <div className="flex flex-col gap-3 border-b border-border/70 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">{toolbar}</div>
          {searchable ? (
            <label className="relative flex w-full items-center lg:w-72">
              <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(1)
                }}
                placeholder={searchPlaceholder}
                className="h-10 w-full rounded-[10px] border border-input bg-card pr-3 pl-9 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25"
              />
            </label>
          ) : null}
        </div>
      ) : null}

      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border/70 bg-muted/40">
              {columns.map((col) => {
                const active = sortKey === col.key
                const sortable = col.sortable !== false
                return (
                  <th
                    key={col.key}
                    style={col.width ? { width: col.width } : undefined}
                    className={cn(
                      "px-4 py-3 text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap text-muted-foreground uppercase",
                      alignClasses[col.align ?? "left"],
                      col.hideBelow ? hideClasses[col.hideBelow] : ""
                    )}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className={cn(
                          "inline-flex items-center gap-1 transition-colors hover:text-foreground",
                          active && "text-foreground"
                        )}
                      >
                        {col.header}
                        {active ? (
                          sortDir === "asc" ? (
                            <ChevronUp className="size-3.5" />
                          ) : (
                            <ChevronDown className="size-3.5" />
                          )
                        ) : (
                          <ChevronsUpDown className="size-3.5 opacity-40" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState
                    title={query ? "Tidak ada hasil" : emptyTitle}
                    description={
                      query ? `Tidak ada data yang cocok dengan “${query}”.` : emptyDescription
                    }
                    action={query ? undefined : emptyAction}
                  />
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr
                  key={row.id}
                  className="group border-b border-border/50 transition-colors last:border-0 hover:bg-primary/[0.035]"
                >
                  {columns.map((col) => {
                    const cell = row[col.key]
                    const isObj = isObjectCell(cell)
                    return (
                      <td
                        key={col.key}
                        className={cn(
                          "px-4 py-3 align-middle text-foreground",
                          alignClasses[col.align ?? "left"],
                          col.hideBelow ? hideClasses[col.hideBelow] : ""
                        )}
                      >
                        {isObj && cell.actions ? (
                          <ActionLinks cell={cell} alignRight={(col.align ?? "left") === "right"} />
                        ) : (
                          <>
                            <CellContent cell={cell} prominent={col.key === primaryKey} />
                            {isObj && cell.sub ? (
                              <span className="mt-0.5 block text-xs text-muted-foreground">
                                {cell.sub}
                              </span>
                            ) : null}
                          </>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="divide-y divide-border/60 md:hidden">
        {visible.length === 0 ? (
          <EmptyState
            title={query ? "Tidak ada hasil" : emptyTitle}
            description={
              query ? `Tidak ada data yang cocok dengan “${query}”.` : emptyDescription
            }
            action={query ? undefined : emptyAction}
          />
        ) : (
          visible.map((row) => {
            const primaryCell = primaryColumn ? row[primaryColumn.key] : null
            const primaryObj = isObjectCell(primaryCell) ? primaryCell : null
            const actionCell = actionColumn ? row[actionColumn.key] : null

            return (
              <div key={row.id} className="p-4 transition-colors active:bg-muted/40">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <CellContent cell={primaryCell} prominent />
                    {primaryObj?.sub ? (
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {primaryObj.sub}
                      </span>
                    ) : null}
                  </div>
                  {isObjectCell(actionCell) && actionCell.actions ? (
                    <ActionLinks cell={actionCell} compact />
                  ) : null}
                </div>

                {detailColumns.length > 0 ? (
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                    {detailColumns.map((col) => {
                      const cell = row[col.key]
                      const empty = !cellValue(cell)
                      return (
                        <div key={col.key} className={cn("min-w-0", empty && "hidden")}>
                          <dt className="text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                            {col.header}
                          </dt>
                          <dd className="mt-0.5 text-sm text-foreground">
                            <CellContent cell={cell} />
                            {isObjectCell(cell) && cell.sub ? (
                              <span className="mt-0.5 block text-xs text-muted-foreground">
                                {cell.sub}
                              </span>
                            ) : null}
                          </dd>
                        </div>
                      )
                    })}
                  </dl>
                ) : null}
              </div>
            )
          })
        )}
      </div>

      {!hidePagination && total > 0 ? (
        <div className="flex flex-col gap-3 border-t border-border/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>
              Menampilkan{" "}
              <span className="num font-medium text-foreground">
                {start + 1}–{Math.min(start + size, total)}
              </span>{" "}
              dari <span className="num font-medium text-foreground">{total}</span>
            </span>
            {pageSizeOptions.length > 1 ? (
              <label className="ml-2 inline-flex items-center gap-1">
                <span className="sr-only">Baris per halaman</span>
                <select
                  value={size}
                  onChange={(e) => {
                    setSize(Number(e.target.value))
                    setPage(1)
                  }}
                  className="h-8 rounded-md border border-border bg-card px-1.5 text-xs text-foreground outline-none focus-visible:border-ring"
                >
                  {pageSizeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option} / hal
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
          <div className="flex items-center gap-1 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="num px-2 text-xs text-muted-foreground">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
              aria-label="Halaman berikutnya"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
