import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Command } from 'cmdk';
import MiniSearch from 'minisearch';
import { Search } from 'lucide-react';
import { exercises, lessonPath, lessons, loadSearchDocs, patterns, problemPath, referenceSheets, type SearchDoc } from '@content/index';
import { problemOutline } from '@content/problems/outline';
import { glossary } from '@content/glossary';
import { visualizers } from '@/components/visualizers/registry';
import { useResolvedTheme } from '@/lib/hooks';
import { useLoaded } from '@/lib/useContent';
import { useSettings } from '@/store/settings';
import { APP_SHEETS, PRACTICE_MODES, REFERENCE_PAGES } from './nav';

type Doc = { id: string; kind: string; title: string; text: string; section?: string; href?: string; action?: 'theme' | 'focus' };

/** Kinds the full-text index covers section by section; their title-only entries give way once it loads. */
const FULL_TEXT_KINDS = new Set(['Lessons', 'Problems', 'Patterns', 'Exercises', 'Cheat sheets']);

/** What the palette can find before the full-text index loads: titles and one-line summaries. */
function buildDocs(): Doc[] {
  return [
    ...lessons.map((l) => ({ id: `lesson:${l.id}`, kind: 'Lessons', title: `${l.number} ${l.title}`, text: `${l.idea} ${l.outcomes.join(' ')}`, href: lessonPath(l.id) })),
    ...patterns.map((p) => ({ id: `pattern:${p.id}`, kind: 'Patterns', title: p.name, text: p.intent, href: `/patterns/${p.id}` })),
    ...problemOutline.map((p) => ({ id: `problem:${p.id}`, kind: 'Problems', title: `${p.number} ${p.title}`, text: `${p.concepts} ${p.parts}`, href: problemPath(p.id) })),
    ...exercises.map((e) => ({ id: `exercise:${e.id}`, kind: 'Exercises', title: e.title, text: e.summary, href: `/workspace/${e.id}` })),
    ...referenceSheets.map((r) => ({ id: `sheet:${r.id}`, kind: 'Cheat sheets', title: r.title, text: r.summary, href: `/reference/${r.id}` })),
    ...Object.entries(APP_SHEETS).map(([id, s]) => ({ id: `sheet:${id}`, kind: 'Cheat sheets', title: s.title, text: s.summary, href: `/reference/${id}` })),
    ...glossary.map((t) => ({ id: `term:${t.id}`, kind: 'Glossary', title: t.term, text: `${t.definition} ${(t.aliases ?? []).join(' ')}`, href: `/reference/glossary#${t.id}` })),
    ...visualizers.map((v) => ({ id: `viz:${v.id}`, kind: 'Playground', title: v.title, text: v.summary, href: `/playground/${v.id}` })),
    ...REFERENCE_PAGES.map((r) => ({ id: `ref:${r.id}`, kind: 'Reference', title: r.title, text: r.summary, href: `/reference/${r.id}` })),
    ...PRACTICE_MODES.map((m) => ({ id: `practice:${m.id}`, kind: 'Practice', title: m.title, text: m.summary, href: `/practice/${m.id}` })),
    { id: 'page:settings', kind: 'Pages', title: 'Settings', text: 'runner address editor font size keybindings code intelligence autocomplete completion minimap word wrap reduced motion theme export import progress', href: '/settings' },
    { id: 'page:learn', kind: 'Pages', title: 'Learn: the curriculum', text: 'modules lessons path', href: '/learn' },
    { id: 'page:problems', kind: 'Pages', title: 'Problems', text: 'problem bank round styles', href: '/problems' },
    { id: 'action:theme', kind: 'Actions', title: 'Switch between light and dark theme', text: 'theme dark light mode', action: 'theme' },
    { id: 'action:focus', kind: 'Actions', title: 'Toggle focus mode', text: 'focus mode hide sidebars', action: 'focus' },
  ];
}

const GROUP_ORDER = ['Lessons', 'Problems', 'Exercises', 'Patterns', 'Cheat sheets', 'Playground', 'Glossary', 'Reference', 'Practice', 'Pages', 'Actions'];
const SEARCH_OPTIONS = { boost: { title: 4, section: 2 }, prefix: true, fuzzy: 0.2 };

/**
 * About 140 characters of the text where the most query words appear together, so a section that
 * mentions "lock" early still shows the line that matched "read lock never upgrades".
 */
function snippet(text: string, query: string): string {
  const words = [...new Set(query.toLowerCase().split(/\s+/).filter((w) => w.length > 1))];
  const lower = text.toLowerCase();
  const hits: { at: number; word: number }[] = [];
  words.forEach((w, word) => {
    for (let i = lower.indexOf(w); i >= 0 && hits.length < 500; i = lower.indexOf(w, i + 1)) hits.push({ at: i, word });
  });
  hits.sort((a, b) => a.at - b.at);
  // Slide a 90-character window over the hits and keep the start of the one with the most different
  // words. `inWindow` counts each word's hits in the window, so its size is the number of words.
  const inWindow = new Map<number, number>();
  let at = hits[0]?.at ?? 0;
  let best = 0;
  let j = 0;
  for (const hit of hits) {
    for (let next = hits[j]; next && next.at - hit.at <= 90; next = hits[++j]) inWindow.set(next.word, (inWindow.get(next.word) ?? 0) + 1);
    if (inWindow.size > best) [best, at] = [inWindow.size, hit.at];
    const left = (inWindow.get(hit.word) ?? 1) - 1;
    if (left === 0) inWindow.delete(hit.word);
    else inWindow.set(hit.word, left);
  }
  const start = Math.max(0, text.lastIndexOf(' ', Math.max(0, at - 30)));
  const cut = text.slice(start, start + 140).trim();
  return `${start > 0 ? '…' : ''}${cut}${start + 140 < text.length ? '…' : ''}`;
}

