/**
 * Cheat sheet: look-alike patterns side by side (spec section 11). Each row is a pair or trio that
 * shares a shape, the one question that tells them apart, and the pattern each answer points to.
 * The rows condense the lookAlikes of each entry in content/patterns/<id>.ts and the comparisons in
 * lesson 7.13. Every name is checked against content/pattern-catalog.ts when the module loads.
 */
import { PATTERN_CATALOG, catalogItemByName } from '../pattern-catalog';
import type { ReferenceSheet } from '../types';

type Group = { names: string[]; question: string; answers: string[] };

/** One row: the look-alikes, the question, and each answer with the pattern it points to, in the same order. */
function row({ names, question, answers }: Group): string[] {
  for (const name of names) if (!catalogItemByName(name)) throw new Error(`look-alike-patterns: "${name}" is not a pattern in content/pattern-catalog.ts`);
  if (answers.length !== names.length) throw new Error(`look-alike-patterns: ${names.join(', ')} needs one answer per pattern`);
  return [names.join(', '), question, answers.map((answer, i) => `${answer} → **${names[i]}**`).join('; ')];
}

const COLUMNS = ['Look-alikes', 'The one question', 'Answers'];

const sheet: ReferenceSheet = {
  id: 'look-alike-patterns',
  title: 'Look-alike patterns',
  summary: 'Patterns that share a shape, side by side, with the one question that tells each pair or trio apart.',
  kind: 'cheatSheet',
  lessons: [...new Set([...PATTERN_CATALOG.map((p) => p.lessonId), 'choosing-patterns'])],
  sections: [
    {
      title: 'Behavior and requests',
      blocks: [
        {
          kind: 'table',
          caption: 'Most of these hold an interface and call it, so their class diagrams match. Ask who decides, and what is kept.',
          columns: COLUMNS,
          rows: [
            { names: ['Strategy', 'State', 'Command'], question: 'Who decides, and is the request kept?', answers: ['the caller picks a rule once', 'the object switches itself as events arrive', 'each request is an object to queue, log or undo'] },
            { names: ['Strategy', 'Template Method'], question: 'Can the step change at run time?', answers: ['yes, it is injected', 'no, the subclass you pick fixes it'] },
            { names: ['Strategy', 'Bridge'], question: 'Does one thing vary, or two?', answers: ['one algorithm', 'two hierarchies that both grow'] },
            { names: ['Strategy', 'Specification'], question: 'Is it a yes-or-no rule meant to be combined?', answers: ['no, one swappable algorithm', 'yes, joined with and, or and not'] },
            { names: ['Strategy', 'Null Object'], question: 'Does it stand in for no behavior at all?', answers: ['no, it is one of several real behaviors', 'yes, it does nothing, so callers skip null checks'] },
            { names: ['Command', 'Memento'], question: 'Undo by reversing, or by restoring?', answers: ['each action runs its own inverse', 'a saved copy of the state goes back'] },
          ].map(row),
        },
      ],
    },
    {
      title: 'Wrappers',
      blocks: [
        {
          kind: 'table',
          caption: 'Each holds another object and forwards calls to it, so the code looks almost the same.',
          columns: COLUMNS,
          rows: [
            { names: ['Decorator', 'Proxy', 'Adapter'], question: 'What is the wrapper for?', answers: ['adding behavior, same interface', 'controlling access, same answers', 'changing the interface'] },
            { names: ['Adapter', 'Facade'], question: 'Is there already an interface to fit?', answers: ['yes, one class is made to fit it', 'no, a new, simpler one covers many classes'] },
            { names: ['Adapter', 'Bridge'], question: 'Fitted afterwards, or designed in?', answers: ['afterwards, so existing classes work together', 'up front, so both sides can grow apart'] },
            { names: ['Decorator', 'Composite'], question: 'How many objects does it hold?', answers: ['exactly one, and it adds to its answer', 'many children, and it combines their answers'] },
            { names: ['Decorator', 'Chain of Responsibility'], question: 'Can a link stop the request?', answers: ['no, every layer passes it on', 'yes, a handler may answer alone'] },
            { names: ['Proxy', 'Null Object'], question: 'Is there a real object behind it?', answers: ['yes, calls go through to it', 'no, it forwards nothing'] },
          ].map(row),
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'Name the difference out loud: "It adds no behavior, so it’s an adapter, not a decorator." Calling every wrapper a decorator is a common slip.',
        },
      ],
    },
    {
      title: 'Messages between objects',
      blocks: [
        {
          kind: 'table',
          caption: 'Each passes a message to other objects. They differ in who receives it, and in who knows whom.',
          columns: COLUMNS,
          rows: [
            { names: ['Observer', 'Mediator', 'Chain of Responsibility'], question: 'Who receives the message?', answers: ['every subscriber', 'whoever the hub’s rules choose', 'the first handler that takes it'] },
            { names: ['Facade', 'Mediator'], question: 'Do the parts know the object in the middle?', answers: ['no, it is a one-way front door', 'yes, they talk through it'] },
          ].map(row),
        },
      ],
    },
    {
      title: 'Making and reusing objects',
      blocks: [
        {
          kind: 'table',
          caption: 'Each keeps `new` out of the calling code, or avoids making new objects at all.',
          columns: COLUMNS,
          rows: [
            { names: ['Factory Method', 'Abstract Factory', 'Builder'], question: 'What is hard about creating it?', answers: ['choosing the class', 'keeping a family matched', 'many options, checked once'] },
            { names: ['Factory Method', 'Template Method'], question: 'Does the overridden step make an object?', answers: ['yes, often inside a template method', 'no, it is any other step'] },
            { names: ['Builder', 'Prototype'], question: 'Start from defaults, or from a copy?', answers: ['defaults, each option set by name', 'a finished object, changing what differs'] },
            { names: ['Singleton', 'Object Pool', 'Flyweight'], question: 'How many instances, and who uses each?', answers: ['one, used by everyone', 'a fixed set, one user at a time', 'one per value, immutable, shared by all'] },
            { names: ['Prototype', 'Memento'], question: 'What is the copy for?', answers: ['a new object that lives on its own', 'a private snapshot to go back to'] },
          ].map(row),
        },
      ],
    },
    {
      title: 'Trees and rules',
      blocks: [
        {
          kind: 'table',
          caption: 'Each works with a tree of objects.',
          columns: COLUMNS,
          rows: [
            { names: ['Composite', 'Iterator', 'Visitor'], question: 'Do you need the tree, a walk through it, or a new operation over it?', answers: ['the tree, asked like one object', 'a cursor, one element at a time', 'new operations over fixed node types'] },
            { names: ['Composite', 'Specification', 'Interpreter'], question: 'What does it add to a tree of objects?', answers: ['nothing: it is the tree shape', 'a meaning for each yes-or-no rule, plus and, or and not', 'a grammar that turns text into the tree'] },
          ].map(row),
        },
      ],
    },
  ],
};

export default sheet;
