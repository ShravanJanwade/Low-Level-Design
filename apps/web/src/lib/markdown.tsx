import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { InlineCode } from '@/components/code/InlineCode';
import { Term } from '@/components/glossary/Term';

/**
 * A deliberately small Markdown subset for lesson text: paragraphs, bullet and numbered lists,
 * **bold**, *italic*, `code`, [links](/path) and [[glossary terms]] (or [[term|shown text]]).
 * There is no raw HTML, so content can't inject markup.
 */
const INLINE =
  /(`[^`]+`)|(\*\*(.+?)\*\*)|(\[\[([^\]|]+)(?:\|([^\]]+))?\]\])|(\[([^\]]+)\]\(([^)\s]+)\))|(\*([^*\s][^*]*)\*)/g;

/** The same look as `.prose-lld a`. */
const MD_LINK = 'text-blueprint underline decoration-1 underline-offset-[3px]';

/**
 * `plain` renders code and glossary terms as static text, for places that are themselves
 * interactive (quiz options, buttons), where nested focusable elements would break.
 */
export function parseInline(text: string, key = 'i', plain = false): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let index = 0;
  for (const match of text.matchAll(INLINE)) {
    const at = match.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    const k = `${key}-${index++}`;
    if (match[1]) {
      out.push(
        <InlineCode key={k} plain={plain}>
          {match[1].slice(1, -1)}
        </InlineCode>,
      );
    } else if (match[2]) {
      out.push(<strong key={k}>{parseInline(match[3] ?? '', k, plain)}</strong>);
    } else if (match[4]) {
      const term = match[5] ?? '';
      out.push(
        plain ? (
          <span key={k}>{match[6] ?? term}</span>
        ) : (
          <Term key={k} term={term}>
            {match[6] ?? term}
          </Term>
        ),
      );
    } else if (match[7]) {
      const href = match[9] ?? '#';
      const label = parseInline(match[8] ?? '', k, plain);
      // Styled here, not only by .prose-lld, so a link reads as one in table cells, captions and cards too.
      out.push(
        href.startsWith('/') ? (
          <Link key={k} to={href} className={MD_LINK}>
            {label}
          </Link>
        ) : (
          <a key={k} href={href} target="_blank" rel="noreferrer" className={MD_LINK}>
            {label}
          </a>
        ),
      );
    } else if (match[10]) {
      out.push(<em key={k}>{parseInline(match[11] ?? '', k, plain)}</em>);
    }
    last = at + match[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type MdBlock = { kind: 'p'; text: string } | { kind: 'ul' | 'ol'; items: string[] };

export function parseBlocks(md: string): MdBlock[] {
  return md
    .trim()
    .split(/\n\s*\n/)
    .map((chunk) => chunk.split('\n').map((l) => l.trim()).filter(Boolean))
    .filter((lines) => lines.length > 0)
    .map((lines) => {
      if (lines.every((l) => l.startsWith('- '))) return { kind: 'ul', items: lines.map((l) => l.slice(2)) };
      if (lines.every((l) => /^\d+\.\s/.test(l))) return { kind: 'ol', items: lines.map((l) => l.replace(/^\d+\.\s/, '')) };
      return { kind: 'p', text: lines.join(' ') };
    });
}

/** Block-level Markdown. `lead` is prepended in bold to the first paragraph (callout labels). */
export function Md({ text, lead, className }: { text: string; lead?: string; className?: string }) {
  const blocks = parseBlocks(text);
  return (
    <div className={className}>
      {blocks.map((block, i) => {
        if (block.kind === 'p') {
          return (
            <p key={i}>
              {i === 0 && lead && <strong>{lead} </strong>}
              {parseInline(block.text, `p${i}`)}
            </p>
          );
        }
        const List = block.kind === 'ul' ? 'ul' : 'ol';
        return (
          <List key={i}>
            {block.items.map((item, j) => (
              <li key={j}>{parseInline(item, `l${i}-${j}`)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}

/** Inline-only Markdown, for short strings such as quiz options and table cells. */
export function MdInline({ text, plain = false }: { text: string; plain?: boolean }) {
  return <>{parseInline(text, 'i', plain)}</>;
}

/** Every [[glossary]] reference in a piece of Markdown, for content checks. */
export function glossaryRefs(md: string): string[] {
  return [...md.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)].map((m) => m[1] ?? '');
}
