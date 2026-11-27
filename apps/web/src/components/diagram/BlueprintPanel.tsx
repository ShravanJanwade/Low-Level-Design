import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { MdInline } from '@/lib/markdown';
import { cn } from '@/lib/util';

export const PANEL = '#173A63';
export const LINE = '#FFFFFF';
export const SIGNAL = '#FFC832';

type Props = {
  viewBox: { x: number; y: number; w: number; h: number };
  label: string;
  description: string;
  children: ReactNode;
  /** How far a drawing may shrink on narrow screens before its panel scrolls sideways. */
  minScale?: number;
  /** Lines of text for the "Describe this diagram" toggle. */
  describe?: string[];
  caption?: ReactNode;
  controls?: ReactNode;
  legend?: boolean;
  className?: string;
  /** Caps the rendered width, so small diagrams are not blown up. */
  maxWidth?: number;
};

/**
 * The deep blueprint-blue panel with a fine white grid that every diagram sits on. It is the one
 * bold surface in the app and looks the same in light and dark themes.
 */
export function BlueprintPanel({ viewBox, label, description, children, minScale = 0.6, describe, caption, controls, legend, className, maxWidth }: Props) {
  const id = useId().replace(/:/g, '');
  const [describing, setDescribing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setContainerWidth(Math.floor(entry?.contentRect.width ?? 0)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const contentWidth = Math.max(viewBox.w, 1);
  const height = Math.max(viewBox.h, 1);
  const cap = maxWidth ?? Number.POSITIVE_INFINITY;
  // When the panel is wider than the drawing, widen the view instead of scaling it up: the drawing
  // stays at its natural size, centered, and the grid runs edge to edge with nodes on its lines.
  const natural = containerWidth >= contentWidth && containerWidth > 0;
  const shownWidth = natural ? Math.min(containerWidth, Math.max(cap, contentWidth)) : contentWidth;
  const x = natural ? viewBox.x - Math.round((shownWidth - contentWidth) / 2 / 8) * 8 : viewBox.x;
  return (
    <figure className={cn('my-0', className)}>
      <div ref={containerRef} className="blueprint-panel scrollbar-thin overflow-x-auto">
        <svg
          viewBox={`${x} ${viewBox.y} ${shownWidth} ${height}`}
          width={natural ? shownWidth : '100%'}
          height={natural ? height : undefined}
          role="img"
          aria-labelledby={`${id}-t ${id}-d`}
          style={{ minWidth: !natural && minScale > 0 ? Math.round(contentWidth * minScale) : undefined, display: 'block', margin: '0 auto' }}
          className="select-none"
        >
          <title id={`${id}-t`}>{label}</title>
          <desc id={`${id}-d`}>{description}</desc>
          <defs>
            <pattern id={`${id}-minor`} width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M 8 0 L 0 0 0 8" fill="none" stroke={LINE} strokeOpacity="0.055" strokeWidth="1" />
            </pattern>
            <pattern id={`${id}-major`} width="40" height="40" patternUnits="userSpaceOnUse">
              <rect width="40" height="40" fill={`url(#${id}-minor)`} />
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke={LINE} strokeOpacity="0.11" strokeWidth="1" />
            </pattern>
          </defs>
          <rect x={x} y={viewBox.y} width={shownWidth} height={height} fill={PANEL} />
          <rect x={x} y={viewBox.y} width={shownWidth} height={height} fill={`url(#${id}-major)`} />
          {children}
        </svg>
      </div>
      {(caption || controls || describe || legend) && (
        <div className="mt-3 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          {/* The 16rem basis wraps the controls onto their own row before the caption gets squeezed. */}
          <figcaption className="min-w-0 flex-[1_1_16rem] text-ui text-graphite">{typeof caption === 'string' ? <MdInline text={caption} /> : caption}</figcaption>
          {/* Capped at the row's width, so on a phone the buttons wrap instead of pushing the page sideways. */}
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1">
            {controls}
            {describe && (
              <button
                type="button"
                onClick={() => setDescribing((d) => !d)}
                aria-expanded={describing}
                className="rounded-control px-2 py-1 text-ui text-blueprint hover:bg-blueprint-wash"
              >
                {describing ? 'Hide description' : 'Describe this diagram'}
              </button>
            )}
            {legend && (
              <Link to="/reference/uml-legend" className="rounded-control px-2 py-1 text-ui text-blueprint hover:bg-blueprint-wash">
                UML legend
              </Link>
            )}
          </div>
        </div>
      )}
      {describing && describe && (
        <ul className="mt-3 list-disc space-y-1 border-l-[3px] border-rule pl-8 text-ui text-ink">
          {describe.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
    </figure>
  );
}
