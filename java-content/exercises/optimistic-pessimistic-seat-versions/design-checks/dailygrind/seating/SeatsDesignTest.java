package dailygrind.seating;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.StampedLock;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class SeatsDesignTest {
    @Test
    @DisplayName("ShowSeats keeps its seat map in an AtomicReference")
    void usesAtomicReference() {
        boolean atomic =
                Arrays.stream(ShowSeats.class.getDeclaredFields())
                        .anyMatch(field -> field.getType() == AtomicReference.class);
        assertTrue(atomic, "Keep the current Seats in an AtomicReference and use compareAndSet");
    }

    @Test
    @DisplayName("ShowSeats takes no locks: no synchronized methods and no lock fields")
    void takesNoLocks() {
        for (Method method : ShowSeats.class.getDeclaredMethods()) {
            assertFalse(
                    Modifier.isSynchronized(method.getModifiers()),
                    method.getName() + " is synchronized; optimistic booking checks versions");
        }
        for (Field field : ShowSeats.class.getDeclaredFields()) {
            Class<?> type = field.getType();
            boolean lock =
                    Lock.class.isAssignableFrom(type)
                            || ReadWriteLock.class.isAssignableFrom(type)
                            || type == StampedLock.class;
            assertFalse(lock, field.getName() + " is a lock; optimistic booking needs none");
        }
    }

    @Test
    @DisplayName("ShowSeats keeps every field private and final")
    void fieldsArePrivateAndFinal() {
        for (Field field : ShowSeats.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(Modifier.isPrivate(modifiers), field.getName() + " should be private");
            assertTrue(Modifier.isFinal(modifiers), field.getName() + " should be final");
        }
    }
}
