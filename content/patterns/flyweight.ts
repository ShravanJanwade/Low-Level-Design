import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { flyweightDiagram } from '../lessons/flyweight';

export const flyweightPattern: PatternEntry = {
  id: 'flyweight',
  name: 'Flyweight',
  family: 'structural',
  intent: 'Keep the state that many fine-grained objects share in a few immutable objects handed out by a factory, so each object stores only what is its own.',
  analogy: 'A font draws every letter e on a page from the same glyph; only the position of each letter changes.',
  lessonId: 'flyweight',
  diagram: flyweightDiagram,
  skeleton: unitFiles('lessons/lesson-6-7-flyweight/example', { only: ['DrinkType.java', 'DrinkTypes.java', 'Cup.java'] }),
  useWhen: [
    'You need a very large number of similar objects, and memory is a measured problem.',
    'Most of each object’s state is the same across many objects and can be made immutable.',
    'The state that differs can be kept small or passed in on each call.',
  ],
  avoidWhen: [
    'There are only a few dozen objects; the saving is tiny and the split costs clarity.',
    'The shared state must change for one object but not the others.',
    'Nobody has measured a memory problem yet.',
  ],
  inTheJdk: [
    { api: '`Integer.valueOf(int)`', explanation: 'Always returns cached objects for -128 to 127; autoboxing calls it.' },
    { api: '`String.intern()` and string literals', explanation: 'Equal strings share one pooled, immutable object.' },
  ],
  lookAlikes: [
    { pattern: 'Singleton', difference: 'A Singleton is one instance in total; a flyweight factory keeps one instance per key.' },
    { pattern: 'Object Pool', difference: 'An Object Pool lends mutable objects to one user at a time; flyweights are immutable and shared by everyone at once.' },
    { pattern: 'Prototype', difference: 'Prototype makes new objects by copying one; Flyweight avoids copies by sharing one.' },
  ],
  problems: ['Chess', 'Text editor with undo'],
};

export default flyweightPattern;
