'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useTransition } from 'react';

export default function DateInput({ paramKey, value }: { paramKey: string; value?: string }) {
  const { replace } = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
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
    <input
      type="date"
      defaultValue={value || ''}
      onChange={handleChange}
      disabled={isPending}
      className={`h-10 rounded-[10px] border border-input bg-card px-3 text-sm text-foreground outline-none transition focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 ${
        isPending ? 'opacity-60' : ''
      }`}
    />
  );
}
