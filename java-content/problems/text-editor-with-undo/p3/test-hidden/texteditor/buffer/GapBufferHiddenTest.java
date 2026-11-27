package texteditor.buffer;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Random;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("GapBuffer, part 1, hidden cases")
class GapBufferHiddenTest {
    @Test
    @DisplayName("moving outside the text is refused")
    void moveOutside() {
        GapBuffer buffer = new GapBuffer();
        buffer.insert("abc");

        assertThrows(IndexOutOfBoundsException.class, () -> buffer.moveTo(-1));
        assertThrows(IndexOutOfBoundsException.class, () -> buffer.moveTo(4));
        buffer.moveTo(3);
        assertEquals(3, buffer.cursor());
    }

    @Test
    @DisplayName("deleting more characters than that side has is refused and changes nothing")
    void deleteTooMuch() {
        GapBuffer buffer = new GapBuffer();
        buffer.insert("abc");
        buffer.moveTo(1);

        assertThrows(IllegalArgumentException.class, () -> buffer.deleteBefore(2));
        assertThrows(IllegalArgumentException.class, () -> buffer.deleteAfter(3));
        assertThrows(IllegalArgumentException.class, () -> buffer.deleteAfter(-1));
        assertEquals("abc", buffer.text());
        assertEquals(1, buffer.cursor());
    }

    @Test
    @DisplayName("an empty insert and a zero-length delete change nothing")
    void nothingToDo() {
        GapBuffer buffer = new GapBuffer();
        buffer.insert("abc");

        buffer.insert("");

        assertEquals("", buffer.deleteBefore(0));
        assertEquals("abc", buffer.text());
        assertEquals(3, buffer.cursor());
    }

    @Test
    @DisplayName("the capacity doubles when the gap runs out")
    void doubles() {
        GapBuffer buffer = new GapBuffer(4);
        buffer.insert("abcd");

        buffer.insert("e");

        assertEquals(8, buffer.capacity());
        assertEquals("abcde", buffer.text());
    }

    @Test
    @DisplayName("growing keeps the text after the cursor in place")
    void growsInTheMiddle() {
        GapBuffer buffer = new GapBuffer(4);
        buffer.insert("ad");
        buffer.moveTo(1);

        buffer.insert("bc-bc");

        assertEquals("abc-bcd", buffer.text());
        assertEquals(6, buffer.cursor());
    }

    @Test
    @DisplayName("moving the cursor never changes the capacity")
    void moveKeepsCapacity() {
        GapBuffer buffer = new GapBuffer(8);
        buffer.insert("abcde");

        buffer.moveTo(0);
        buffer.moveTo(5);

        assertEquals(8, buffer.capacity());
    }

    @Test
    @DisplayName("five hundred random edits give the same text as a plain StringBuilder")
    void matchesAModel() {
        GapBuffer buffer = new GapBuffer(2);
        StringBuilder model = new StringBuilder();
        int cursor = 0;
        Random random = new Random(7);
        for (int step = 0; step < 500; step++) {
            switch (random.nextInt(4)) {
                case 0 -> {
                    String text = String.valueOf((char) ('a' + random.nextInt(26))).repeat(1 + random.nextInt(3));
                    buffer.insert(text);
                    model.insert(cursor, text);
                    cursor += text.length();
                }
                case 1 -> {
                    int count = random.nextInt(cursor + 1);
                    buffer.deleteBefore(count);
                    model.delete(cursor - count, cursor);
                    cursor -= count;
                }
                case 2 -> {
                    int count = random.nextInt(model.length() - cursor + 1);
                    buffer.deleteAfter(count);
                    model.delete(cursor, cursor + count);
                }
                default -> {
                    cursor = random.nextInt(model.length() + 1);
                    buffer.moveTo(cursor);
                }
            }
            assertEquals(model.toString(), buffer.text(), "after step " + step);
            assertEquals(cursor, buffer.cursor(), "after step " + step);
        }
    }

    @Test
    @DisplayName("charAt outside the text is refused")
    void charAtOutside() {
        GapBuffer buffer = new GapBuffer();
        buffer.insert("ab");

        assertThrows(IndexOutOfBoundsException.class, () -> buffer.charAt(2));
        assertThrows(IndexOutOfBoundsException.class, () -> buffer.charAt(-1));
    }

    @Test
    @DisplayName("a capacity below 1 is refused")
    void badCapacity() {
        assertThrows(IllegalArgumentException.class, () -> new GapBuffer(0));
    }

    @Test
    @DisplayName("a null text is refused")
    void nullText() {
        assertThrows(NullPointerException.class, () -> new GapBuffer().insert(null));
    }
}
