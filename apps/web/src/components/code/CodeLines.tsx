import { Fragment, useMemo } from 'react';
import { lineMentions, tokenizeJavaLines, type TokenKind } from '@/lib/javaHighlight';
import { useHighlight } from '@/lib/hooks';
import { cn } from '@/lib/util';

const TOKEN_CLASS: Record<TokenKind, string> = {
  keyword: 'text-code-keyword',
  type: 'text-code-type',
  string: 'text-code-string',
  number: 'text-code-number',
  annotation: 'text-code-annotation',
  comment: 'text-code-comment italic',
  plain: '',
};

type Props = {
  source: string;
  /** 1-based line to mark as the current line (a step player's position). */
  activeLine?: number;
  /** Notes keyed by 1-based line, shown under their line when `showNotes` is on. */
  notes?: Record<number, string>;
  showNotes?: boolean;
  compact?: boolean;
  /** Extra classes per 1-based line, e.g. for spot-the-line questions. */
  lineClass?: (line: number) => string | undefined;
  onLineClick?: (line: number) => void;
  lineLabel?: (line: number) => string | undefined;
  /** Link lines to the shared hover highlight (prose and diagrams). */
  linked?: boolean;
  /** Called with the 1-based line under the pointer, and null when it leaves the code. */
  onLineHover?: (line: number | null) => void;
};

/** Read-only, highlighted Java with a line-number gutter. */
export function CodeLines({ source, activeLine, notes, showNotes, compact, lineClass, onLineClick, lineLabel, linked = true, onLineHover }: Props) {
  const lines = useMemo(() => tokenizeJavaLines(source), [source]);
  const rawLines = useMemo(() => source.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n'), [source]);
  const { symbol } = useHighlight();
  const gutter = String(lines.length).length;
  const text = compact ? 'text-[13px] leading-[20px]' : 'text-code';
  return (
    <div
      className={cn('font-mono', text)}
      role={onLineClick ? 'listbox' : undefined}
      aria-multiselectable={onLineClick ? true : undefined}
      onMouseLeave={onLineHover ? () => onLineHover(null) : undefined}
    >
      {lines.map((tokens, index) => {
        const number = index + 1;
        const raw = rawLines[index] ?? '';
        const mentioned = linked && symbol !== null && lineMentions(raw, symbol);
        const note = showNotes ? notes?.[number] : undefined;
        const interactive = Boolean(onLineClick);
        const extra = lineClass?.(number);
        const Row = interactive ? 'button' : 'div';
        return (
          <Fragment key={number}>
            <Row
              type={interactive ? 'button' : undefined}
              role={interactive ? 'option' : undefined}
              aria-selected={interactive ? extra?.includes('selected') : undefined}
              aria-label={interactive ? lineLabel?.(number) ?? `Line ${number}: ${raw.trim() || 'blank'}` : undefined}
              onClick={interactive ? () => onLineClick?.(number) : undefined}
              onMouseEnter={onLineHover ? () => onLineHover(number) : undefined}
              className={cn(
                'flex w-full min-w-max text-left',
                number === activeLine && 'bg-signal-wash',
                mentioned && number !== activeLine && 'bg-signal-wash',
                interactive && 'cursor-pointer hover:bg-ink-wash focus-visible:outline-offset-[-2px]',
                extra,
              )}
            >
              <span
                className={cn('shrink-0 select-none pr-4 pl-4 text-right tabular-nums text-graphite', number === activeLine && 'text-ink')}
                style={{ width: `${gutter + 3}ch` }}
                aria-hidden
              >
                {number}
              </span>
              <span className="whitespace-pre pr-6">
                {tokens.length === 0 ? ' ' : tokens.map((t, i) => (
                  <span key={i} className={TOKEN_CLASS[t.kind]}>
                    {t.text}
                  </span>
                ))}
              </span>
            </Row>
            {note && (
              <div className="flex w-full min-w-max">
                <span className="shrink-0" style={{ width: `${gutter + 3}ch` }} aria-hidden />
                <span className="mb-1 max-w-[60ch] border-l-[3px] border-blueprint py-1 pr-4 pl-3 font-sans text-ui whitespace-normal text-graphite">
                  {note}
                </span>
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