/** The query's words, marked where they appear in a snippet. */
function Highlighted({ text, query }: { text: string; query: string }) {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 1).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (words.length === 0) return <>{text}</>;
  const parts = text.split(new RegExp(`(${words.join('|')})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-[2px] bg-signal-wash text-ink">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

/** ⌘K / Ctrl+K: jump to any lesson, problem, pattern, exercise, sheet, glossary term or page, or search their full text. */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  /** The full-text index loads the first time the palette opens, and stays. */
  const [wantFullText, setWantFullText] = useState(false);
  const navigate = useNavigate();
  const settings = useSettings();
  const theme = useResolvedTheme();
  const docs = useMemo(buildDocs, []);
  const index = useMemo(() => {
    const search = new MiniSearch<Doc>({ fields: ['title', 'text'], storeFields: ['id'], searchOptions: { boost: { title: 3 }, prefix: true, fuzzy: 0.2 } });
    search.addAll(docs);
    return search;
  }, [docs]);
  const full = useLoaded(wantFullText ? 'search-docs' : null, loadSearchDocs);
  const fullDocs = full.status === 'ready' ? full.value : null;
  const fullIndex = useMemo(() => {
    if (!fullDocs) return null;
    const search = new MiniSearch<SearchDoc>({ fields: ['title', 'section', 'text'], storeFields: ['id'], searchOptions: SEARCH_OPTIONS });
    search.addAll(fullDocs);
    return { search, byId: new Map(fullDocs.map((d) => [d.id, d])) };
  }, [fullDocs]);

  useEffect(() => {
    if (open) setWantFullText(true);
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-command-palette', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-command-palette', onOpen);
    };
  }, []);

  const results = useMemo((): Doc[] => {
    if (!query.trim()) return docs.filter((d) => ['Lessons', 'Exercises', 'Pages', 'Actions'].includes(d.kind));
    const byId = new Map(docs.map((d) => [d.id, d]));
    const quick = index
      .search(query)
      .map((r) => byId.get(String(r.id)))
      .filter((d): d is Doc => Boolean(d))
      .filter((d) => !fullIndex || !FULL_TEXT_KINDS.has(d.kind));
    if (!fullIndex) return quick.slice(0, 30);
    // Every word must match where possible; a looser search keeps a typo from emptying the list.
    let hits = fullIndex.search.search(query, { combineWith: 'AND' });
    if (hits.length === 0) hits = fullIndex.search.search(query);
    const text = hits
      .map((r) => fullIndex.byId.get(String(r.id)))
      .filter((d): d is SearchDoc => Boolean(d))
      .slice(0, 24)
      .map((d) => ({ id: d.id, kind: d.kind, title: d.title, section: d.section, text: d.text, href: d.href }));
    return [...text, ...quick.slice(0, 12)];
  }, [query, docs, index, fullIndex]);

  const groups = GROUP_ORDER.map((kind) => ({ kind, items: results.filter((r) => r.kind === kind) })).filter((g) => g.items.length > 0);

  const choose = (doc: Doc) => {
    setOpen(false);
    setQuery('');
    if (doc.action === 'theme') settings.update({ theme: theme === 'dark' ? 'light' : 'dark' });
    else if (doc.action === 'focus') settings.update({ focusMode: !settings.focusMode });
    else if (doc.href) void navigate(doc.href);
  };

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command palette"
      shouldFilter={false}
      overlayClassName="fixed inset-0 z-50 bg-scrim"
      contentClassName="fixed top-[12vh] left-1/2 z-50 w-[min(680px,calc(100vw-32px))] -translate-x-1/2 overflow-hidden rounded-panel border border-rule bg-paper shadow-pop"
    >
      <div className="flex items-center gap-2 border-b border-rule px-4">
        <Search size={18} strokeWidth={1.5} className="text-graphite" aria-hidden />
        <Command.Input
          value={query}
          onValueChange={setQuery}
          placeholder="Search lessons, problems, patterns, sheets and terms"
          className="h-12 w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-graphite"
        />
      </div>
      <Command.List className="scrollbar-thin max-h-[60vh] overflow-y-auto p-2">
        <Command.Empty className="px-3 py-6 text-ui text-graphite">No matches. Try a class name, a pattern or a term such as hashCode.</Command.Empty>
        {groups.map((g) => (
          <Command.Group key={g.kind} heading={g.kind} className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-small [&_[cmdk-group-heading]]:text-graphite">
            {g.items.map((doc) => (
              <Command.Item
                key={doc.id}
                value={doc.id}
                onSelect={() => choose(doc)}
                className="flex cursor-pointer flex-col rounded-control px-3 py-2 text-ui text-ink data-[selected=true]:bg-blueprint-wash"
              >
                <span>
                  {doc.title}
                  {doc.section && <span className="text-graphite">: {doc.section}</span>}
                </span>
                {doc.section && query.trim() && (
                  <span className="line-clamp-2 text-small text-graphite">
                    <Highlighted text={snippet(doc.text, query)} query={query} />
                  </span>
                )}
                {doc.kind === 'Glossary' && <span className="line-clamp-1 text-small text-graphite">{doc.text.split('. ')[0]}</span>}
              </Command.Item>
            ))}
          </Command.Group>
        ))}
      </Command.List>
      <p className="border-t border-rule px-4 py-2 text-small text-graphite" aria-live="polite">
        {full.status === 'loading' && wantFullText ? 'Loading the full text of every lesson and problem…' : fullIndex ? 'Searching the full text of every lesson, problem, pattern and sheet.' : 'Searching titles and summaries.'}
      </p>
    </Command.Dialog>
  );
}
