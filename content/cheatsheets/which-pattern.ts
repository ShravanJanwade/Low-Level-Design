/**
 * Cheat sheet: the "Which pattern?" flowchart (spec section 11). The tree is the one lesson 7.13
 * draws, imported from content/decisions/which-pattern.ts. The table of its leaves is walked from
 * that tree, and the patterns it leaves out come from content/pattern-catalog.ts, so a new leaf or a
 * new pattern fails the content test here until it has its note.
 */
import { PATTERN_CATALOG, catalogItemByName } from '../pattern-catalog';
import { whichPatternTree } from '../decisions/which-pattern';
import type { DecisionLeaf, DecisionNode, ReferenceSheet } from '../types';

type Leaf = { path: string[]; leaf: DecisionLeaf };

/** Every leaf of the tree, with the option labels that lead to it. */
function leavesOf(node: DecisionNode, path: string[] = []): Leaf[] {
  return node.options.flatMap(({ label, next }) => ('recommendation' in next ? [{ path: [...path, label], leaf: next }] : leavesOf(next, [...path, label])));
}

/** A pattern's name, linked to its catalog page. */
function patternLink(name: string): string {
  const item = catalogItemByName(name);
  if (!item) throw new Error(`which-pattern sheet: "${name}" is not a pattern in content/pattern-catalog.ts`);
  return `[${item.name}](/patterns/${item.id})`;
}

function noteFor<T>(notes: Record<string, T>, id: string, what: string): T {
  const note = notes[id];
  if (note === undefined) throw new Error(`which-pattern sheet: write the ${what} for "${id}"`);
  return note;
}

/** For each leaf of the tree, by leaf id: why the pattern fits, and the sign that a neighbor fits better. */
const LEAF_NOTES: Record<string, { because: string; unless: string }> = {
  builder: { because: 'Optional parts set by name, checked once in `build()`', unless: 'Two or three required values: a constructor or a record' },
  'factory-method': { because: 'Callers name an interface, never a concrete class', unless: `A whole family must match: ${patternLink('Abstract Factory')}` },
  adapter: { because: 'Their class does the job but has the wrong methods', unless: `You want one simple front over many classes: ${patternLink('Facade')}` },
  decorator: { because: 'Layers add behavior behind the same interface, in any order', unless: 'The extras only add data, such as a name and a price: keep a list' },
  proxy: { because: 'Same interface and answers; it decides whether and when to call', unless: `The wrapper should change the answers: ${patternLink('Decorator')}` },
  strategy: { because: 'The caller or configuration picks the rule and hands it in', unless: 'Only a number differs: pass it as a parameter' },
  state: { because: 'The object switches its own behavior as events arrive', unless: 'Two or three stages with little behavior: an enum' },
  command: { because: 'Each request becomes an object to queue, log or undo', unless: 'It runs once, right away, with no undo: call the method' },
};

/** For each catalog pattern the tree does not reach, by pattern id: the struggle it answers. */
const STRUGGLES: Record<string, string> = {
  singleton: 'Exactly one instance, and no startup code to pass it from',
  'abstract-factory': 'Several parts that must come from one matching family',
  prototype: 'New objects that start as near copies of a ready-made one',
  'object-pool': 'Costly objects, capped in number, borrowed and given back',
  facade: 'Callers driving many parts through the same steps',
  composite: 'A tree of items and groups, asked the same questions',
  bridge: 'A class that varies in two independent ways, both growing',
  flyweight: 'Huge numbers of similar objects, with memory measured',
  observer: 'Many reactions to one change, with listeners coming and going',
  'template-method': 'The same steps in the same order, with a few that differ',
  'chain-of-responsibility': 'One request, several possible handlers, and the sender must not pick',
  iterator: 'Walking your own collection without showing its storage',
  mediator: 'Objects whose references to each other have become a web',
  memento: 'Undo or rollback by restoring a saved, private copy',
  visitor: 'New operations over element types that never change',
  specification: 'Yes-or-no rules combined with and, or and not',
  interpreter: 'Rules or expressions that arrive as text',
  'null-object': 'A collaborator that is often missing, where doing nothing is right',
};

const FAMILIES = [
  { family: 'creational', caption: 'Creational: making objects' },
  { family: 'structural', caption: 'Structural: wrapping and combining objects' },
  { family: 'behavioral', caption: 'Behavioral: varying behavior and passing requests' },
] as const;

const LEAVES = leavesOf(whichPatternTree);
const inTree = new Set(LEAVES.map(({ leaf }) => leaf.recommendation));
const leftOut = PATTERN_CATALOG.filter((p) => !inTree.has(p.name));
if (leftOut.some((p) => !FAMILIES.some((f) => f.family === p.family))) throw new Error('which-pattern sheet: a pattern has a family with no table');

const sheet: ReferenceSheet = {
  id: 'which-pattern',
  title: 'Which pattern?',
  summary: 'The decision tree from lesson 7.13, where each of its answers leads, the struggles it leaves out, and when to use no pattern at all.',
  kind: 'cheatSheet',
  lessons: ['design-patterns-intro', 'choosing-patterns'],
  sections: [
    {
      title: 'Ask what the design struggles with',
      blocks: [
        {
          kind: 'decision',
          title: 'Which pattern?',
          tree: whichPatternTree,
          caption: 'Two questions narrow the struggle to a first guess. Check that guess against the change you expect most often.',
        },
      ],
    },
    {
      title: 'Where each answer leads',
      blocks: [
        {
          kind: 'table',
          caption: 'Each path through the tree, the pattern it ends in, and the sign that a simpler choice or a neighbor fits better.',
          columns: ['Your answers', 'First guess', 'Because', 'Think again if'],
          rows: LEAVES.map(({ path, leaf }) => {
            const note = noteFor(LEAF_NOTES, leaf.id, 'leaf note');
            return [path.join(' → '), patternLink(leaf.recommendation), note.because, note.unless];
          }),
        },
      ],
    },
    {
      title: 'Struggles the tree leaves out',
      blocks: [
        {
          kind: 'prose',
          md: `The tree reaches ${inTree.size} of the ${PATTERN_CATALOG.length} patterns in the catalog. Here are the other ${leftOut.length}, by the problem each one solves.`,
        },
        ...FAMILIES.map(({ family, caption }) => ({
          kind: 'table' as const,
          caption,
          columns: ['The struggle', 'Reach for'],
          rows: leftOut.filter((p) => p.family === family).map((p) => [noteFor(STRUGGLES, p.id, 'struggle'), patternLink(p.name)]),
        })),
      ],
    },
    {
      title: 'When no pattern is the answer',
      blocks: [
        {
          kind: 'table',
          columns: ['If', 'Then'],
          rows: [
            ['Nothing varies yet', 'Write plain code, and add the pattern when the second case arrives ([[rule-of-three|rule of three]])'],
            ['Only one value varies, such as a discount percentage', 'Pass it as a parameter'],
            ['The variation fits on one line', 'Use a lambda'],
            ['The cases are few and closed', 'Use an enum with behavior'],
            ['The pattern makes your most frequent change cost more', 'Drop it, as with Visitor over types that keep growing'],
          ],
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'Name each pattern together with the requirement that earned it. If you cannot say which change a pattern makes cheap, the simpler code is the better answer.',
        },
      ],
    },
  ],
};

export default sheet;
