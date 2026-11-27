package texteditor.command;

import java.util.Objects;
import texteditor.buffer.GapBuffer;

/**
 * Deleting the text that starts at a position. It keeps the removed text and where the cursor was,
 * so undoing puts both back, whether the deletion was a backspace or a forward delete.
 */
public final class DeleteCommand implements EditCommand {
    private final int start;
    private final String removed;
    private final int cursorBefore;

    public DeleteCommand(int start, String removed, int cursorBefore) {
        this.start = start;
        this.removed = Objects.requireNonNull(removed, "removed");
        this.cursorBefore = cursorBefore;
    }

    @Override
    public void apply(GapBuffer buffer) {
        buffer.moveTo(start);
        buffer.deleteAfter(removed.length());
    }

    @Override
    public void revert(GapBuffer buffer) {
        buffer.moveTo(start);
        buffer.insert(removed);
        buffer.moveTo(cursorBefore);
    }
}
