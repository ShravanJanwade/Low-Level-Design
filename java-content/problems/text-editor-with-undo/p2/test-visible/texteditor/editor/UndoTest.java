package texteditor.editor;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Editor, part 2: undo and redo")
class UndoTest {
    private final Editor editor = new Editor();

    @Test
    @DisplayName("undo removes the last insert and puts the cursor back")
    void undoInsert() {
        editor.insert("hello");
        editor.moveTo(2);
        editor.insert("XY");

        assertTrue(editor.undo());

        assertEquals("hello", editor.text());
        assertEquals(2, editor.cursor());
    }

    @Test
    @DisplayName("undo brings back what backspace removed, with the cursor where it was")
    void undoBackspace() {
        editor.insert("hello");
        editor.backspace(3);

        editor.undo();

        assertEquals("hello", editor.text());
        assertEquals(5, editor.cursor());
    }

    @Test
    @DisplayName("undo of a forward delete puts the cursor back before the restored text")
    void undoDelete() {
        editor.insert("hello");
        editor.moveTo(1);
        editor.delete(3);

        editor.undo();

        assertEquals("hello", editor.text());
        assertEquals(1, editor.cursor());
    }

    @Test
    @DisplayName("redo applies an undone edit again")
    void redo() {
        editor.insert("hello");
        editor.backspace(2);
        editor.undo();

        assertTrue(editor.redo());

        assertEquals("hel", editor.text());
        assertEquals(3, editor.cursor());
    }

    @Test
    @DisplayName("several edits undo in reverse order")
    void reverseOrder() {
        editor.insert("a");
        editor.insert("b");
        editor.insert("c");

        editor.undo();
        assertEquals("ab", editor.text());
        editor.undo();
        assertEquals("a", editor.text());
    }

    @Test
    @DisplayName("a new edit after an undo clears what could be redone")
    void newEditClearsRedo() {
        editor.insert("one");
        editor.insert(" two");
        editor.undo();

        editor.insert(" three");

        assertFalse(editor.redo());
        assertEquals("one three", editor.text());
    }

    @Test
    @DisplayName("undo and redo with nothing to do return false and change nothing")
    void nothingToDo() {
        assertFalse(editor.undo());
        assertFalse(editor.redo());
        assertEquals("", editor.text());
    }

    @Test
    @DisplayName("moving the cursor is not an edit, so undo skips over it")
    void moveIsNotAnEdit() {
        editor.insert("hello");
        editor.moveTo(1);

        editor.undo();

        assertEquals("", editor.text());
        assertEquals(0, editor.cursor());
    }
}
