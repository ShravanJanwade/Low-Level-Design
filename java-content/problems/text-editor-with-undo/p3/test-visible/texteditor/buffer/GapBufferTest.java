package texteditor.buffer;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("GapBuffer, part 1")
class GapBufferTest {
    @Test
    @DisplayName("a new buffer is empty, with the cursor at 0")
    void empty() {
        GapBuffer buffer = new GapBuffer();

        assertEquals("", buffer.text());
        assertEquals(0, buffer.length());
        assertEquals(0, buffer.cursor());
    }

    @Test
    @DisplayName("insert types text at the cursor and moves the cursor after it")
    void insert() {
        GapBuffer buffer = new GapBuffer();

        buffer.insert("hello");

        assertEquals("hello", buffer.text());
        assertEquals(5, buffer.cursor());
    }

    @Test
    @DisplayName("text typed after moving the cursor lands at the new place")
    void insertInTheMiddle() {
        GapBuffer buffer = new GapBuffer();
        buffer.insert("helloworld");

        buffer.moveTo(5);
        buffer.insert(", ");

        assertEquals("hello, world", buffer.text());
        assertEquals(7, buffer.cursor());
    }

    @Test
    @DisplayName("deleteBefore removes characters before the cursor, like backspace, and returns them")
    void deleteBefore() {
        GapBuffer buffer = new GapBuffer();
        buffer.insert("hello");

        assertEquals("lo", buffer.deleteBefore(2));
        assertEquals("hel", buffer.text());
        assertEquals(3, buffer.cursor());
    }

    @Test
    @DisplayName("deleteAfter removes characters after the cursor, like the delete key, and returns them")
    void deleteAfter() {
        GapBuffer buffer = new GapBuffer();
        buffer.insert("hello");
        buffer.moveTo(1);

        assertEquals("ell", buffer.deleteAfter(3));
        assertEquals("ho", buffer.text());
        assertEquals(1, buffer.cursor());
    }

    @Test
    @DisplayName("moving the cursor leaves the text as it was")
    void moveKeepsText() {
        GapBuffer buffer = new GapBuffer();
        buffer.insert("abcdef");

        buffer.moveTo(2);
        buffer.moveTo(5);
        buffer.moveTo(0);

        assertEquals("abcdef", buffer.text());
        assertEquals(0, buffer.cursor());
    }

    @Test
    @DisplayName("the buffer grows when the gap is used up")
    void grows() {
        GapBuffer buffer = new GapBuffer(4);

        buffer.insert("0123456789");

        assertEquals("0123456789", buffer.text());
        assertTrue(buffer.capacity() >= 10, "capacity " + buffer.capacity());
    }

    @Test
    @DisplayName("charAt reads the text across the gap")
    void charAt() {
        GapBuffer buffer = new GapBuffer();
        buffer.insert("abcdef");
        buffer.moveTo(3);

        assertEquals('c', buffer.charAt(2));
        assertEquals('d', buffer.charAt(3));
        assertEquals('f', buffer.charAt(5));
    }
}
