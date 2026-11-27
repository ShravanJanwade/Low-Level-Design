package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.concurrent.Semaphore;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class PoolDesignTest {
    @Test
    @DisplayName("ReaderPool counts its free readers with a java.util.concurrent.Semaphore")
    void usesSemaphore() {
        boolean hasSemaphore =
                Arrays.stream(ReaderPool.class.getDeclaredFields())
                        .anyMatch(field -> field.getType() == Semaphore.class);
        assertTrue(hasSemaphore, "Give ReaderPool a Semaphore field with one permit per reader");
    }

    @Test
    @DisplayName("ReaderPool keeps every field private and final")
    void fieldsArePrivateAndFinal() {
        for (Field field : ReaderPool.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(Modifier.isPrivate(modifiers), field.getName() + " should be private");
            assertTrue(
                    Modifier.isFinal(modifiers),
                    field.getName() + " should be final; keep changing state inside the collections");
        }
    }
}
