import { Link } from 'react-router';
import type { Block } from '@content/types';
import { isBuilt, lessonPath, lessonTitle } from '@content/index';
import { CodeBlock } from '@/components/code/CodeBlock';
import { MdInline } from '@/lib/markdown';

type QuickRef = Extract<Block, { kind: 'quickRef' }>;

/** "1" stands for every Java 1.x release; the rest are `javac --release` numbers. */
export const javaRelease = (since: number) => (since === 1 ? '1.x' : String(since));

/**
 * Rows of the Java quick reference: the feature, the first release that has it, and one line of
 * Java copied from a verified program, which opens below the table.
 */
export function QuickRefTable({ block }: { block: QuickRef }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left text-ui">
          <thead>
            <tr>
              <th scope="col" className="w-[34%] border-b border-ink/20 py-2 pr-4 align-bottom font-bold text-ink">
                Feature
              </th>
              <th scope="col" className="border-b border-ink/20 py-2 pr-4 align-bottom font-bold text-ink">
                Java
              </th>
              <th scope="col" className="border-b border-ink/20 py-2 align-bottom font-bold text-ink">
                Example
              </th>
            </tr>
          </thead>
          <tbody>
            {block.entries.map((e) => (
              <tr key={e.feature} className="border-b border-rule">
                <th scope="row" className="py-2 pr-4 align-top font-bold text-ink">
                  {e.feature}
                  {e.note && (
                    <span className="block text-small font-normal text-graphite">
                      <MdInline text={e.note} />
                    </span>
                  )}
                  {e.lessonId && isBuilt(e.lessonId) && (
                    <Link to={lessonPath(e.lessonId)} className="block text-small font-normal text-blueprint underline underline-offset-2 print:hidden">
                      {lessonTitle(e.lessonId)}
                    </Link>
                  )}
                </th>
                <td className="py-2 pr-4 align-top tabular-nums text-graphite">{javaRelease(e.since)}</td>
                <td className="py-2 align-top">
                  <code className="font-mono text-[13px] text-ink [overflow-wrap:anywhere]">{e.example.trim()}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details className="print:hidden">
        <summary className="cursor-pointer text-ui text-blueprint">The program these lines come from, as CI compiled and ran it</summary>
        <div className="mt-3">
          <CodeBlock files={block.source} output={block.output} />
        </div>
      </details>
    </div>
  );
}
