'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);
  const prevPathname = useRef(pathname);

  useEffect(() => {
    if (prevPathname.current !== pathname) {
      setIsVisible(false);
      // Small delay to trigger re-animation
      const timer = requestAnimationFrame(() => {
        setIsVisible(true);
      });
      prevPathname.current = pathname;
      return () => cancelAnimationFrame(timer);
    }
  }, [pathname]);

  return (
    <div
      className={`transition-opacity duration-200 ease-out ${isVisible ? 'opacity-100' : 'opacity-0'}`}
    >
      {children}
    </div>
  );
}
