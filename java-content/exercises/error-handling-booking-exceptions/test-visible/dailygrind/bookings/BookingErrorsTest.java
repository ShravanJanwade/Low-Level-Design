package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Modifier;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** The new exception classes do not exist in the starter, so these tests find them by name. */
@DisplayName("Booking errors")
class BookingErrorsTest {
    static final Clock FRIDAY_NOON = Clock.fixed(Instant.parse("2030-03-01T12:00:00Z"), ZoneOffset.UTC);
    static final LocalDateTime FRIDAY_7PM = LocalDateTime.of(2030, 3, 1, 19, 0);
    static final FloorPlan TABLES = new FloorPlan(List.of(new Table(1, 2), new Table(2, 4), new Table(3, 6)));

    private final BookingService service = new BookingService(TABLES, new InMemoryBookingRepository(), FRIDAY_NOON);
    private final BookingDesk desk = new BookingDesk(service);

    @Test
    @DisplayName("every booking failure extends BookingException, an abstract unchecked exception")
    void hierarchy() {
        Class<?> base = type("BookingException");
        assertTrue(RuntimeException.class.isAssignableFrom(base), "BookingException should extend RuntimeException");
        assertTrue(Modifier.isAbstract(base.getModifiers()), "Make BookingException abstract; code throws its subclasses");
        for (String name : List.of("InvalidBookingException", "FullyBookedException", "BookingNotFoundException")) {
            assertTrue(base.isAssignableFrom(type(name)), name + " should extend BookingException");
        }
    }

    @Test
    @DisplayName("a blank name is an InvalidBookingException that asks for a name")
    void blankName() {
        RuntimeException thrown = assertThrows(RuntimeException.class, () -> service.book(" ", 2, FRIDAY_7PM));

        assertKind("InvalidBookingException", thrown);
        assertEquals("A booking needs a customer name", thrown.getMessage());
    }

    @Test
    @DisplayName("a party of 12 is rejected with the sizes allowed and the size asked for")
    void partyTooLarge() {
        RuntimeException thrown = assertThrows(RuntimeException.class, () -> service.book("Office party", 12, FRIDAY_7PM));

        assertKind("InvalidBookingException", thrown);
        assertEquals("Party size must be 1 to 8, got 12", thrown.getMessage());
    }

    @Test
    @DisplayName("a full evening throws FullyBookedException with the party size and the date, instead of returning null")
    void fullyBooked() {
        service.book("Sam", 6, FRIDAY_7PM);

        RuntimeException thrown = assertThrows(RuntimeException.class, () -> service.book("Priya", 5, FRIDAY_7PM));

        assertKind("FullyBookedException", thrown);
        assertEquals(5, call(thrown, "partySize"));
        assertEquals(LocalDate.of(2030, 3, 1), call(thrown, "date"));
        assertEquals("No table for 5 on 2030-03-01", thrown.getMessage());
    }

    @Test
    @DisplayName("cancelling an unknown booking throws BookingNotFoundException with its ID")
    void unknownBooking() {
        RuntimeException thrown = assertThrows(RuntimeException.class, () -> service.cancel("B-9"));

        assertKind("BookingNotFoundException", thrown);
        assertEquals("B-9", call(thrown, "bookingId"));
        assertEquals("No booking B-9", thrown.getMessage());
    }

    @Test
    @DisplayName("the desk tells the customer exactly what to fix")
    void deskExplainsInvalid() {
        assertEquals("Please check: Party size must be 1 to 8, got 12", desk.book("Office party", 12, FRIDAY_7PM));
    }

    @Test
    @DisplayName("the desk offers another evening when every table that fits is taken")
    void deskOffersAnotherEvening() {
        service.book("Sam", 6, FRIDAY_7PM);

        assertEquals("Sorry, we are full for 5 on 2030-03-01. Try another evening?", desk.book("Priya", 5, FRIDAY_7PM));
    }

    static Class<?> type(String simpleName) {
        try {
            return Class.forName("dailygrind.bookings." + simpleName);
        } catch (ClassNotFoundException e) {
            return fail("Create the class " + simpleName + " in the package dailygrind.bookings");
        }
    }

    static void assertKind(String simpleName, RuntimeException thrown) {
        assertEquals(simpleName, thrown.getClass().getSimpleName(), "Throw a " + simpleName + " here");
    }

    static Object call(Object target, String method) {
        try {
            return target.getClass().getMethod(method).invoke(target);
        } catch (ReflectiveOperationException e) {
            return fail(target.getClass().getSimpleName() + " needs a public " + method + "() method");
        }
    }
}
