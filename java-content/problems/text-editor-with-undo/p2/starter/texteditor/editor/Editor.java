package texteditor.editor;

/** Part 2: a text editor over a gap buffer, where every edit can be undone and redone. */
public final class Editor {

    /** Types text at the cursor. */
    public void insert(String text) {
        throw new UnsupportedOperationException("Part 2: record the insert as a command and apply it");
    }

    /** Deletes count characters before the cursor. */
    public void backspace(int count) {
        throw new UnsupportedOperationException("Part 2: record what backspace removes, so undo can put it back");
    }

    /** Deletes count characters after the cursor. */
    public void delete(int count) {
        throw new UnsupportedOperationException("Part 2: record what delete removes, so undo can put it back");
    }

    /** Moves the cursor; moving is not an edit, so it is not undone. */
    public void moveTo(int position) {
        throw new UnsupportedOperationException("Part 2: move the buffer's cursor");
    }

    /** Reverses the last edit not yet undone; false when there is none. */
    public boolean undo() {
        throw new UnsupportedOperationException("Part 2: revert the newest edit and keep it for redo");
    }

    /** Applies the last undone edit again; false when there is none. */
    public boolean redo() {
        throw new UnsupportedOperationException("Part 2: apply the newest undone edit again");
    }

    public String text() {
        throw new UnsupportedOperationException("Part 2: the buffer's text");
    }

    public int cursor() {
        throw new UnsupportedOperationException("Part 2: the buffer's cursor");
    }
}
