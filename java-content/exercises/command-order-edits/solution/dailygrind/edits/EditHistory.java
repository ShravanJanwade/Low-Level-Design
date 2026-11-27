package dailygrind.edits;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;

/** The invoker: runs order edits and keeps them on undo and redo stacks. */
public final class EditHistory {
    private final Deque<OrderEdit> undoStack = new ArrayDeque<>();
    private final Deque<OrderEdit> redoStack = new ArrayDeque<>();

    /** Runs an edit; only an edit that succeeded becomes undoable. */
    public void run(OrderEdit edit) {
        Objects.requireNonNull(edit, "edit").execute();
        undoStack.push(edit);
        redoStack.clear();
    }

    public void undo() {
        if (undoStack.isEmpty()) {
            throw new IllegalStateException("Nothing to undo");
        }
        OrderEdit edit = undoStack.pop();
        edit.undo();
        redoStack.push(edit);
    }

    public void redo() {
        if (redoStack.isEmpty()) {
            throw new IllegalStateException("Nothing to redo");
        }
        OrderEdit edit = redoStack.pop();
        edit.execute();
        undoStack.push(edit);
    }

    public boolean canUndo() {
        return !undoStack.isEmpty();
    }

    public boolean canRedo() {
        return !redoStack.isEmpty();
    }
}
