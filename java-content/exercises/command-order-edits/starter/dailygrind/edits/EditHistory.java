package dailygrind.edits;

/** The invoker: runs order edits and keeps them on undo and redo stacks. Not written yet. */
public final class EditHistory {
    public void run(OrderEdit edit) {
        throw new UnsupportedOperationException("Execute the edit, push it on the undo stack, and clear the redo stack");
    }

    public void undo() {
        throw new UnsupportedOperationException("Pop the newest edit, undo it, and push it on the redo stack");
    }

    public void redo() {
        throw new UnsupportedOperationException("Pop the newest undone edit, execute it again, and push it on the undo stack");
    }

    public boolean canUndo() {
        throw new UnsupportedOperationException("Say whether there is an edit to undo");
    }

    public boolean canRedo() {
        throw new UnsupportedOperationException("Say whether there is an edit to redo");
    }
}
