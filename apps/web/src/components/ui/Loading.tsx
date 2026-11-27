import { useEffect, useState } from 'react';
import { cn } from '@/lib/util';

/**
 * A quiet placeholder while content loads. It stays blank for the first 200 ms, so a fast load
 * (the usual case) shows no flash of text.
 */
export function ContentLoading({ label, className }: { label: string; className?: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 200);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={cn('flex min-h-[40vh] items-center justify-center px-4 text-ui text-graphite', className)}>
      {visible ? `${label}…` : <span className="sr-only">{label}</span>}
    </div>
  );
}
