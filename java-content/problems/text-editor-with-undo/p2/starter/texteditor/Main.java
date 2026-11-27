package texteditor;

import texteditor.editor.Editor;

/** Runs parts 1 and 2: typing, deleting and moving, then undo and redo of each edit. */
public final class Main {
    public static void main(String[] args) {
        Editor editor = new Editor();
        editor.insert("hello world");
        show("type \"hello world\"", editor);
        editor.moveTo(5);
        editor.insert(",");
        show("move to 5, type \",\"", editor);
        editor.moveTo(editor.text().length());
        editor.backspace(5);
        show("move to the end, backspace 5", editor);
        editor.insert("there");
        show("type \"there\"", editor);

        editor.undo();
        show("undo", editor);
        editor.undo();
        show("undo", editor);
        editor.redo();
        show("redo", editor);
        editor.insert("you");
        show("type \"you\"", editor);
        System.out.println("redo after a new edit: " + editor.redo());
    }

    private static void show(String step, Editor editor) {
        System.out.println(step + ": \"" + editor.text() + "\", cursor " + editor.cursor());
    }
}
