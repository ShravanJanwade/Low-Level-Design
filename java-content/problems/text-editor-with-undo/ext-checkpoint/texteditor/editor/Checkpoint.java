package texteditor.editor;

/**
 * A saved state of the editor, the Memento pattern: callers can keep it and hand it back, but only
 * the editor, in the same package, can read what is inside.
 */
public final class Checkpoint {
    private final String text;
    private final int cursor;

    Checkpoint(String text, int cursor) {
        this.text = text;
        this.cursor = cursor;
    }

    String text() {
        return text;
    }

    int cursor() {
        return cursor;
    }
}
