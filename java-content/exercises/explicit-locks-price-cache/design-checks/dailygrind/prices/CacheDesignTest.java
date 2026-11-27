package dailygrind.prices;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.concurrent.locks.ReadWriteLock;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class CacheDesignTest {
    @Test
    @DisplayName("PriceCache guards its prices with a java.util.concurrent.locks.ReadWriteLock")
    void usesReadWriteLock() {
        boolean hasLock =
                Arrays.stream(PriceCache.class.getDeclaredFields())
                        .anyMatch(field -> ReadWriteLock.class.isAssignableFrom(field.getType()));
        assertTrue(hasLock, "Give PriceCache a private final ReentrantReadWriteLock field");
    }

    @Test
    @DisplayName("PriceCache declares no synchronized methods")
    void noSynchronizedMethods() {
        for (Method method : PriceCache.class.getDeclaredMethods()) {
            assertFalse(
                    Modifier.isSynchronized(method.getModifiers()),
                    method.getName()
                            + " is synchronized, so only one till at a time can run it; use the read or write lock");
        }
    }

    @Test
    @DisplayName("PriceCache keeps every field private and final")
    void fieldsArePrivateAndFinal() {
        for (Field field : PriceCache.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(Modifier.isPrivate(modifiers), field.getName() + " should be private");
            assertTrue(Modifier.isFinal(modifiers), field.getName() + " should be final");
        }
    }
}
