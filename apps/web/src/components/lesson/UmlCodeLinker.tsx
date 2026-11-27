import { useMemo, useState } from 'react';
import type { JavaFileRef, UmlDiagram as UmlDiagramData } from '@content/types';
import { CodeLines } from '@/components/code/CodeLines';
import { UmlDiagram } from '@/components/diagram/UmlDiagram';
import { classNameOfFile } from '@/components/visualizers/dependencies';
import { MdInline } from '@/lib/markdown';
import { cn, fileName } from '@/lib/util';
import { linkRelationsToCode } from './umlCodeLinks';

type Props = { diagram: UmlDiagramData; files: JavaFileRef[]; title: string; caption: string };

/**
 * A class diagram above the code it describes. Pointing at a line that creates a relationship (a
 * field, a parameter, an `implements` clause) lights up that arrow; clicking a class opens its file.
 * The list of arrows under the code does the same from the keyboard.
 */
export function UmlCodeLinker({ diagram, files, title, caption }: Props) {
  const links = useMemo(() => linkRelationsToCode(diagram, files), [diagram, files]);
  // Open on the first file that creates an arrow, so there is something to point at straight away.
  const [active, setActive] = useState(() => files.find((f) => links.some((l) => l.path === f.path))?.path ?? files[0]?.path ?? '');
  const [hovered, setHovered] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const file = files.find((f) => f.path === active) ?? files[0];
  if (!file) return null;

  const relationId = hovered ?? chosen;
  const relation = diagram.relations.find((r) => r.id === relationId);
  const relationLinks = relationId ? links.filter((l) => l.relationId === relationId) : [];
  // A two-way link has a line in each class; show the one in the open file when there is one.
  const link = relationLinks.find((l) => l.path === file.path) ?? relationLinks[0];
  const nameOf = (id: string) => diagram.classes.find((c) => c.id === id)?.name ?? id;
  const linesHere = new Map(links.filter((l) => l.path === file.path).map((l) => [l.line, l.relationId]));
  const linkedFile = link ? files.find((f) => f.path === link.path) : undefined;
  const linkedText = link && linkedFile ? (linkedFile.source.split('\n')[link.line - 1] ?? '').trim() : '';

  const choose = (id: string | null) => {
    setChosen(id);
    const target = id ? links.find((l) => l.relationId === id) : undefined;
    if (target) setActive(target.path);
  };

  return (
    <div className="flex flex-col gap-3">
      <UmlDiagram
        diagram={diagram}
        title={title}
        highlight={relation ? [relation.id, relation.from, relation.to] : undefined}
        onClassClick={(cls) => {
          const match = files.find((f) => classNameOfFile(f.path) === cls.name);
          if (match) setActive(match.path);
        }}
      />
      <div className="overflow-hidden rounded-panel border border-rule bg-paper">
        <div className="scrollbar-thin flex overflow-x-auto border-b border-rule px-2 pt-1.5" role="tablist" aria-label="Files">
          {files.map((f) => (
            <button
              key={f.path}
              type="button"
              role="tab"
              aria-selected={f.path === file.path}
              title={f.path}
              onClick={() => setActive(f.path)}
              className={cn(
                'shrink-0 border-b-2 px-2.5 pt-1 pb-2 font-mono text-[13px]',
                f.path === file.path ? 'border-blueprint text-ink' : 'border-transparent text-graphite hover:text-ink',
              )}
            >
              {fileName(f.path)}
            </button>
          ))}
        </div>
        <div className="scrollbar-thin overflow-x-auto py-3">
          <CodeLines
            source={file.source}
            onLineHover={(line) => setHovered(line === null ? null : (linesHere.get(line) ?? null))}
            lineClass={(n) =>
              relationLinks.some((l) => l.path === file.path && l.line === n) ? 'bg-signal-wash' : linesHere.has(n) ? 'shadow-[inset_3px_0_0_var(--color-blueprint)]' : undefined
            }
          />
        </div>
      </div>
      <p className="min-h-[1.5rem] text-ui text-ink" aria-live="polite">
        {relation && link ? (
          <>
            <code className="font-mono text-[13px]">{linkedText}</code> in {fileName(link.path)} creates the {relation.kind} from {nameOf(relation.from)} to {nameOf(relation.to)}.
          </>
        ) : links.length > 0 ? (
          <span className="text-graphite">Lines with a blue edge create an arrow. Point at one, or pick an arrow below.</span>
        ) : null}
      </p>
      {links.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Arrows in the diagram">
          {diagram.relations
            .filter((r) => links.some((l) => l.relationId === r.id))
            .map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  aria-pressed={chosen === r.id}
                  aria-label={`${nameOf(r.from)} to ${nameOf(r.to)}, ${r.kind}${r.field ? `, from ${r.field}` : ''}`}
                  onClick={() => choose(chosen === r.id ? null : r.id)}
                  className={cn(
                    'rounded-control border px-2.5 py-1 text-ui',
                    chosen === r.id ? 'border-blueprint bg-blueprint-wash text-ink' : 'border-rule text-ink hover:border-graphite',
                  )}
                >
                  {nameOf(r.from)} → {nameOf(r.to)}: {r.kind}
                  {r.field && <span className="font-mono text-[13px] text-graphite"> {r.field}</span>}
                </button>
              </li>
            ))}
        </ul>
      )}
      <p className="text-ui text-graphite">
        <MdInline text={caption} />
      </p>
    </div>
  );
}
