package texteditor.buffer;

/**
 * Text with a cursor, kept in one char array with a gap at the cursor. Typing and deleting at the
 * cursor only move the edges of the gap; moving the cursor carries the gap with it.
 */
public final class GapBuffer {

    public GapBuffer() {
        this(16);
    }

    public GapBuffer(int initialCapacity) {
        throw new UnsupportedOperationException("Part 1: make a char array with the gap covering all of it");
    }

    /** Types the text at the cursor, which ends up just after it. */
    public void insert(String text) {
        throw new UnsupportedOperationException("Part 1: copy the text into the gap, growing the array if needed");
    }

    /** Removes count characters before the cursor, like backspace, and returns them. */
    public String deleteBefore(int count) {
        throw new UnsupportedOperationException("Part 1: widen the gap backwards and return what it swallowed");
    }

    /** Removes count characters after the cursor, like the delete key, and returns them. */
    public String deleteAfter(int count) {
        throw new UnsupportedOperationException("Part 1: widen the gap forwards and return what it swallowed");
    }

    /** Moves the cursor; only the characters between the old and the new place are copied. */
    public void moveTo(int position) {
        throw new UnsupportedOperationException("Part 1: move the gap to the new position");
    }

    public int cursor() {
        throw new UnsupportedOperationException("Part 1: the cursor is where the gap starts");
    }

    public int length() {
        throw new UnsupportedOperationException("Part 1: the array's length minus the gap's");
    }

    /** The size of the array: the text plus the gap. */
    public int capacity() {
        throw new UnsupportedOperationException("Part 1: the length of the array");
    }

    /** The character at a position in the text, reading across the gap. */
    public char charAt(int index) {
        throw new UnsupportedOperationException("Part 1: skip over the gap for positions after the cursor");
    }

    /** The whole text, without the gap. */
    public String text() {
        throw new UnsupportedOperationException("Part 1: join the text before and after the gap");
    }
}
