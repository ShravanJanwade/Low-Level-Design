package texteditor.command;

import texteditor.buffer.GapBuffer;

/** One edit to the text, recorded so it can be applied again and reversed exactly. */
public interface EditCommand {
    /** Makes the edit; also used to redo it. */
    void apply(GapBuffer buffer);

    /** Reverses the edit, putting back the text and the cursor as they were before it. */
    void revert(GapBuffer buffer);
}
