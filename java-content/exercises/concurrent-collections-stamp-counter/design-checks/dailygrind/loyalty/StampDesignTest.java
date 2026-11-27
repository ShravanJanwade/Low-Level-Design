package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.concurrent.ConcurrentMap;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class StampDesignTest {
    @Test
    @DisplayName("StampCounter keeps its stamps in a ConcurrentHashMap")
    void usesConcurrentMap() {
        boolean concurrent =
                Arrays.stream(StampCounter.class.getDeclaredFields())
                        .anyMatch(field -> ConcurrentMap.class.isAssignableFrom(field.getType()));
        assertTrue(
                concurrent,
                "Declare the stamps field as a ConcurrentHashMap, so its atomic merge is part of the type");
    }

    @Test
    @DisplayName("StampCounter declares no synchronized methods")
    void noSynchronizedMethods() {
        for (Method method : StampCounter.class.getDeclaredMethods()) {
            assertFalse(
                    Modifier.isSynchronized(method.getModifiers()),
                    method.getName() + " is synchronized, so every till would wait for every other till");
        }
    }

    @Test
    @DisplayName("StampCounter keeps every field private and final")
    void fieldsArePrivateAndFinal() {
        for (Field field : StampCounter.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(Modifier.isPrivate(modifiers), field.getName() + " should be private");
            assertTrue(Modifier.isFinal(modifiers), field.getName() + " should be final");
        }
    }
}
