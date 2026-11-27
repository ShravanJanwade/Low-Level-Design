package texteditor;

import texteditor.buffer.GapBuffer;

/** Runs part 1: typing, moving the cursor and deleting in a gap buffer, which grows when the gap runs out. */
public final class Main {
    public static void main(String[] args) {
        GapBuffer buffer = new GapBuffer(8);
        buffer.insert("hello world");
        show("type \"hello world\"", buffer);
        buffer.moveTo(5);
        buffer.insert(",");
        show("move to 5, type \",\"", buffer);
        buffer.moveTo(0);
        buffer.insert("> ");
        show("move to 0, type \"> \"", buffer);
        String removed = buffer.deleteAfter(2);
        show("delete \"" + removed + "\" after the cursor", buffer);
        buffer.moveTo(buffer.length());
        removed = buffer.deleteBefore(5);
        show("move to the end, backspace \"" + removed + "\"", buffer);
    }

    private static void show(String step, GapBuffer buffer) {
        System.out.println(step + ": \"" + buffer.text() + "\", cursor " + buffer.cursor()
                + ", capacity " + buffer.capacity());
    }
}
