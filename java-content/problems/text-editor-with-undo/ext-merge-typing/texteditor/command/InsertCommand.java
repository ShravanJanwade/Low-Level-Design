package texteditor.command;

import java.util.Objects;
import java.util.Optional;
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

    /**
     * One command for this insert and the next, when the next one continues the same word: it starts
     * where this one ended and is not a space. Typing "hello" then undoes as one step.
     */
    public Optional<InsertCommand> followedBy(InsertCommand next) {
        boolean continues = next.position == position + text.length() && !next.text.isBlank() && !text.isBlank();
        return continues ? Optional.of(new InsertCommand(position, text + next.text)) : Optional.empty();
    }
}
