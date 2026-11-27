import { useHighlight } from '@/lib/hooks';
import { cn } from '@/lib/util';

const IDENTIFIER = /^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)?(\(\))?$/;

/** The identifier an inline code span refers to: 'Checkout.totalCents()' -> 'totalCents'. */
export function symbolOf(text: string): string | null {
  if (!IDENTIFIER.test(text)) return null;
  const withoutParens = text.replace(/\(\)$/, '');
  const parts = withoutParens.split('.');
  return parts[parts.length - 1] ?? null;
}

/**
 * Inline code in prose. Class and method names highlight the matching code lines and diagram node
 * on hover or focus.
 */
export function InlineCode({ children, plain = false }: { children: string; plain?: boolean }) {
  const { symbol, setSymbol } = useHighlight();
  const target = plain ? null : symbolOf(children);
  if (!target) return <code className="inline-code">{children}</code>;
  const active = symbol === target;
  return (
    <code
      tabIndex={0}
      className={cn('inline-code cursor-default', active && 'bg-signal-wash')}
      onMouseEnter={() => setSymbol(target)}
      onMouseLeave={() => setSymbol(null)}
      onFocus={() => setSymbol(target)}
      onBlur={() => setSymbol(null)}
    >
      {children}
    </code>
  );
}
