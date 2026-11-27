import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { mementoDiagram } from '../lessons/memento';

export const mementoPattern: PatternEntry = {
  id: 'memento',
  name: 'Memento',
  family: 'behavioral',
  intent: 'Let an object save its state into a snapshot that only it can read, so other code can keep the snapshot and later restore the object without seeing its fields.',
  analogy: 'A game’s save file puts you back where you were, and only the game can read it; you keep the slots, the game does the restoring.',
  lessonId: 'memento',
  diagram: mementoDiagram,
  skeleton: unitFiles('lessons/lesson-7-9-memento/example', { only: ['Cart.java', 'CartHistory.java'] }),
  useWhen: [
    'You need undo, rollback or checkpoints.',
    'Saving the whole state is cheap, and restoring it is simpler than reversing each change.',
    'The state must stay private to the object that owns it.',
  ],
  avoidWhen: [
    'The state is large and each change is small; store the changes instead.',
    'Every change has an easy inverse; undo through commands is lighter.',
    'The object is immutable; old versions are already snapshots.',
  ],
  inTheJdk: [
    { api: '`javax.swing.undo.StateEditable` and `StateEdit`', explanation: 'The object stores and restores its own state in a `Hashtable`; the `StateEdit` keeps the states for undo and redo.' },
    { api: '`java.io.Serializable` with `writeObject` and `readObject`', explanation: 'The class decides what goes into its saved bytes and how to read them back.' },
  ],
  lookAlikes: [
    { pattern: 'Command', difference: 'A command undoes by running the inverse of its change; a memento undoes by restoring a saved copy of the whole state.' },
    { pattern: 'Prototype', difference: 'Prototype copies an object to get a new working object; a memento is a frozen copy that only the originator reads, kept to go back in time.' },
  ],
  problems: ['Text editor with undo', 'Key-value store with transactions'],
};

export default mementoPattern;
