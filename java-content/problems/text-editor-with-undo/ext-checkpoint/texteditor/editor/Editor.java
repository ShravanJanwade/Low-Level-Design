package texteditor.editor;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Objects;
import texteditor.buffer.GapBuffer;
import texteditor.command.DeleteCommand;
import texteditor.command.EditCommand;
import texteditor.command.InsertCommand;
import texteditor.command.MacroCommand;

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

    /** Replaces every match of target, left to right, as one edit; returns how many it replaced. */
    public int replaceAll(String target, String replacement) {
        Objects.requireNonNull(target, "target");
        Objects.requireNonNull(replacement, "replacement");
        if (target.isEmpty()) {
            throw new IllegalArgumentException("There is nothing to find in an empty target");
        }
        List<Integer> matches = matches(buffer.text(), target);
        if (matches.isEmpty()) {
            return 0;
        }
        List<EditCommand> steps = new ArrayList<>();
        int shift = 0;
        for (int match : matches) {
            int at = match + shift;
            steps.add(new DeleteCommand(at, target, at));
            steps.add(new InsertCommand(at, replacement));
            shift += replacement.length() - target.length();
        }
        execute(new MacroCommand(steps, buffer.cursor()));
        return matches.size();
    }

    /** A checkpoint of the text and the cursor as they are now, to come back to later. */
    public Checkpoint save() {
        return new Checkpoint(buffer.text(), buffer.cursor());
    }

    /** Goes back to a checkpoint as one edit, so going back can itself be undone. */
    public void restore(Checkpoint checkpoint) {
        Objects.requireNonNull(checkpoint, "checkpoint");
        String current = buffer.text();
        if (!current.equals(checkpoint.text())) {
            execute(new MacroCommand(List.of(new DeleteCommand(0, current, buffer.cursor()),
                    new InsertCommand(0, checkpoint.text())), buffer.cursor()));
        }
        buffer.moveTo(checkpoint.cursor());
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

    /** Where target starts in text, left to right; a match never overlaps the one before it. */
    private static List<Integer> matches(String text, String target) {
        List<Integer> found = new ArrayList<>();
        for (int at = text.indexOf(target); at >= 0; at = text.indexOf(target, at + target.length())) {
            found.add(at);
        }
        return found;
    }

    private static void checkCount(int count, int available, String side) {
        if (count < 0 || count > available) {
            throw new IllegalArgumentException("Can delete 0 to " + available + " characters " + side
                    + " the cursor, not " + count);
        }
    }
}
