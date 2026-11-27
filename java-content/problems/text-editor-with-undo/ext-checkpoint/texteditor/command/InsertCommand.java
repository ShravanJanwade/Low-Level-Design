package texteditor.command;

import java.util.Objects;
import texteditor.buffer.GapBuffer;

/** Typing text at a position. Undoing deletes exactly that text again, leaving the cursor where it was. */
public final class InsertCommand implements EditCommand {
    private final int position;
    private final String text;

    public InsertCommand(int position, String text) {
        this.position = position;
        this.text = Objects.requireNonNull(text, "text");
    }

    @Override
    public void apply(GapBuffer buffer) {
        buffer.moveTo(position);
        buffer.insert(text);
    }

    @Override
    public void revert(GapBuffer buffer) {
        buffer.moveTo(position);
        buffer.deleteAfter(text.length());
    }
}
