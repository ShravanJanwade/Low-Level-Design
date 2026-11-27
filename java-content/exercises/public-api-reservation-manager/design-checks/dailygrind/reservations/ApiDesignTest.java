package dailygrind.reservations;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.lang.reflect.Constructor;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class ApiDesignTest {
    @Test
    @DisplayName("No public method takes a boolean flag")
    void noBooleanFlags() {
        for (Method method : publicMethods()) {
            assertFalse(
                    hasBoolean(method.getParameterTypes()),
                    method.getName() + " takes a boolean. Split it into methods whose names say what they do");
        }
        for (Constructor<?> constructor : ReservationManager.class.getConstructors()) {
            assertFalse(hasBoolean(constructor.getParameterTypes()), "The constructor takes a boolean flag");
        }
    }

    @Test
    @DisplayName("Lookups return Optional, never a bare Reservation that might be null")
    void lookupsReturnOptional() throws NoSuchMethodException {
        for (Method method : publicMethods()) {
            assertFalse(
                    method.getReturnType() == Reservation.class,
                    method.getName() + " returns a Reservation that may be null. Return Optional<Reservation>");
        }
        assertEquals(Optional.class, ReservationManager.class.getMethod("findByName", String.class).getReturnType());
    }

    @Test
    @DisplayName("Commands return void, so they are never mistaken for questions")
    void commandsReturnVoid() throws NoSuchMethodException {
        Method book = ReservationManager.class.getMethod("book", String.class, int.class, LocalTime.class);
        Method cancel = ReservationManager.class.getMethod("cancel", String.class);
        assertEquals(void.class, book.getReturnType(), "book changes state, so it should return void");
        assertEquals(void.class, cancel.getReturnType(), "cancel changes state, so it should return void");
    }

    @Test
    @DisplayName("No public method hands out the internal map")
    void noMapGetters() {
        for (Method method : publicMethods()) {
            assertFalse(
                    Map.class.isAssignableFrom(method.getReturnType()),
                    method.getName() + " hands out the internal map. Callers should use the query methods");
        }
    }

    private static List<Method> publicMethods() {
        return Arrays.stream(ReservationManager.class.getDeclaredMethods())
                .filter(method -> Modifier.isPublic(method.getModifiers()))
                .toList();
    }

    private static boolean hasBoolean(Class<?>[] types) {
        return Arrays.stream(types).anyMatch(type -> type == boolean.class || type == Boolean.class);
    }
}
