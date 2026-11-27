package texteditor;

import texteditor.editor.Editor;

/** Runs every part: typing and deleting in a gap buffer, undo and redo, and a replace-all undone in one step. */
public final class Main {
    public static void main(String[] args) {
        Editor editor = new Editor();
        editor.insert("the cat sat on the mat");
        show("type a line", editor);
        editor.moveTo(4);
        editor.delete(3);
        editor.insert("dog");
        show("replace \"cat\" by hand at 4", editor);
        editor.undo();
        editor.undo();
        show("undo twice", editor);

        editor.moveTo(0);
        int replaced = editor.replaceAll("at", "AT");
        show("replaceAll(\"at\", \"AT\") replaced " + replaced, editor);
        editor.undo();
        show("one undo", editor);
        editor.redo();
        show("redo", editor);
        System.out.println("replaceAll(\"zebra\", \"x\") replaced " + editor.replaceAll("zebra", "x"));
    }

    private static void show(String step, Editor editor) {
        System.out.println(step + ": \"" + editor.text() + "\", cursor " + editor.cursor());
    }
}
