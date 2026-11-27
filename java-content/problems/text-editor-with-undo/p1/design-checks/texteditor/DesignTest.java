package texteditor;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import texteditor.buffer.GapBuffer;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("GapBuffer keeps its text in a char array, with no String or StringBuilder field")
    void charArray() {
        Field[] fields = GapBuffer.class.getDeclaredFields();
        assertTrue(Arrays.stream(fields).anyMatch(field -> field.getType() == char[].class),
                "keep the characters and the gap in a char[] field");
        for (Field field : fields) {
            assertFalse(field.getType() == String.class || field.getType() == StringBuilder.class,
                    field.getName() + ": a String or StringBuilder copies the text on every edit in the middle");
        }
    }

    @Test
    @DisplayName("GapBuffer keeps every field private")
    void fieldsArePrivate() {
        for (Field field : GapBuffer.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the buffer may move its gap");
        }
    }
}
