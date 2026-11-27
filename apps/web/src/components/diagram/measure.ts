import { useEffect, useState } from 'react';

/** Font strings used inside SVG diagrams. Sizes are tuned for the blueprint panel. */
export const DIAGRAM_FONTS = {
  className: '600 17px "Barlow Semi Condensed"',
  stereotype: '400 12px "Atkinson Hyperlegible Next"',
  member: '400 13px "Atkinson Hyperlegible Mono"',
  label: '400 12px "Atkinson Hyperlegible Next"',
  labelBold: '700 13px "Atkinson Hyperlegible Next"',
  state: '700 14px "Atkinson Hyperlegible Next"',
  participant: '700 13px "Atkinson Hyperlegible Next"',
  code: '400 13px "Atkinson Hyperlegible Mono"',
} as const;

let context: CanvasRenderingContext2D | null | undefined;

function getContext(): CanvasRenderingContext2D | null {
  if (context !== undefined) return context;
  try {
    context = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  } catch {
    context = null;
  }
  return context;
}

/**
 * Rough widths, used before fonts load and in environments without canvas. Pattern scenes size
 * their cards with this on purpose, so the content tests and the browser agree on every layout.
 */
export function estimateTextWidth(text: string, font: string): number {
  return estimate(text, font);
}

function estimate(text: string, font: string): number {
  const size = Number(/(\d+)px/.exec(font)?.[1] ?? 13);
  const perChar = font.includes('Mono') ? 0.6 : font.includes('Barlow') ? 0.5 : 0.56;
  return text.length * size * perChar;
}

const cache = new Map<string, number>();

export function measureText(text: string, font: string): number {
  const key = `${font}|${text}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const ctx = getContext();
  let width: number;
  if (ctx) {
    ctx.font = font;
    width = ctx.measureText(text).width;
  } else {
    width = estimate(text, font);
  }
  if (fontsLoaded) cache.set(key, width);
  return width;
}

/** Greedy word wrap to a pixel width; a single word wider than the line stays on its own line. */
export function wrapText(text: string, font: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && measureText(candidate, font) > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

let fontsLoaded = false;
let fontsPromise: Promise<void> | null = null;

function loadFonts(): Promise<void> {
  if (fontsPromise) return fontsPromise;
  if (typeof document === 'undefined' || !document.fonts) {
    fontsLoaded = true;
    fontsPromise = Promise.resolve();
    return fontsPromise;
  }
  fontsPromise = Promise.all(Object.values(DIAGRAM_FONTS).map((font) => document.fonts.load(font)))
    .catch(() => undefined)
    .then(() => {
      fontsLoaded = true;
      cache.clear();
    });
  return fontsPromise;
}

/** Re-renders once the diagram fonts are loaded, so measured widths are exact. */
export function useFontsReady(): boolean {
  const [ready, setReady] = useState(fontsLoaded);
  useEffect(() => {
    if (ready) return;
    let alive = true;
    void loadFonts().then(() => {
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [ready]);
  return ready;
}
