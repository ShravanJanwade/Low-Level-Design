package texteditor.editor;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Checkpoints")
class CheckpointTest {
    @Test
    @DisplayName("restoring a checkpoint brings back its text and cursor, as one undoable edit")
    void restore() {
        Editor editor = new Editor();
        editor.insert("draft one");
        editor.moveTo(6);
        Checkpoint saved = editor.save();
        editor.insert("bad ");
        editor.replaceAll("one", "two");

        editor.restore(saved);
        assertEquals("draft one", editor.text());
        assertEquals(6, editor.cursor());

        editor.undo();
        assertEquals("draft bad two", editor.text());
    }
}
