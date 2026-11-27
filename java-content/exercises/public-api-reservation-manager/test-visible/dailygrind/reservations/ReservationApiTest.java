package dailygrind.reservations;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalTime;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ReservationManager's new API")
class ReservationApiTest {
    private static final LocalTime NOON = LocalTime.of(12, 0);

    @Test
    @DisplayName("book, then findByName returns the booking")
    void bookThenFind() {
        ReservationManager manager = new ReservationManager(2);
        manager.book("Ana", 2, NOON);
        assertEquals(Optional.of(new Reservation("Ana", 2, NOON)), manager.findByName("Ana"));
    }

    @Test
    @DisplayName("findByName returns an empty Optional when there is no booking")
    void findMissing() {
        assertEquals(Optional.empty(), new ReservationManager(2).findByName("Zoe"));
    }

    @Test
    @DisplayName("booking when every table is taken throws and changes nothing")
    void fullyBooked() {
        ReservationManager manager = new ReservationManager(1);
        manager.book("Ana", 2, NOON);
        assertThrows(IllegalStateException.class, () -> manager.book("Ben", 4, NOON));
        assertEquals(Optional.empty(), manager.findByName("Ben"));
    }

    @Test
    @DisplayName("cancel removes the booking")
    void cancelRemoves() {
        ReservationManager manager = new ReservationManager(2);
        manager.book("Ana", 2, NOON);
        manager.cancel("Ana");
        assertEquals(Optional.empty(), manager.findByName("Ana"));
    }

    @Test
    @DisplayName("freeTablesAt counts the tables still free in that slot")
    void freeTables() {
        ReservationManager manager = new ReservationManager(3);
        manager.book("Ana", 2, NOON);
        manager.book("Ben", 4, LocalTime.of(13, 0));
        assertEquals(2, manager.freeTablesAt(NOON));
    }
}
