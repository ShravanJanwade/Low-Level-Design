package dailygrind.bookings.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import dailygrind.bookings.exception.NoTableFreeException;
import dailygrind.bookings.model.Booking;
import dailygrind.bookings.model.Table;
import dailygrind.bookings.repository.InMemoryBookingRepository;
import dailygrind.bookings.strategy.LargePartyDeposit;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The booking service")
class BookingServiceTest {
    @Test
    @DisplayName("a party of six gets the six-seat table and pays a 30.00 deposit")
    void largeParty() {
        Booking booking = serviceWithThreeTables().book("Sam", 6);

        assertEquals(3, booking.tableNumber());
        assertEquals(3000, booking.depositCents());
    }

    @Test
    @DisplayName("a party that no free table seats is turned away")
    void noFreeTable() {
        BookingService service = serviceWithThreeTables();
        service.book("Sam", 6);

        assertThrows(NoTableFreeException.class, () -> service.book("Priya", 5));
    }

    private static BookingService serviceWithThreeTables() {
        List<Table> tables = List.of(new Table(1, 2), new Table(2, 4), new Table(3, 6));
        return new BookingService(tables, new InMemoryBookingRepository(), new LargePartyDeposit());
    }
}
