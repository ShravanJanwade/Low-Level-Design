package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReadWriteLock;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class NumbersDesignTest {
    @Test
    @DisplayName("OrderNumbers keeps its state in a java.util.concurrent.atomic class")
    void usesAnAtomic() {
        boolean atomic =
                Arrays.stream(OrderNumbers.class.getDeclaredFields())
                        .anyMatch(
                                field ->
                                        field.getType()
                                                .getPackageName()
                                                .equals("java.util.concurrent.atomic"));
        assertTrue(atomic, "Keep the date and the last number in an AtomicReference field");
    }

    @Test
    @DisplayName("OrderNumbers takes no lock: no synchronized methods and no Lock fields")
    void takesNoLock() {
        for (Method method : OrderNumbers.class.getDeclaredMethods()) {
            assertFalse(
                    Modifier.isSynchronized(method.getModifiers()),
                    method.getName() + " is synchronized; use compare-and-set instead of a lock");
        }
        for (Field field : OrderNumbers.class.getDeclaredFields()) {
            boolean lock =
                    Lock.class.isAssignableFrom(field.getType())
                            || ReadWriteLock.class.isAssignableFrom(field.getType());
            assertFalse(lock, field.getName() + " is a lock; a lock-free generator needs none");
        }
    }

    @Test
    @DisplayName("OrderNumbers keeps every field private and final")
    void fieldsArePrivateAndFinal() {
        for (Field field : OrderNumbers.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(Modifier.isPrivate(modifiers), field.getName() + " should be private");
            assertTrue(
                    Modifier.isFinal(modifiers),
                    field.getName() + " should be final; swap immutable values inside an atomic instead");
        }
    }
}
