package texteditor.editor;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;
import texteditor.buffer.GapBuffer;
import texteditor.command.DeleteCommand;
import texteditor.command.EditCommand;
import texteditor.command.InsertCommand;

/** A text editor over a gap buffer. Every edit runs as a command, so it can be undone and redone. */
public final class Editor {
    private final GapBuffer buffer = new GapBuffer();
    private final Deque<EditCommand> undoStack = new ArrayDeque<>();
    private final Deque<EditCommand> redoStack = new ArrayDeque<>();

    /** Types text at the cursor. */
    public void insert(String text) {
        Objects.requireNonNull(text, "text");
        if (!text.isEmpty()) {
            execute(new InsertCommand(buffer.cursor(), text));
        }
    }

    /** Deletes count characters before the cursor. */
    public void backspace(int count) {
        int cursor = buffer.cursor();
        checkCount(count, cursor, "before");
        if (count > 0) {
            execute(new DeleteCommand(cursor - count, buffer.substring(cursor - count, cursor), cursor));
        }
    }

    /** Deletes count characters after the cursor. */
    public void delete(int count) {
        int cursor = buffer.cursor();
        checkCount(count, buffer.length() - cursor, "after");
        if (count > 0) {
            execute(new DeleteCommand(cursor, buffer.substring(cursor, cursor + count), cursor));
        }
    }

    /** Moves the cursor; moving is not an edit, so it is not undone. */
    public void moveTo(int position) {
        buffer.moveTo(position);
    }

    /** Part 3: replaces every match of target, left to right, as one edit; returns how many it replaced. */
    public int replaceAll(String target, String replacement) {
        throw new UnsupportedOperationException("Part 3: record every replacement inside one command, so one undo reverses them all");
    }

    /** Reverses the last edit not yet undone; false when there is none. */
    public boolean undo() {
        if (undoStack.isEmpty()) {
            return false;
        }
        EditCommand edit = undoStack.pop();
        edit.revert(buffer);
        redoStack.push(edit);
        return true;
    }

    /** Applies the last undone edit again; false when there is none. */
    public boolean redo() {
        if (redoStack.isEmpty()) {
            return false;
        }
        EditCommand edit = redoStack.pop();
        edit.apply(buffer);
        undoStack.push(edit);
        return true;
    }

    public String text() {
        return buffer.text();
    }

    public int cursor() {
        return buffer.cursor();
    }

    /** Runs a new edit and records it; a new edit makes the undone ones impossible to redo. */
    private void execute(EditCommand edit) {
        edit.apply(buffer);
        undoStack.push(edit);
        redoStack.clear();
    }

    private static void checkCount(int count, int available, String side) {
        if (count < 0 || count > available) {
            throw new IllegalArgumentException("Can delete 0 to " + available + " characters " + side
                    + " the cursor, not " + count);
        }
    }
}
