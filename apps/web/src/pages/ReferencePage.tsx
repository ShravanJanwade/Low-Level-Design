import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { Printer } from 'lucide-react';
import type { GlossaryTerm, ReferenceSheet, UmlDiagram as UmlDiagramData, UmlRelation } from '@content/types';
import { curriculum, outlineById } from '@content/curriculum';
import { GLOSSARY_CATEGORY_LABELS, glossary } from '@content/glossary';
import { isBuilt, lessonNumber, lessonPath, lessonTitle, loadReferenceSheet, referenceSheetById } from '@content/index';
import { UmlDiagram } from '@/components/diagram/UmlDiagram';
import { BlockView } from '@/components/lesson/BlockView';
import { cheatSheetLinks } from '@/components/reference/sheets';
import { APP_SHEETS, REFERENCE_PAGES } from '@/components/shell/nav';
import { buttonClass } from '@/components/ui/primitives';
import { ContentLoading } from '@/components/ui/Loading';
import { JAVAC_HELP_ENTRIES } from '@/lib/javacErrors';
import { useLoaded } from '@/lib/useContent';
import { cn } from '@/lib/util';
import { NotFoundPage } from './NotFoundPage';

/** The modules a term is used in, from the lessons it links. Problem-bank terms link no lesson. */
function termModules(term: GlossaryTerm): Set<string> {
  return new Set(term.lessons.flatMap((id) => outlineById.get(id)?.module ?? []));
}

/** The letter a term files under: A to Z, or # for anything else. */
function letterOf(term: GlossaryTerm): string {
  const first = term.term.trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(first) ? first : '#';
}

function GlossaryPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlossaryTerm['category'] | 'all'>('all');
  const [module, setModule] = useState<string>('all');
  const terms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...glossary]
      .sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }))
      .filter((t) => category === 'all' || t.category === category)
      .filter((t) => module === 'all' || (module === 'problems' ? t.lessons.length === 0 : termModules(t).has(module)))
      .filter((t) => !q || [t.term, t.definition, ...(t.aliases ?? [])].some((s) => s.toLowerCase().includes(q)));
  }, [query, category, module]);
  const firstOfLetter = useMemo(() => {
    const seen = new Map<string, string>();
    for (const t of terms) if (!seen.has(letterOf(t))) seen.set(letterOf(t), t.id);
    return seen;
  }, [terms]);

  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash) window.setTimeout(() => document.getElementById(hash)?.scrollIntoView({ block: 'center' }), 50);
  }, []);

  const categories = Object.keys(GLOSSARY_CATEGORY_LABELS) as GlossaryTerm['category'][];
  const select = 'h-10 min-w-0 max-w-full rounded-control border border-rule bg-paper px-2 text-ui text-ink';
  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-[70ch] text-[17px] leading-7 text-ink">
        {glossary.length} terms, each defined in 25 words or fewer. The same definitions appear when you hover a dotted-underlined term in a lesson.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <label className="min-w-[220px] flex-1">
          <span className="sr-only">Search the glossary</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search terms and definitions"
            className="h-10 w-full rounded-control border border-rule bg-paper px-3 text-ui text-ink placeholder:text-graphite"
          />
        </label>
        <label className="flex items-center gap-2 text-ui text-graphite">
          Topic
          <select value={category} onChange={(e) => setCategory(e.target.value as GlossaryTerm['category'] | 'all')} className={select}>
            <option value="all">All topics</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {GLOSSARY_CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 max-w-full items-center gap-2 text-ui text-graphite">
          Module
          <select value={module} onChange={(e) => setModule(e.target.value)} className={select}>
            <option value="all">All modules</option>
            {curriculum.map((m) => (
              <option key={m.id} value={m.id}>
                Module {m.number}: {m.title}
              </option>
            ))}
            <option value="problems">Only in the problem bank</option>
          </select>
        </label>
      </div>
      <nav aria-label="Jump to a letter" className="flex flex-wrap gap-1">
        {[...firstOfLetter.entries()].map(([letter, id]) => (
          <a key={letter} href={`#${id}`} className="min-w-8 rounded-control border border-rule px-2 py-1 text-center text-ui text-ink hover:border-graphite">
            {letter}
          </a>
        ))}
      </nav>
      <p className="text-ui text-graphite" role="status">
        {terms.length === glossary.length ? `Showing all ${terms.length} terms.` : `Showing ${terms.length} of ${glossary.length} terms.`}
      </p>
      <dl className="divide-y divide-rule border-y border-rule">
        {terms.map((t) => (
          // minmax(0, …) columns: an auto column grows to the longest code example and widens the page on a phone.
          <div key={t.id} id={t.id} className="grid scroll-mt-24 grid-cols-1 gap-1 py-4 target:bg-signal-wash md:grid-cols-[14rem_minmax(0,1fr)] md:gap-6">
            <dt className="min-w-0 font-bold text-ink [overflow-wrap:anywhere]">
              {t.term}
              <span className="block text-small font-normal text-graphite">{GLOSSARY_CATEGORY_LABELS[t.category]}</span>
            </dt>
            <dd className="flex min-w-0 flex-col gap-1.5 text-[17px] leading-7 text-ink">
              <p>{t.definition}</p>
              {/* Wraps instead of scrolling, so the whole example can be read without a scroll bar. */}
              {t.example && <code className="w-fit max-w-full rounded-control bg-paper px-2 py-1 font-mono text-[13px] text-ink [overflow-wrap:anywhere]">{t.example}</code>}
              {t.lessons.filter(isBuilt).length > 0 && (
                <p className="text-ui text-graphite">
                  Used in{' '}
                  {t.lessons.filter(isBuilt).map((id, i) => (
                    <span key={id}>
                      {i > 0 && ', '}
                      <Link to={lessonPath(id)} className="text-blueprint underline underline-offset-2">
                        {lessonTitle(id)}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
            </dd>
          </div>
        ))}
        {terms.length === 0 && <p className="py-6 text-ui text-graphite">No term matches that search. Try a shorter word.</p>}
      </dl>
    </div>
  );
}

function pairDiagram(kind: UmlRelation['kind'], fromName: string, toName: string, extra: Partial<UmlRelation> = {}): UmlDiagramData {
  const vertical = kind === 'inheritance' || kind === 'realization';
  return {
    classes: [
      { id: 'a', name: fromName, kind: 'class', x: 2, y: vertical ? 16 : 2, fields: [], methods: [] },
      { id: 'b', name: toName, kind: kind === 'realization' ? 'interface' : 'class', x: vertical ? 2 : 32, y: 2, fields: [], methods: [] },
    ],
    relations: [{ id: 'r', from: 'a', to: 'b', kind, ...extra }],
  };
}

const LEGEND_RELATIONS: { title: string; drawn: string; java: string; diagram: UmlDiagramData }[] = [
  { title: 'Association', drawn: 'Solid line; an open arrowhead shows navigability.', java: 'A field: class Order { private Customer customer; }', diagram: pairDiagram('association', 'Order', 'Customer', { navigable: true, toMultiplicity: '1' }) },
  { title: 'Aggregation', drawn: 'Solid line with a hollow diamond at the whole.', java: 'A collection of parts that can live on their own: List<Player> players', diagram: pairDiagram('aggregation', 'Team', 'Player', { fromMultiplicity: '1', toMultiplicity: '*' }) },
  { title: 'Composition', drawn: 'Solid line with a filled diamond at the whole.', java: 'Parts created and owned by the whole: rooms built in the House constructor', diagram: pairDiagram('composition', 'House', 'Room', { fromMultiplicity: '1', toMultiplicity: '1..*' }) },
  { title: 'Dependency', drawn: 'Dashed line with an open arrowhead.', java: 'A parameter or local variable: void cook(Knife knife)', diagram: pairDiagram('dependency', 'Chef', 'Knife') },
  { title: 'Inheritance', drawn: 'Solid line with a hollow triangle pointing to the parent.', java: 'class Espresso extends Drink', diagram: pairDiagram('inheritance', 'Espresso', 'Drink') },
  { title: 'Realization', drawn: 'Dashed line with a hollow triangle pointing to the interface.', java: 'class StudentPricing implements PricingStrategy', diagram: pairDiagram('realization', 'StudentPricing', 'PricingStrategy') },
];

const KINDS_DIAGRAM: UmlDiagramData = {
  classes: [
    { id: 'c', name: 'Order', kind: 'class', x: 2, y: 2, fields: [{ visibility: '-', name: 'id', type: 'String' }, { visibility: '-', name: 'count', type: 'int', isStatic: true }], methods: [{ visibility: '+', name: 'total', params: '', returns: 'long' }] },
    { id: 'a', name: 'Drink', kind: 'abstract', x: 26, y: 2, fields: [{ visibility: '#', name: 'size', type: 'Size' }], methods: [{ visibility: '+', name: 'price', params: '', returns: 'long', isAbstract: true }] },
    { id: 'i', name: 'Notifier', kind: 'interface', x: 50, y: 2, fields: [], methods: [{ visibility: '+', name: 'send', params: 'text: String', returns: 'void', isAbstract: true }] },
    { id: 'e', name: 'Size', kind: 'enum', x: 2, y: 22, fields: [], methods: [], constants: ['SMALL', 'LARGE'] },
    { id: 'r', name: 'Money', kind: 'record', x: 26, y: 22, fields: [{ visibility: '-', name: 'cents', type: 'long' }], methods: [{ visibility: '~', name: 'plus', params: 'other: Money', returns: 'Money' }] },
  ],
  relations: [],
};

function UmlLegendPage() {
  return (
    <div className="cheat-sheet flex flex-col gap-8">
      <section className="flex flex-col gap-4" aria-labelledby="boxes">
        <h2 id="boxes" className="text-h3 font-bold text-ink">
          Boxes
        </h2>
        <UmlDiagram diagram={KINDS_DIAGRAM} title="Class, abstract class, interface, enum and record cards" bare />
        <ul className="grid max-w-[880px] gap-x-8 gap-y-2 text-ui md:grid-cols-2 print:grid-cols-2">
          <li>
            <strong>Class:</strong> a white card with three compartments: name, fields, methods. A thin ink edge on top.
          </li>
          <li>
            <strong>Abstract class:</strong> the name in italics, plus «abstract». A graphite edge; abstract methods are italic too.
          </li>
          <li>
            <strong>Interface:</strong> «interface» above the name. A teal edge.
          </li>
          <li>
            <strong>Enum or record:</strong> «enum» or «record» above the name, with an amber or green edge. «record» is a Java-specific label.
          </li>
          <li>
            <strong>Visibility:</strong> + public, - private, # protected, ~ package-private.
          </li>
          <li>
            <strong>Static member:</strong> underlined, like <span className="font-mono text-[14px] underline">- count: int</span>.
          </li>
        </ul>
      </section>
      <section className="flex flex-col gap-6" aria-labelledby="lines">
        <h2 id="lines" className="text-h3 font-bold text-ink">
          Lines and arrowheads
        </h2>
        {/* Paper is narrower than the md breakpoint, so print keeps two columns explicitly. */}
        <div className="grid gap-x-8 gap-y-8 md:grid-cols-2 xl:grid-cols-3 print:grid-cols-2 print:gap-y-4">
          {LEGEND_RELATIONS.map((r) => (
            <div key={r.title} className="flex flex-col gap-2">
              <h3 className="text-h3 font-bold text-ink">{r.title}</h3>
              <UmlDiagram diagram={r.diagram} title={`${r.title} example`} bare maxWidth={420} />
              <p className="text-ui text-ink">{r.drawn}</p>
              <p className="font-mono text-[13px] text-graphite">{r.java}</p>
            </div>
          ))}
        </div>
        <p className="max-w-[70ch] text-ui text-ink">
          <strong>Multiplicity</strong> labels such as 1, 0..1, * and 1..* sit at each end of a line and say how many objects take part.
        </p>
      </section>
      <section className="flex max-w-[70ch] flex-col gap-3" aria-labelledby="other">
        <h2 id="other" className="text-h3 font-bold text-ink">
          Sequence and state diagrams
        </h2>
        <ul className="flex list-disc flex-col gap-1 pl-6 text-ui">
          <li>Sequence diagrams: lifelines are dashed, activation bars are narrow white boxes, and messages are numbered in time order.</li>
          <li>A synchronous call is a solid line with a filled arrowhead; an asynchronous message has an open arrowhead; a return is a dashed line.</li>
          <li>State diagrams: states are rounded boxes, transitions read event [guard] / action, a filled circle marks the start and a bullseye marks the end.</li>
        </ul>
      </section>
    </div>
  );
}

function JavacErrorsPage() {
  return (
    <div className="cheat-sheet flex flex-col gap-4">
      <p className="max-w-[70ch] text-[17px] leading-7 text-ink">
        When code fails to compile, the workspace shows javac's own message and, for these {JAVAC_HELP_ENTRIES.length} common errors, what it means and the usual fix.
      </p>
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-ui">
          <thead>
            <tr>
              {['The message starts', 'What it means', 'The usual fix'].map((c) => (
                <th key={c} scope="col" className="border-b border-ink/20 py-2 pr-4 align-bottom font-bold text-ink">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {JAVAC_HELP_ENTRIES.map((e) => (
              <tr key={e.code} className="border-b border-rule">
                <th scope="row" className="w-[28%] py-2 pr-4 align-top font-mono text-[13px] font-normal text-ink">
                  {e.title}
                </th>
                <td className="py-2 pr-4 align-top text-ink">{e.meaning}</td>
                <td className="py-2 align-top text-ink">{e.fix}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Reference → Cheat sheets: the fourteen sheets of spec section 11, each one dense page that prints cleanly. */
function CheatSheetIndex() {
  const sheets = cheatSheetLinks();
  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-[70ch] text-[17px] leading-7 text-ink">
        Each sheet condenses a topic into one dense page for a last look before an interview, and prints cleanly in light colors. Every sheet links back to the lessons it comes from.
      </p>
      <ul className="grid gap-3 md:grid-cols-2">
        {sheets.map((s) => (
          <li key={s.id}>
            <Link to={`/reference/${s.id}`} className="flex h-full flex-col gap-1 rounded-panel border border-rule p-4 hover:border-graphite">
              <span className="text-[17px] font-bold text-ink">{s.title}</span>
              <span className="text-ui text-graphite">{s.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One cheat sheet, or the Java quick reference, from its content module. */
function SheetPage({ sheet }: { sheet: ReferenceSheet }) {
  return (
    <div className="cheat-sheet flex flex-col gap-6">
      <p className="max-w-[70ch] text-[17px] leading-7 text-ink">{sheet.summary}</p>
      {sheet.sections.map((section, i) => (
        <section key={section.title} aria-labelledby={`sheet-section-${i}`} className="flex flex-col gap-3 break-inside-avoid-page">
          <h2 id={`sheet-section-${i}`} className="text-h3 font-bold text-ink">
            {section.title}
          </h2>
          {section.blocks.map((block, j) => (
            <BlockView key={j} block={block} />
          ))}
        </section>
      ))}
      {sheet.lessons.some(isBuilt) && (
        <p className="border-t border-rule pt-4 text-ui text-graphite">
          From{' '}
          {sheet.lessons.filter(isBuilt).map((id, i, all) => (
            <span key={id}>
              {i > 0 && (i === all.length - 1 ? ' and ' : ', ')}
              <Link to={lessonPath(id)} className="text-blueprint underline underline-offset-2">
                {lessonNumber(id)} {lessonTitle(id)}
              </Link>
            </span>
          ))}
          .
        </p>
      )}
    </div>
  );
}

function SheetRoute({ id }: { id: string }) {
  const loaded = useLoaded(`sheet:${id}`, () => loadReferenceSheet(id));
  if (loaded.status === 'loading') return <ContentLoading label="Loading the sheet" />;
  if (loaded.status !== 'ready' || !loaded.value) return <NotFoundPage />;
  return <SheetPage sheet={loaded.value} />;
}

/** What a Reference URL shows: one of Reference's own pages, an app-page cheat sheet, or a sheet module. */
function pageFor(id: string): { title: string; kicker: string; printable: boolean } | null {
  const own = REFERENCE_PAGES.find((p) => p.id === id);
  const app = APP_SHEETS[id];
  const sheet = referenceSheetById(id);
  if (id === 'uml-legend' || app) return { title: own?.title ?? app?.title ?? id, kicker: 'Cheat sheet', printable: true };
  if (sheet) return { title: sheet.title, kicker: sheet.kind === 'quickRef' ? 'Reference' : 'Cheat sheet', printable: true };
  if (own) return { title: own.title, kicker: 'Reference', printable: false };
  return null;
}

export function ReferencePage() {
  const { page = '' } = useParams();
  const current = pageFor(page);
  useEffect(() => {
    if (current) document.title = `${current.title} | Blueprint LLD`;
  }, [current]);
  if (!current) return <Navigate to="/reference/glossary" replace />;
  return (
    // Sheets take a wider column: their tables wrap less, so more of a sheet fits on one screen.
    <div className={cn('mx-auto flex flex-col gap-8 px-4 py-8 sm:px-8 lg:py-12', current.printable ? 'max-w-[1200px]' : 'max-w-[1040px]')}>
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <p className="text-ui text-graphite">{current.kicker}</p>
            <h1 className="font-display text-title-sm font-semibold text-ink sm:text-title">{current.title}</h1>
          </div>
          {current.printable && (
            <button type="button" className={cn(buttonClass.secondary, 'print:hidden')} onClick={() => window.print()}>
              <Printer size={16} strokeWidth={1.5} aria-hidden />
              Print this sheet
            </button>
          )}
        </div>
        <nav className="flex flex-wrap gap-1 border-b border-rule lg:hidden print:hidden" aria-label="Reference pages">
          {REFERENCE_PAGES.map((p) => (
            <Link key={p.id} to={`/reference/${p.id}`} className={cn('-mb-px border-b-2 px-3 py-2 text-ui', p.id === page ? 'border-blueprint text-ink' : 'border-transparent text-graphite')}>
              {p.title}
            </Link>
          ))}
        </nav>
      </header>
      {page === 'glossary' && <GlossaryPage />}
      {page === 'cheat-sheets' && <CheatSheetIndex />}
      {page === 'uml-legend' && <UmlLegendPage />}
      {page === 'javac-errors' && <JavacErrorsPage />}
      {referenceSheetById(page) && <SheetRoute key={page} id={page} />}
    </div>
  );
}
