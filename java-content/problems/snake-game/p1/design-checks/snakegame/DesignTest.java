package snakegame;

import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Deque;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakegame.service.SnakeGame;

@DisplayName("Design checks")
class DesignTest {
    private final JavaClasses classes = new ClassFileImporter().importPackages("snakegame");

    @Test
    @DisplayName("the snake's body is kept in a Deque, so moving costs the same at any length")
    void bodyIsADeque() {
        boolean dequeField = classes.stream()
                .filter(type -> !type.getSimpleName().endsWith("Test"))
                .flatMap(type -> type.getFields().stream())
                .anyMatch(field -> field.getRawType().isAssignableTo(Deque.class));
        assertTrue(dequeField, "Keep the body in a Deque: add the head at one end and drop the tail at the other");
    }

    @Test
    @DisplayName("SnakeGame keeps every field private")
    void fieldsArePrivate() {
        for (Field field : SnakeGame.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the game may move the snake");
        }
    }
}
