import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('command-order-edits');

export const commandOrderEditsExercise: Exercise = {
  id: 'command-order-edits',
  kind: 'kata',
  title: 'Undoable order edits at the till',
  minutes: 15,
  openFirst: 'dailygrind/edits/RemoveItem.java',
  lessonId: 'command',
  brief: `Customers at Daily Grind's till change their minds, so every edit to an \`Order\` must be undoable. Each edit is a command that implements \`OrderEdit\` (\`execute\`, \`undo\`, \`description\`), and \`AddItem\` is finished for you to copy. Complete the rest, all in \`dailygrind.edits\`:

- \`RemoveItem(order, index)\`: \`execute\` removes the line at \`index\` and remembers it; \`undo\` puts that same line back at the same index;
- \`ChangeSize(order, index, size)\`: \`execute\` replaces the line at \`index\` with the same drink in the new size and remembers the old line; \`undo\` puts the old line back;
- \`EditHistory\`, the invoker: \`run(edit)\` executes the edit, pushes it on an undo stack and clears the redo stack. \`undo()\` pops the newest edit, undoes it and pushes it on the redo stack; \`redo()\` does the reverse. Both throw \`IllegalStateException\` when their stack is empty, and \`canUndo()\` and \`canRedo()\` report whether they would work;
- an edit whose \`execute\` throws, such as removing a line that does not exist, must not end up in the history.

Leave \`Order\`, \`OrderLine\`, \`OrderEdit\` and \`Size\` unchanged. \`EditHistory\` must not mention \`Order\` or any concrete edit.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.edits.Main',
  hints: [
    'Copy the shape of `AddItem`. A command keeps its receiver and its arguments in final fields, plus one non-final field for what `execute` must save, such as `private OrderLine removed;` in `RemoveItem`.',
    'In `ChangeSize.execute`, read the old line first with `order.lineAt(index)`, then call `order.replaceAt(index, new OrderLine(old.drink(), size))`. Undo is a single `replaceAt` with the saved line.',
    'Give `EditHistory` two `Deque<OrderEdit>` fields backed by `ArrayDeque`. In `run`, call `execute` first and push only afterward, so an edit that throws never reaches the stack; then clear the redo stack. `undo` and `redo` check `isEmpty()` before they `pop`.',
  ],
  solutionNotes: `Each edit is a small command that holds its receiver, the \`Order\`, and saves exactly what it needs to reverse itself at the moment it runs: \`RemoveItem\` keeps the line it took out, and \`ChangeSize\` keeps the line it replaced. Saving at run time matters, because a command may be built long before it runs.

\`EditHistory\` is the invoker. It never touches the order and never asks what kind of edit it holds, which is why a new kind of edit, say a "swap milk" edit, needs no change to it. It pushes an edit only after \`execute\` succeeds, clears the redo stack whenever a new edit runs, and fails clearly when there is nothing to undo or redo. The design checks confirm that it keeps \`OrderEdit\` stacks and depends on neither \`Order\` nor any concrete edit.`,
  testLessons: {
    'dailygrind.edits.OrderEditsTest': 'command',
    'dailygrind.edits.OrderEditsHiddenTest': 'command',
    'dailygrind.edits.CommandDesignTest': 'command',
  },
};

export default commandOrderEditsExercise;
