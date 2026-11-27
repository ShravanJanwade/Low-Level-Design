import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSettings } from '@/store/settings';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => (typeof window === 'undefined' ? false : window.matchMedia(query).matches));
  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = () => setMatches(list.matches);
    onChange();
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** Reduced motion from the setting, falling back to the operating system preference. */
export function useReducedMotion(): boolean {
  const preference = useSettings((s) => s.reducedMotion);
  const system = useMediaQuery('(prefers-reduced-motion: reduce)');
  return preference === 'reduce' || (preference === 'system' && system);
}

/** The resolved theme, 'light' or 'dark'. */
export function useResolvedTheme(): 'light' | 'dark' {
  const preference = useSettings((s) => s.theme);
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  return preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
}

type Highlight = { symbol: string | null; setSymbol: (symbol: string | null) => void };

const HighlightContext = createContext<Highlight>({ symbol: null, setSymbol: () => undefined });

/**
 * Links names across a lesson: hovering `FeeStrategy` in prose highlights the matching code lines
 * and the diagram node, and hovering a node highlights the code.
 */
export function HighlightProvider({ children }: { children: ReactNode }) {
  const [symbol, setSymbolState] = useState<string | null>(null);
  const setSymbol = useCallback((next: string | null) => setSymbolState(next), []);
  const value = useMemo(() => ({ symbol, setSymbol }), [symbol, setSymbol]);
  return <HighlightContext.Provider value={value}>{children}</HighlightContext.Provider>;
}

export function useHighlight(): Highlight {
  return useContext(HighlightContext);
}

/** True when a text field or editor has focus, so global shortcuts should stay out of the way. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || Boolean(target.closest('.monaco-editor'));
}
