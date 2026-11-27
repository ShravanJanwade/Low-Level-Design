/**
 * The glossary: plain-English definitions of 25 words or fewer, gathered from every file in
 * terms/. The same data powers the glossary page and the dotted-underline popovers in lessons.
 * New terms go in a terms/ file; ids must be unique across all files (the content test checks).
 */
import type { GlossaryTerm } from '../types';

const parts = import.meta.glob<{ default: GlossaryTerm[] }>('./terms/*.ts', { eager: true });

export const glossary: GlossaryTerm[] = Object.values(parts)
  .flatMap((m) => m.default ?? [])
  .sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));

const index = new Map<string, GlossaryTerm>();
for (const term of glossary) {
  for (const key of [term.id, term.term, ...(term.aliases ?? [])]) {
    if (!index.has(key.toLowerCase())) index.set(key.toLowerCase(), term);
  }
}

/** Finds a term by id, name or alias, case-insensitively. */
export function findTerm(key: string): GlossaryTerm | undefined {
  return index.get(key.trim().toLowerCase());
}

export const GLOSSARY_CATEGORY_LABELS: Record<GlossaryTerm['category'], string> = {
  java: 'Java',
  ood: 'Object-oriented design',
  uml: 'UML',
  patterns: 'Patterns',
  concurrency: 'Concurrency',
  interviews: 'Interviews',
  testing: 'Testing',
};
