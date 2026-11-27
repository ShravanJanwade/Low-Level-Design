package texteditor.buffer;

import java.util.Objects;

/**
 * Text with a cursor, kept in one char array with a gap at the cursor. Typing and deleting at the
 * cursor only move the edges of the gap; moving the cursor carries the gap with it.
 */
public final class GapBuffer {
    private static final int DEFAULT_CAPACITY = 16;

    private char[] chars;
    private int gapStart; // the cursor: the text before it fills chars[0..gapStart)
    private int gapEnd; // the text after the cursor fills chars[gapEnd..chars.length)

    public GapBuffer() {
        this(DEFAULT_CAPACITY);
    }

    public GapBuffer(int initialCapacity) {
        if (initialCapacity < 1) {
            throw new IllegalArgumentException("The capacity must be at least 1, got " + initialCapacity);
        }
        chars = new char[initialCapacity];
        gapEnd = initialCapacity;
    }

    /** Types the text at the cursor, which ends up just after it. */
    public void insert(String text) {
        Objects.requireNonNull(text, "text");
        ensureGap(text.length());
        text.getChars(0, text.length(), chars, gapStart);
        gapStart += text.length();
    }

    /** Removes count characters before the cursor, like backspace, and returns them. */
    public String deleteBefore(int count) {
        checkCount(count, gapStart, "before");
        gapStart -= count;
        return new String(chars, gapStart, count);
    }

    /** Removes count characters after the cursor, like the delete key, and returns them. */
    public String deleteAfter(int count) {
        checkCount(count, chars.length - gapEnd, "after");
        String removed = new String(chars, gapEnd, count);
        gapEnd += count;
        return removed;
    }

    /** Moves the cursor; only the characters between the old and the new place are copied. */
    public void moveTo(int position) {
        if (position < 0 || position > length()) {
            throw new IndexOutOfBoundsException("Position " + position + " is outside 0 to " + length());
        }
        if (position < gapStart) {
            int moving = gapStart - position;
            System.arraycopy(chars, position, chars, gapEnd - moving, moving);
            gapStart -= moving;
            gapEnd -= moving;
        } else if (position > gapStart) {
            int moving = position - gapStart;
            System.arraycopy(chars, gapEnd, chars, gapStart, moving);
            gapStart += moving;
            gapEnd += moving;
        }
    }

    public int cursor() {
        return gapStart;
    }

    public int length() {
        return chars.length - (gapEnd - gapStart);
    }

    /** The size of the array: the text plus the gap. */
    public int capacity() {
        return chars.length;
    }

    /** The character at a position in the text, reading across the gap. */
    public char charAt(int index) {
        if (index < 0 || index >= length()) {
            throw new IndexOutOfBoundsException("Index " + index + " is outside 0 to " + (length() - 1));
        }
        return index < gapStart ? chars[index] : chars[index + gapEnd - gapStart];
    }

    /** The whole text, without the gap. */
    public String text() {
        return new String(chars, 0, gapStart) + new String(chars, gapEnd, chars.length - gapEnd);
    }

    /** The text from one position up to another, read across the gap without moving it. */
    public String substring(int from, int to) {
        if (from < 0 || to > length() || from > to) {
            throw new IndexOutOfBoundsException("Range " + from + " to " + to + " is outside 0 to " + length());
        }
        StringBuilder part = new StringBuilder(to - from);
        for (int index = from; index < to; index++) {
            part.append(charAt(index));
        }
        return part.toString();
    }

    /** Doubles the array until the gap can take the new characters, so typing costs O(1) amortized. */
    private void ensureGap(int needed) {
        if (gapEnd - gapStart >= needed) {
            return;
        }
        int capacity = chars.length;
        while (capacity - length() < needed) {
            capacity *= 2;
        }
        char[] bigger = new char[capacity];
        int tail = chars.length - gapEnd;
        System.arraycopy(chars, 0, bigger, 0, gapStart);
        System.arraycopy(chars, gapEnd, bigger, capacity - tail, tail);
        gapEnd = capacity - tail;
        chars = bigger;
    }

    private static void checkCount(int count, int available, String side) {
        if (count < 0) {
            throw new IllegalArgumentException("A count cannot be negative, got " + count);
        }
        if (count > available) {
            throw new IllegalArgumentException("Only " + available + " characters are " + side + " the cursor, not " + count);
        }
    }
}
