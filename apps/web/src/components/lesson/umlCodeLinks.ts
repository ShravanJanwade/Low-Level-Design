/**
 * Finds the lines of Java that create each relationship in a class diagram: the field behind an
 * association, aggregation or composition, the parameter behind a dependency, the `extends` or
 * `implements` clause behind inheritance and realization, and, for a two-way association, the field
 * on the other side that points back.
 */
import type { JavaFileRef, UmlDiagram } from '@content/types';
import { classNameOfFile, stripNonCode } from '@/components/visualizers/dependencies';

export type CodeLink = { relationId: string; path: string; line: number }; // 1-based line

function word(name: string): RegExp {
  return new RegExp(`(^|[^\\w$])${name.replace(/\$/g, '\\$')}([^\\w$]|$)`);
}

/** The first line declaring `field` in the file, preferring one that also names the other class. */
function fieldLine(lines: string[], field: string, otherClass: string): number {
  const fieldWord = word(field);
  const otherWord = word(otherClass);
  const both = lines.findIndex((l) => fieldWord.test(l) && otherWord.test(l));
  return both >= 0 ? both : lines.findIndex((l) => fieldWord.test(l));
}

export function linkRelationsToCode(diagram: UmlDiagram, files: JavaFileRef[]): CodeLink[] {
  const nameOf = new Map(diagram.classes.map((c) => [c.id, c.name]));
  const fileOf = new Map(files.map((f) => [classNameOfFile(f.path), f]));
  const codeLines = (file: JavaFileRef) => stripNonCode(file.source).split('\n');
  const links: CodeLink[] = [];
  for (const rel of diagram.relations) {
    const fromName = nameOf.get(rel.from);
    const toName = nameOf.get(rel.to);
    if (!fromName || !toName) continue;
    const fromFile = fileOf.get(fromName);
    if (fromFile) {
      const lines = codeLines(fromFile);
      const find = (test: (line: string) => boolean, start = 0, end = lines.length - 1) => {
        for (let i = Math.max(start, 0); i <= Math.min(end, lines.length - 1); i += 1) if (test(lines[i] ?? '')) return i;
        return -1;
      };
      const toWord = word(toName);
      const declaration = find((l) => /\b(class|interface|enum|record)\b/.test(l) && word(fromName).test(l));
      let index = -1;
      if (rel.field) {
        index = fieldLine(lines, rel.field, toName);
      } else if (rel.kind === 'inheritance' || rel.kind === 'realization') {
        // The clause may wrap onto the lines after the declaration, up to the opening brace.
        const brace = find((l) => l.includes('{'), declaration);
        index = find((l) => toWord.test(l), declaration, brace < 0 ? declaration : brace);
      } else {
        index = find((l) => toWord.test(l), declaration + 1);
      }
      if (index >= 0) links.push({ relationId: rel.id, path: fromFile.path, line: index + 1 });
    }
    const toFile = rel.reverseField ? fileOf.get(toName) : undefined;
    if (rel.reverseField && toFile) {
      const index = fieldLine(codeLines(toFile), rel.reverseField, fromName);
      if (index >= 0) links.push({ relationId: rel.id, path: toFile.path, line: index + 1 });
    }
  }
  return links;
}
