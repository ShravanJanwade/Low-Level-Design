package texteditor.editor;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Editor, part 3: replace all, hidden cases")
class ReplaceAllHiddenTest {
    private final Editor editor = new Editor();

    @Test
    @DisplayName("a replacement that contains the target is not replaced again")
    void replacementContainsTarget() {
        editor.insert("banana");

        assertEquals(3, editor.replaceAll("a", "aa"));

        assertEquals("baanaanaa", editor.text());
    }

    @Test
    @DisplayName("replacing with an empty string deletes every match, and undo brings them back")
    void deleteMatches() {
        editor.insert("a-b-c");

        editor.replaceAll("-", "");
        assertEquals("abc", editor.text());

        editor.undo();
        assertEquals("a-b-c", editor.text());
    }

    @Test
    @DisplayName("an empty or missing target is refused")
    void badTarget() {
        editor.insert("abc");

        assertThrows(IllegalArgumentException.class, () -> editor.replaceAll("", "x"));
        assertThrows(NullPointerException.class, () -> editor.replaceAll(null, "x"));
        assertThrows(NullPointerException.class, () -> editor.replaceAll("a", null));
    }

    @Test
    @DisplayName("edits before and after a replace undo one at a time, in reverse order")
    void mixedHistory() {
        editor.insert("red green red");
        editor.replaceAll("red", "blue");
        editor.insert("!");

        editor.undo();
        assertEquals("blue green blue", editor.text());
        editor.undo();
        assertEquals("red green red", editor.text());
        editor.undo();
        assertEquals("", editor.text());
    }

    @Test
    @DisplayName("after a replace, the cursor sits just after the last replacement")
    void cursorAfterReplace() {
        editor.insert("x1 x2 tail");

        editor.replaceAll("x", "yy");

        assertEquals("yy1 yy2 tail", editor.text());
        assertEquals(6, editor.cursor());
    }

    @Test
    @DisplayName("a replace after an undo clears what could be redone")
    void replaceClearsRedo() {
        editor.insert("aaa");
        editor.insert("b");
        editor.undo();

        editor.replaceAll("a", "c");

        assertFalse(editor.redo());
        assertEquals("ccc", editor.text());
    }

    @Test
    @DisplayName("a match at the very start and the very end is replaced")
    void edges() {
        editor.insert("xmidx");

        assertEquals(2, editor.replaceAll("x", "[]"));

        assertEquals("[]mid[]", editor.text());
    }
}
