package dailygrind.reservations;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalTime;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ReservationManager's new API, hidden cases")
class ReservationApiHiddenTest {
    private static final LocalTime NOON = LocalTime.of(12, 0);
    private static final LocalTime TWO_PM = LocalTime.of(14, 0);

    @Test
    @DisplayName("asking for free tables changes nothing")
    void freeTablesIsAQuery() {
        ReservationManager manager = new ReservationManager(2);
        manager.book("Ana", 2, NOON);
        assertEquals(2, manager.freeTablesAt(TWO_PM));
        assertEquals(2, manager.freeTablesAt(TWO_PM));
        assertTrue(manager.findByName("Ana").isPresent(), "freeTablesAt must not forget earlier bookings");
        assertEquals(1, manager.freeTablesAt(NOON));
    }

    @Test
    @DisplayName("findByName changes nothing")
    void findIsAQuery() {
        ReservationManager manager = new ReservationManager(2);
        manager.book("Ana", 2, NOON);
        manager.findByName("Ana");
        manager.findByName("Zoe");
        assertEquals(1, manager.reservations().size());
    }

    @Test
    @DisplayName("cancelling a booking that does not exist throws")
    void cancelMissing() {
        ReservationManager manager = new ReservationManager(2);
        assertThrows(IllegalArgumentException.class, () -> manager.cancel("Zoe"));
    }

    @Test
    @DisplayName("a name can hold only one booking")
    void oneBookingPerName() {
        ReservationManager manager = new ReservationManager(5);
        manager.book("Ana", 2, NOON);
        assertThrows(IllegalStateException.class, () -> manager.book("Ana", 3, TWO_PM));
        assertEquals(NOON, manager.findByName("Ana").orElseThrow().time());
    }

    @Test
    @DisplayName("callers cannot change the list of reservations")
    void reservationsAreReadOnly() {
        ReservationManager manager = new ReservationManager(2);
        manager.book("Ana", 2, NOON);
        List<Reservation> list = manager.reservations();
        assertThrows(UnsupportedOperationException.class, list::clear);
        assertEquals(1, manager.reservations().size());
    }

    @Test
    @DisplayName("reservations are listed earliest first")
    void earliestFirst() {
        ReservationManager manager = new ReservationManager(2);
        manager.book("Ben", 4, TWO_PM);
        manager.book("Ana", 2, NOON);
        assertEquals(List.of("Ana", "Ben"), manager.reservations().stream().map(Reservation::name).toList());
    }

    @Test
    @DisplayName("a party of zero is rejected")
    void emptyParty() {
        ReservationManager manager = new ReservationManager(2);
        assertThrows(IllegalArgumentException.class, () -> manager.book("Ana", 0, NOON));
    }
}
