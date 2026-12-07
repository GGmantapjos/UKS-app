import Image from "next/image"
import Link from "next/link"
import { Activity } from "lucide-react"

import { cn } from "@/lib/utils"

type AuthShellProps = {
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
}

export function AuthShell({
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
        <aside
          aria-hidden
          className="relative hidden w-[45%] shrink-0 overflow-hidden rounded-[28px] bg-sidebar lg:block"
        >
          <Image
            src="/images/uks-cmbbs.jpg"
            alt=""
            fill
            priority
            sizes="(min-width: 1152px) 518px, 45vw"
            className="object-cover"
          />
          <div className="pointer-events-none absolute inset-0 rounded-[28px] ring-1 ring-inset ring-black/10" />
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
