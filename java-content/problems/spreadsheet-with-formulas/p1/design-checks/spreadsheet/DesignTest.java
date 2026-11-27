package spreadsheet;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import spreadsheet.sheet.Spreadsheet;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Spreadsheet keeps every field private")
    void fieldsArePrivate() {
        for (Field field : Spreadsheet.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the sheet may change its cells");
        }
    }
}
