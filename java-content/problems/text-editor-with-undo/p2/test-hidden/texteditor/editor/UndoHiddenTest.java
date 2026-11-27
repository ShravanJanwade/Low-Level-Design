package texteditor.editor;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Editor, part 2: undo and redo, hidden cases")
class UndoHiddenTest {
    private final Editor editor = new Editor();

    @Test
    @DisplayName("an empty insert and a zero-length delete are not edits")
    void notEdits() {
        editor.insert("ab");
        editor.insert("");
        editor.backspace(0);
        editor.delete(0);

        editor.undo();

        assertEquals("", editor.text());
        assertFalse(editor.undo());
    }

    @Test
    @DisplayName("deleting more than that side has is refused and records nothing")
    void deleteTooMuch() {
        editor.insert("ab");
        editor.moveTo(1);

        assertThrows(IllegalArgumentException.class, () -> editor.backspace(2));
        assertThrows(IllegalArgumentException.class, () -> editor.delete(2));
        assertThrows(IllegalArgumentException.class, () -> editor.delete(-1));

        editor.undo();
        assertEquals("", editor.text());
    }

    @Test
    @DisplayName("undo works wherever the cursor is now, since each edit knows where it happened")
    void undoFromElsewhere() {
        editor.insert("hello world");
        editor.moveTo(5);
        editor.insert(",");
        editor.moveTo(0);

        editor.undo();

        assertEquals("hello world", editor.text());
        assertEquals(5, editor.cursor());
    }

    @Test
    @DisplayName("undoing everything and redoing everything gets back to the same text")
    void allTheWayAndBack() {
        editor.insert("abc");
        editor.moveTo(1);
        editor.delete(1);
        editor.insert("XY");
        editor.backspace(1);
        String finalText = editor.text();

        while (editor.undo()) {
            // keep undoing
        }
        assertEquals("", editor.text());
        while (editor.redo()) {
            // keep redoing
        }
        assertEquals(finalText, editor.text());
    }

    @Test
    @DisplayName("a random session with undo and redo matches a list of plain text snapshots")
    void matchesSnapshots() {
        List<String> history = new ArrayList<>(List.of(""));
        int at = 0;
        Random random = new Random(11);
        for (int step = 0; step < 300; step++) {
            int choice = random.nextInt(5);
            if (choice == 0 && at > 0) {
                editor.undo();
                at--;
            } else if (choice == 1 && at < history.size() - 1) {
                editor.redo();
                at++;
            } else {
                editor.moveTo(random.nextInt(editor.text().length() + 1));
                if (random.nextBoolean() || editor.cursor() == 0) {
                    editor.insert(String.valueOf((char) ('a' + random.nextInt(26))));
                } else {
                    editor.backspace(1);
                }
                history.subList(at + 1, history.size()).clear();
                history.add(editor.text());
                at++;
            }
            assertEquals(history.get(at), editor.text(), "after step " + step);
        }
    }

    @Test
    @DisplayName("a null text is refused")
    void nullText() {
        assertThrows(NullPointerException.class, () -> editor.insert(null));
    }
}
