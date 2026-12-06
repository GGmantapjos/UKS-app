'use client';

import { ChevronDown } from 'lucide-react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useTransition } from 'react';

interface FilterSelectProps {
  label: string;
  paramKey: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export function FilterSelect({
  label,
  paramKey,
  options,
  placeholder = 'Semua',
}: FilterSelectProps) {
  const { replace } = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const current = searchParams.get(paramKey) || '';
  const active = current !== '';

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams);
    if (e.target.value) {
      params.set(paramKey, e.target.value);
    } else {
      params.delete(paramKey);
    }
    params.delete('page');
    startTransition(() => {
      replace(`${pathname}?${params.toString()}`);
    });
  }

  return (
    <label className="group inline-flex flex-col gap-1">
      <span className="px-0.5 text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
        {label}
      </span>
      <span className="relative inline-flex">
        <select
          aria-label={label}
          value={current}
          onChange={handleChange}
          disabled={isPending}
          className={`h-10 min-w-[134px] appearance-none rounded-[10px] border bg-card pr-8 pl-3 text-sm text-foreground outline-none transition focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 ${
            active ? 'border-primary/40 bg-primary/[0.04] font-medium' : 'border-input'
          } ${isPending ? 'opacity-60' : ''}`}
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      </span>
    </label>
  );
}
