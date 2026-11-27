/**
 * Cheat sheet: every pattern in the catalog on one page (spec section 11): the 23 classic patterns
 * plus Object Pool, Specification and Null Object, one table per family. The rows follow
 * content/pattern-catalog.ts, so names, families and links never drift from it, and each phrase
 * condenses that pattern's entry in content/patterns/<id>.ts.
 */
import { PATTERN_CATALOG } from '../pattern-catalog';
import type { ReferenceSheet } from '../types';

type Row = { intent: string; analogy: string; use: string; avoid: string };

/** One row per catalog pattern, by pattern id. */
const ROWS: Record<string, Row> = {
  singleton: { intent: 'Exactly one instance, one way to reach it', analogy: 'An airport’s single control tower', use: 'A second instance would be a real bug', avoid: 'Tests need fakes: create one and inject it' },
  'factory-method': { intent: 'Subclasses decide which class gets created', analogy: 'The kitchen decides how a margherita is made', use: 'One step’s product varies by subclass', avoid: 'There is one product class: call the constructor' },
  'abstract-factory': { intent: 'Create matching families without naming classes', analogy: 'Furniture sold in matching collections', use: 'Parts must come from one family, chosen once', avoid: 'New kinds of part keep arriving' },
  builder: { intent: 'Named steps, checked once in `build()`', analogy: 'A custom sandwich, checked and wrapped at the end', use: 'Many optional settings that depend on each other', avoid: 'Two or three values: a constructor or a record' },
  prototype: { intent: 'Copy a ready-made object, sharing nothing mutable', analogy: 'Photocopy a filled-in form, then edit the copy', use: 'New objects start almost like an existing one', avoid: 'The object is immutable: share it' },
  'object-pool': { intent: 'Lend a fixed set of costly objects, one caller at a time', analogy: 'Library copies: when all are out, you wait', use: 'Slow to create, or capped in number', avoid: 'The object is cheap: a pool adds leaks and locks' },
  adapter: { intent: 'Fit an existing class to the interface you expect', analogy: 'A travel plug adapter', use: 'A class does the job but has the wrong interface', avoid: 'You own both sides: change one' },
  decorator: { intent: 'Add behavior in layers behind the same interface', analogy: 'Milk and syrup on an espresso, still a coffee', use: 'Extras stack in any number and order', avoid: 'The extras only add data: keep a list' },
  facade: { intent: 'One simple entry point that runs a subsystem’s steps', analogy: 'A hotel concierge who books it all', use: 'Callers repeat the same steps over many parts', avoid: 'Callers need fine control of each part' },
  proxy: { intent: 'Same interface, controlling how calls reach the real object', analogy: 'A receptionist screening visitors', use: 'Calls are slow, costly or need permission', avoid: 'You want different answers: use Decorator' },
  composite: { intent: 'Items and groups share one interface, to any depth', analogy: 'A folder’s size, however deep it goes', use: 'A tree of groups, asked the same questions', avoid: 'The structure is flat: a list and a loop' },
  bridge: { intent: 'Split two independent dimensions into two hierarchies', analogy: 'Any remote works with any TV', use: 'A class varies two ways, both growing', avoid: 'Only one dimension varies: use Strategy' },
  flyweight: { intent: 'Share immutable common state among many objects', analogy: 'One glyph draws every letter e', use: 'Huge numbers of similar objects, memory measured', avoid: 'A few dozen objects, or nothing measured' },
  strategy: { intent: 'Swappable versions of an algorithm behind one interface', analogy: 'A maps app’s fastest, shortest or no-tolls route', use: 'The caller picks the version at run time', avoid: 'Only a number differs: pass the number' },
  observer: { intent: 'Announce changes to any number of subscribers', analogy: 'Channel subscribers alerted on every upload', use: 'Reactions to one change keep growing', avoid: 'One fixed reaction: call it directly' },
  command: { intent: 'A request as an object, with execute and undo', analogy: 'A waiter’s order ticket', use: 'Undo, redo, queues, logs or replay', avoid: 'It runs once, right away, never undone' },
  state: { intent: 'Each stage is a class that handles requests', analogy: 'A phone’s ring, buzz or silent mode', use: 'The same request acts differently per stage', avoid: 'Two or three simple stages: an enum' },
  'template-method': { intent: 'Fixed steps in a final method; subclasses fill the blanks', analogy: 'A pie recipe with a blank for the filling', use: 'Same steps, same order, a few differ', avoid: 'The step must change at run time: use Strategy' },
  'chain-of-responsibility': { intent: 'Pass a request along until a handler takes it', analogy: 'A help line that passes your call up', use: 'Several possible handlers; the sender must not choose', avoid: 'Two fixed checks: plain if statements' },
  iterator: { intent: 'Walk elements with a cursor, storage hidden', analogy: 'A remote’s next-channel button', use: 'Your own collection: ring buffer, tree, playlist', avoid: 'A List already holds them: return a view' },
  mediator: { intent: 'Objects talk through one hub that holds the rules', analogy: 'Pilots radio the tower, never each other', use: 'Direct references are turning into a web', avoid: 'Two or three objects: call directly' },
  memento: { intent: 'A private snapshot the owner can restore', analogy: 'A game save only the game can read', use: 'Undo, rollback or checkpoints', avoid: 'Big state, small changes: store the changes' },
  visitor: { intent: 'Each operation over fixed types in its own class', analogy: 'A tax inspector visiting different shops', use: 'Stable types, new operations keep arriving', avoid: 'New element types arrive often' },
  specification: { intent: 'Business rules as yes-or-no objects that combine', analogy: 'Shop filters you tick to combine', use: 'Filter rules combine in many ways', avoid: 'One fixed filter: a lambda is enough' },
  interpreter: { intent: 'A small language as classes, sentences as trees', analogy: 'Typed filters read once into a tree', use: 'Rules arrive as text at run time', avoid: 'The language is large or keeps growing' },
  'null-object': { intent: 'A do-nothing stand-in instead of null', analogy: 'A place card holding an empty seat', use: 'A missing collaborator should do nothing', avoid: 'Absence needs a reaction: fail fast or return `Optional`' },
};

const FAMILIES = [
  { family: 'creational', title: 'Creational: making objects' },
  { family: 'structural', title: 'Structural: wrapping and combining objects' },
  { family: 'behavioral', title: 'Behavioral: varying behavior and passing requests' },
] as const;

function rowFor(id: string): Row {
  const row = ROWS[id];
  if (!row) throw new Error(`patterns sheet: write the row for "${id}"`);
  return row;
}

if (PATTERN_CATALOG.some((p) => !FAMILIES.some((f) => f.family === p.family))) throw new Error('patterns sheet: a pattern has a family with no table');

const sheet: ReferenceSheet = {
  id: 'patterns',
  title: `All ${PATTERN_CATALOG.length} patterns`,
  summary: 'The 23 classic patterns plus Object Pool, Specification and Null Object: intent, analogy, when to use and when not to.',
  kind: 'cheatSheet',
  lessons: ['design-patterns-intro', ...new Set(PATTERN_CATALOG.map((p) => p.lessonId))],
  sections: FAMILIES.map(({ family, title }) => ({
    title,
    blocks: [
      {
        kind: 'table' as const,
        columns: ['Pattern', 'Intent', 'Analogy', 'Use when', 'Avoid when'],
        rows: PATTERN_CATALOG.filter((p) => p.family === family).map((p) => {
          const { intent, analogy, use, avoid } = rowFor(p.id);
          return [`[${p.name}](/patterns/${p.id})`, intent, analogy, use, avoid];
        }),
      },
    ],
  })),
};

export default sheet;
