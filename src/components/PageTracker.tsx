'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function PageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    // Never track the admin section
    if (pathname.startsWith('/admin')) return;

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: pathname,
        referrer: document.referrer || null,
      }),
      keepalive: true, // survives page navigation
    }).catch(() => {});
  }, [pathname]);

  return null;
}
