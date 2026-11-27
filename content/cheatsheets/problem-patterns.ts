/**
 * Cheat sheet: the problem-to-pattern map (spec section 11). Built from content-meta.json, where each
 * problem's `patterns` is its walkthrough's "patterns used", so the sheet follows the bank as it
 * changes. It reads the metadata, never a problem module, which would pull in that problem's Java.
 */
import metaJson from '../generated/content-meta.json';
import type { ContentMeta, ProblemMeta } from '../meta-build';
import { PATTERN_CATALOG } from '../pattern-catalog';
import type { Block, ReferenceSheet } from '../types';

/** Every problem, in bank order. */
const problems: ProblemMeta[] = [...((metaJson as unknown as ContentMeta).problems ?? [])].sort((a, b) => a.number - b.number);

/** The tier names of spec section 7, as the Problems page shows them (apps/web/src/components/problem/labels.ts). */
const TIERS: { tier: ProblemMeta['tier']; name: string }[] = [
  { tier: 1, name: 'Foundations' },
  { tier: 2, name: 'Core interview problems' },
  { tier: 3, name: 'Hard and senior-level' },
];

/** Abbreviations in problem titles, spelled out the way each problem's prompt spells them. */
const ABBREVIATIONS: Record<string, string> = {
  LRU: 'least recently used',
  LFU: 'least frequently used',
  ATM: 'automated teller machine',
  'Q&A': 'question-and-answer',
  HTTP: 'Hypertext Transfer Protocol',
};

/** How many problems the reverse map names for each pattern. */
const EXAMPLES = 3;

const catalogNames = new Set(PATTERN_CATALOG.map((p) => p.name));
/** "A, B and C", or "A, B or C". */
const series = (items: string[], conjunction = 'and') => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${conjunction} ${items[items.length - 1]}`);
const listOrNone = (names: string[]) => (names.length > 0 ? names.join(', ') : 'None');
const link = (p: ProblemMeta) => `[${p.title}](/problems/${p.id})`;
const inTier = (tier: ProblemMeta['tier']) => problems.filter((p) => p.tier === tier);
const usedBy = (name: string) => problems.filter((p) => p.patterns.includes(name));
const flagships = problems.filter((p) => p.flagship);

/** "LRU stands for least recently used and ATM for automated teller machine.", for the abbreviations a tier's titles use. */
function spelledOut(tier: ProblemMeta['tier']): string {
  const words = new Set(inTier(tier).flatMap((p) => p.title.split(/\s+/)));
  const found = Object.entries(ABBREVIATIONS).filter(([short]) => words.has(short));
  return found.length > 0 ? ` ${series(found.map(([short, long], i) => `${short}${i === 0 ? ' stands' : ''} for ${long}`))}.` : '';
}

function tierCaption(tier: ProblemMeta['tier']): string {
  const lead =
    tier === TIERS[0]?.tier
      ? `Catalog patterns are the ${PATTERN_CATALOG.length} in the [Patterns catalog](/patterns); other techniques are habits such as Value Object and Dependency Injection. The ${flagships.length} flagship problems together cover the widest range of patterns.`
      : `${inTier(tier).length} problems, in bank order.`;
  return `${lead}${spelledOut(tier)}`;
}

function tierTable(tier: ProblemMeta['tier']): Block {
  return {
    kind: 'table',
    columns: ['Problem', 'Catalog patterns', 'Other techniques'],
    rows: inTier(tier).map((p) => [
      `${link(p)}${p.flagship ? ' (flagship)' : ''}`,
      listOrNone(p.patterns.filter((name) => catalogNames.has(name))),
      listOrNone(p.patterns.filter((name) => !catalogNames.has(name))),
    ]),
    caption: tierCaption(tier),
  };
}

/** Up to three problems that use a pattern, flagships first, shown in bank order. */
function examplesOf(name: string): string {
  const users = usedBy(name);
  const picked = [...users.filter((p) => p.flagship), ...users.filter((p) => !p.flagship)].slice(0, EXAMPLES).sort((a, b) => a.number - b.number);
  return picked.map(link).join(', ');
}

const used = PATTERN_CATALOG.filter((p) => usedBy(p.name).length > 0);
const unused = PATTERN_CATALOG.filter((p) => usedBy(p.name).length === 0).map((p) => p.name);

/** The three names that appear in the most problems, catalog patterns and techniques alike. */
const counts = new Map<string, number>();
for (const p of problems) for (const name of p.patterns) counts.set(name, (counts.get(name) ?? 0) + 1);
const top = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3);
const topText = series(top.map(([name, n], i) => (i === 0 ? `${name} (${n} problems)` : `${name} (${n})`)));

const closing = [
  `The most common entries are ${topText}.`,
  unused.length > 0 ? `No problem in the bank uses ${series(unused, 'or')}.` : '',
  unused.includes('Singleton') ? 'Expect to explain why a design skips Singleton: [trade-off phrases](/reference/trade-off-phrases) has the sentence.' : '',
];

const sheet: ReferenceSheet = {
  id: 'problem-patterns',
  title: 'Problem-to-pattern map',
  summary: `All ${problems.length} problems by tier, with the catalog patterns and other techniques each walkthrough uses, and where each pattern appears.`,
  kind: 'cheatSheet',
  lessons: ['choosing-patterns', 'explaining-choices'],
  sections: [
    ...TIERS.map(({ tier, name }) => ({ title: `Tier ${tier}: ${name}`, blocks: [tierTable(tier)] })),
    {
      title: 'Where each pattern appears',
      blocks: [
        {
          kind: 'table',
          columns: ['Pattern', 'Problems', 'For example'],
          rows: used.map((p) => [`[${p.name}](/patterns/${p.id})`, String(usedBy(p.name).length), examplesOf(p.name)]),
          caption: 'Catalog patterns in catalog order: creational, structural, then behavioral. Each row names up to three problems, flagships first.',
        },
        {
          kind: 'callout',
          tone: 'intuition',
          md: closing.filter(Boolean).join(' '),
        },
      ],
    },
  ],
};

export default sheet;
