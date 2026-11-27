import { BookOpen, Dumbbell, House, Library, Puzzle, Shapes, Waypoints, type LucideIcon } from 'lucide-react';

export type NavSection = { to: string; label: string; icon: LucideIcon; match: string };

/** The seven top-level sections (spec section 4). */
export const SECTIONS: NavSection[] = [
  { to: '/', label: 'Home', icon: House, match: '/' },
  { to: '/learn', label: 'Learn', icon: BookOpen, match: '/learn' },
  { to: '/patterns', label: 'Patterns', icon: Shapes, match: '/patterns' },
  { to: '/playground', label: 'Playground', icon: Waypoints, match: '/playground' },
  { to: '/problems', label: 'Problems', icon: Puzzle, match: '/problems' },
  { to: '/practice/flashcards', label: 'Practice', icon: Dumbbell, match: '/practice' },
  { to: '/reference/glossary', label: 'Reference', icon: Library, match: '/reference' },
];

/** Reference's own pages (spec section 4). The cheat sheets are listed under "Cheat sheets". */
export const REFERENCE_PAGES = [
  { id: 'glossary', title: 'Glossary', summary: 'Plain-English definitions, searchable and filterable by topic and module.' },
  { id: 'cheat-sheets', title: 'Cheat sheets', summary: 'Fourteen dense one-page summaries that print cleanly, for the night before an interview.' },
  { id: 'uml-legend', title: 'UML legend', summary: 'Every box, line, arrowhead and label used in the diagrams.' },
  { id: 'java-quick-reference', title: 'Java quick reference', summary: 'Every language feature the app uses, with a one-line example and the Java release that added it.' },
] as const;

/** Cheat sheets that are app pages rather than content modules, with their own title and summary. */
export const APP_SHEETS: Record<string, { title: string; summary: string }> = {
  'uml-legend': { title: 'UML notation', summary: 'Every box, line, arrowhead and label used in the diagrams.' },
  'javac-errors': { title: 'Common javac errors', summary: 'What the compiler is telling you, and the usual fix.' },
};

/** The fourteen cheat sheets of spec section 11, in the spec's order. */
export const CHEAT_SHEET_ORDER = [
  'uml-legend',
  'solid',
  'patterns',
  'look-alike-patterns',
  'which-pattern',
  'java-collections',
  'concurrency-toolkit',
  'code-smells',
  'clarifying-questions',
  'machine-coding',
  'problem-patterns',
  'time-budgets',
  'javac-errors',
  'trade-off-phrases',
] as const;

export const PRACTICE_MODES = [
  { id: 'flashcards', title: 'Flashcard reviews', summary: "Today's spaced-repetition queue." },
  { id: 'quiz', title: 'Mixed quiz', summary: 'Every Check yourself question from the lessons you have opened.' },
  { id: 'predict', title: 'Predict the output', summary: 'Read a short Java program and pick what it prints; CI ran each one for the answer.' },
  { id: 'spot', title: 'Spot the smell', summary: 'Click the lines that break a principle or hide a bug; every line is explained.' },
  { id: 'patterns', title: 'Which pattern fits?', summary: 'A design scenario and three or four patterns to choose from, every option explained.' },
  { id: 'order', title: 'Order the steps', summary: "Put a problem's main flow, or the interview framework, in order." },
  { id: 'uml', title: 'UML builder', summary: 'Draw class diagrams and get them checked, with partial credit.' },
  { id: 'exercises', title: 'Java exercises', summary: 'Every lesson exercise, with its status.' },
  { id: 'mock', title: 'Mock interviews', summary: 'Timed rounds in the five styles, scored with the rubric.' },
] as const;

export function isActive(pathname: string, match: string): boolean {
  if (match === '/') return pathname === '/';
  return pathname === match || pathname.startsWith(`${match}/`) || (match === '/learn' && pathname.startsWith('/workspace'));
}
