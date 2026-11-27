package inmemorydatabase;

import static org.junit.jupiter.api.Assertions.assertTrue;

import inmemorydatabase.query.Query;
import inmemorydatabase.service.Database;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("Query keeps every field private and final, so a built query never changes")
    void queryIsImmutable() {
        for (Field field : Query.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(
                    Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers),
                    field.getName() + " should be private and final: a built query is a value that never changes");
        }
    }

    @Test
    @DisplayName("Database keeps every field private")
    void databaseFieldsArePrivate() {
        for (Field field : Database.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the database may change its tables");
        }
    }
}
