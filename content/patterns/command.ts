import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { commandDiagram } from '../lessons/command';

export const commandPattern: PatternEntry = {
  id: 'command',
  name: 'Command',
  family: 'behavioral',
  intent: 'Turn a request into an object with execute and undo, so code that does not know what it does can queue it, log it, group it and reverse it.',
  analogy: 'A waiter writes your order on a ticket; the ticket waits its turn, the cook carries it out, and it can be voided or cooked again.',
  lessonId: 'command',
  diagram: commandDiagram,
  skeleton: unitFiles('lessons/lesson-7-3-command/example', { only: ['Command.java', 'SetPrice.java', 'MacroCommand.java', 'BoardEditor.java'] }),
  useWhen: [
    'You need undo and redo, a history of actions, or replay.',
    'Requests should wait in a queue, run later, or run on another thread.',
    'Several actions must act as one undoable step.',
  ],
  avoidWhen: [
    'A request runs once, right away, with no undo, queueing or logging.',
    'An action cannot be reversed exactly, such as sending an email.',
    'Reversing an action needs deep access to many objects; a snapshot is simpler.',
  ],
  inTheJdk: [
    { api: '`Runnable` and `Callable`, submitted to an `ExecutorService`', explanation: 'Each task is a request as an object, queued and run later by a worker thread.' },
    { api: '`javax.swing.undo.UndoManager` and `UndoableEdit`', explanation: 'Edits know how to undo and redo themselves; `CompoundEdit` groups them like a macro.' },
  ],
  lookAlikes: [
    { pattern: 'Strategy', difference: 'A Strategy is a rule a class keeps and calls repeatedly; a Command is one request, usually run once, then stacked or undone.' },
    { pattern: 'Memento', difference: 'A Memento saves a snapshot of state for undo; a Command saves just enough to reverse its own action.' },
    { pattern: 'Composite', difference: 'A macro command is a Composite of commands: a group of commands that is itself a command.' },
  ],
  problems: ['Tic-tac-toe', 'Task manager', 'Chess', 'Thread pool from scratch', 'Task scheduler', 'Text editor with undo'],
};

export default commandPattern;
