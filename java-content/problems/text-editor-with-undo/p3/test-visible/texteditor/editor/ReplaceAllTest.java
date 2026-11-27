package texteditor.editor;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Editor, part 3: replace all")
class ReplaceAllTest {
    private final Editor editor = new Editor();

    @Test
    @DisplayName("replaceAll replaces every match and returns how many it replaced")
    void replacesEveryMatch() {
        editor.insert("the cat sat on the mat");

        assertEquals(3, editor.replaceAll("at", "og"));

        assertEquals("the cog sog on the mog", editor.text());
    }

    @Test
    @DisplayName("one undo reverses the whole replace")
    void oneUndo() {
        editor.insert("the cat sat on the mat");
        editor.replaceAll("at", "ATT");

        editor.undo();

        assertEquals("the cat sat on the mat", editor.text());
    }

    @Test
    @DisplayName("redo replays the whole replace")
    void redo() {
        editor.insert("a-b-c");
        editor.replaceAll("-", " + ");
        editor.undo();

        editor.redo();

        assertEquals("a + b + c", editor.text());
    }

    @Test
    @DisplayName("a replace with no match changes nothing and is not an edit")
    void noMatch() {
        editor.insert("hello");

        assertEquals(0, editor.replaceAll("zebra", "x"));

        editor.undo();
        assertEquals("", editor.text());
        assertFalse(editor.undo());
    }

    @Test
    @DisplayName("undoing a replace puts the cursor back where it was")
    void cursorRestored() {
        editor.insert("one two one");
        editor.moveTo(4);
        editor.replaceAll("one", "1");

        editor.undo();

        assertEquals(4, editor.cursor());
    }

    @Test
    @DisplayName("matches are found left to right and never overlap")
    void noOverlap() {
        editor.insert("aaa");

        assertEquals(1, editor.replaceAll("aa", "b"));

        assertEquals("ba", editor.text());
    }
}
