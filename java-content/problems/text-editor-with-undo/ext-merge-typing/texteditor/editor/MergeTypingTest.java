package texteditor.editor;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Merged typing")
class MergeTypingTest {
    @Test
    @DisplayName("a word typed letter by letter undoes in one step")
    void wordIsOneStep() {
        Editor editor = new Editor();
        for (char letter : "hello".toCharArray()) {
            editor.insert(String.valueOf(letter));
        }

        editor.undo();

        assertEquals("", editor.text());
    }

    @Test
    @DisplayName("a space or a cursor move starts a new step")
    void spaceAndMoveSplitSteps() {
        Editor editor = new Editor();
        editor.insert("a");
        editor.insert("b");
        editor.insert(" ");
        editor.insert("c");
        editor.moveTo(0);
        editor.insert("d");

        editor.undo();
        assertEquals("ab c", editor.text());
        editor.undo();
        assertEquals("ab ", editor.text());
        editor.undo();
        assertEquals("ab", editor.text());
        editor.undo();
        assertEquals("", editor.text());
    }
}
