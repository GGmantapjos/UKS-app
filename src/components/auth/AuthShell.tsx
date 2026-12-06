import Link from "next/link"
import {
  Activity,
  HeartPulse,
  Pill,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

import { cn } from "@/lib/utils"

const highlights = [
  {
    icon: HeartPulse,
    title: "Pencatatan kunjungan",
    description: "Riwayat layanan UKS yang rapi dan mudah ditelusuri.",
  },
  {
    icon: Pill,
    title: "Stok obat terkendali",
    description: "Peringatan stok menipis dan kedaluwarsa secara otomatis.",
  },
  {
    icon: ShieldCheck,
    title: "Aman dan terpercaya",
    description: "Akses berbasis peran untuk petugas, siswa, dan tamu.",
  },
]

type AuthShellProps = {
  eyebrow?: string
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
}

export function AuthShell({
  eyebrow = "Sistem Informasi UKS",
  title,
  description,
  children,
  footer,
  className,
}: AuthShellProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-48 -right-32 size-[520px] rounded-full bg-primary/[0.08] blur-3xl" />
        <div className="absolute -bottom-48 -left-40 size-[460px] rounded-full bg-info/[0.07] blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-5 py-6 lg:flex-row lg:gap-10 lg:px-8 lg:py-8">
        <aside className="relative hidden w-[45%] shrink-0 flex-col justify-between overflow-hidden rounded-[28px] bg-sidebar p-10 text-sidebar-foreground lg:flex">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -bottom-24 size-[360px] rounded-full border border-white/[0.06]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -bottom-10 size-[220px] rounded-full border border-white/[0.05]"
          />

          <Link href="/" className="relative flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-[oklch(0.68_0.11_198)] to-[oklch(0.5_0.1_225)] text-white shadow-lg shadow-black/25">
              <Activity size={20} strokeWidth={2.5} />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-base font-semibold tracking-tight text-white">UKS</span>
              <span className="text-[10px] font-medium tracking-[0.16em] text-slate-400 uppercase">
                SMAN CMBBS
              </span>
            </span>
          </Link>

          <div className="relative max-w-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-sidebar-primary uppercase">
              <Sparkles className="size-3" />
              {eyebrow}
            </span>
            <h2 className="mt-4 text-[30px] leading-[1.15] font-semibold tracking-tight text-white">
              Kesehatan siswa,
              <br />
              tertata dalam satu tempat.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Catat kunjungan, pantau stok obat, dan jaga komunikasi dengan orang tua
              tanpa repot.
            </p>

            <ul className="mt-8 space-y-4">
              {highlights.map((item) => (
                <li key={item.title} className="flex gap-3">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-sidebar-primary">
                    <item.icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-slate-100">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative text-[11px] text-slate-500">
            SMAN CMBBS · Unit Kesehatan Sekolah
          </p>
        </aside>

        <main className="flex flex-1 items-center justify-center py-6 lg:py-0">
          <div className={cn("w-full max-w-[420px] animate-rise", className)}>
            <Link href="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
              <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[oklch(0.68_0.11_198)] to-[oklch(0.5_0.1_225)] text-white">
                <Activity size={18} strokeWidth={2.5} />
              </span>
              <span className="text-sm font-semibold tracking-tight text-foreground">UKS</span>
              <span className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                SMAN CMBBS
              </span>
            </Link>

            <h1 className="text-[26px] leading-tight font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            {description ? (
              <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
            ) : null}

            <div className="mt-7">{children}</div>

            {footer ? (
              <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>
            ) : null}
          </div>
        </main>
      </div>
    </div>
  )
}
