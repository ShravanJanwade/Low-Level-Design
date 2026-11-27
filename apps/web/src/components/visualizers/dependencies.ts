/**
 * Finds the class-to-class dependencies in a set of Java files, the same way you would by eye:
 * a class depends on another when its code mentions that class by name. Comments and string
 * literals are ignored, so a Javadoc that mentions a class does not count as a dependency.
 */
import type { JavaFileRef } from '@content/types';

export type DependencyNode = { name: string; path: string; fanOut: number; fanIn: number };
export type DependencyEdge = { from: string; to: string };
export type DependencyGraph = { nodes: DependencyNode[]; edges: DependencyEdge[] };

/** Removes comments, string literals and char literals, keeping line structure. */
export function stripNonCode(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, '')
    .replace(/"""[\s\S]*?"""/g, '""')
    .replace(/"(?:[^"\\\n]|\\.)*"/g, '""')
    .replace(/'(?:[^'\\\n]|\\.)'/g, "''");
}

export function classNameOfFile(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1).replace(/\.java$/, '');
}

export function buildDependencyGraph(files: JavaFileRef[]): DependencyGraph {
  const sources = files.filter((f) => !f.path.endsWith('Test.java'));
  const names = sources.map((f) => classNameOfFile(f.path));
  const edges: DependencyEdge[] = [];
  for (const file of sources) {
    const from = classNameOfFile(file.path);
    const code = stripNonCode(file.source);
    for (const to of names) {
      if (to === from) continue;
      if (new RegExp(`(^|[^\\w$])${to}([^\\w$]|$)`).test(code)) edges.push({ from, to });
    }
  }
  const nodes = sources.map((f) => {
    const name = classNameOfFile(f.path);
    return {
      name,
      path: f.path,
      fanOut: edges.filter((e) => e.from === name).length,
      fanIn: edges.filter((e) => e.to === name).length,
    };
  });
  return { nodes, edges };
}

/**
 * Column for each class: the longest chain of classes that depend on it. An edge that would close
 * a cycle is ignored for ranking, so mutual dependencies still get a stable place.
 */
export function layerRanks(names: string[], edges: { from: string; to: string }[]): Map<string, number> {
  const incoming = new Map(names.map((n) => [n, edges.filter((e) => e.to === n && e.from !== n).map((e) => e.from)]));
  const rank = new Map<string, number>();
  const visiting = new Set<string>();
  const visit = (name: string): number => {
    const known = rank.get(name);
    if (known !== undefined) return known;
    if (visiting.has(name)) return -1;
    visiting.add(name);
    const r = Math.max(0, ...(incoming.get(name) ?? []).map((from) => visit(from) + 1));
    visiting.delete(name);
    rank.set(name, r);
    return r;
  };
  names.forEach(visit);
  return rank;
}
