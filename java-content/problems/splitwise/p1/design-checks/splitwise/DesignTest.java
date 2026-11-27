package splitwise;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import splitwise.service.Group;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Group keeps every field private")
    void fieldsArePrivate() {
        for (Field field : Group.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only Group may change who owes whom");
        }
    }
}
