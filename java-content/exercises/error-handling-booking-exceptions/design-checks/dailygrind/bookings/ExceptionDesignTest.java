package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class ExceptionDesignTest {
    @Test
    @DisplayName("InvalidBookingException, FullyBookedException and BookingNotFoundException are final")
    void leavesAreFinal() {
        for (String name : List.of("InvalidBookingException", "FullyBookedException", "BookingNotFoundException")) {
            assertTrue(Modifier.isFinal(BookingErrorsTest.type(name).getModifiers()), name + " should be final: a new kind of failure gets a class of its own");
        }
    }

    @Test
    @DisplayName("FullyBookedException keeps the party size and the date in private final fields")
    void fullyBookedCarriesData() {
        Class<?> type = BookingErrorsTest.type("FullyBookedException");

        assertEquals(List.of(int.class, LocalDate.class), privateFinalFieldTypes(type), "Keep exactly two private final fields: the party size and the date");
    }

    @Test
    @DisplayName("BookingNotFoundException keeps the booking ID in a private final field")
    void notFoundCarriesId() {
        Class<?> type = BookingErrorsTest.type("BookingNotFoundException");

        assertEquals(List.of(String.class), privateFinalFieldTypes(type), "Keep exactly one private final field: the booking ID");
    }

    private static List<Class<?>> privateFinalFieldTypes(Class<?> type) {
        return java.util.Arrays.stream(type.getDeclaredFields())
                .filter(field -> !field.isSynthetic() && !Modifier.isStatic(field.getModifiers()))
                .filter(ExceptionDesignTest::privateAndFinal)
                .<Class<?>>map(Field::getType)
                .toList();
    }

    private static boolean privateAndFinal(Field field) {
        return Modifier.isPrivate(field.getModifiers()) && Modifier.isFinal(field.getModifiers());
    }
}
