package dailygrind.preorders;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class RepositoryDesignTest {
    @Test
    @DisplayName("nextId stays safe when two tills call it at once: an AtomicLong counter or a synchronized nextId")
    void safeCounter() throws NoSuchMethodException {
        boolean atomic =
                Arrays.stream(InMemoryPreOrderRepository.class.getDeclaredFields())
                        .anyMatch(field -> field.getType() == AtomicLong.class);
        boolean locked =
                Modifier.isSynchronized(InMemoryPreOrderRepository.class.getDeclaredMethod("nextId").getModifiers());
        assertTrue(atomic || locked, "Count IDs with an AtomicLong, whose incrementAndGet() hands each number out "
                + "exactly once, even when two tills ask at the same moment");
    }

    @Test
    @DisplayName("InMemoryPreOrderRepository keeps its pre-orders in a ConcurrentHashMap")
    void concurrentMap() throws IllegalAccessException {
        InMemoryPreOrderRepository repository = new InMemoryPreOrderRepository();
        boolean concurrent = false;
        for (Field field : InMemoryPreOrderRepository.class.getDeclaredFields()) {
            if (Map.class.isAssignableFrom(field.getType())) {
                field.setAccessible(true);
                concurrent |= field.get(repository) instanceof ConcurrentHashMap;
            }
        }
        assertTrue(concurrent, "Keep the pre-orders in a ConcurrentHashMap, so the tills and the app can save at once");
    }

    @Test
    @DisplayName("every field is private, and none is static")
    void fields() {
        for (Field field : InMemoryPreOrderRepository.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(Modifier.isPrivate(modifiers), field.getName() + " should be private");
            assertFalse(Modifier.isStatic(modifiers), field.getName() + " is static, so every repository would share it");
        }
    }
}
