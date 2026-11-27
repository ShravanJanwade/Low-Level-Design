package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The booking desk")
class BookingDeskTest {
    @Test
    @DisplayName("a party of six gets the six-seat table and pays a 30.00 deposit")
    void largeParty() {
        Booking booking = deskWithThreeTables().book("Sam", 6);

        assertEquals(3, booking.tableNumber());
        assertEquals(3000, booking.depositCents());
    }

    @Test
    @DisplayName("a party that no free table seats is turned away")
    void noFreeTable() {
        BookingDesk desk = deskWithThreeTables();
        desk.book("Sam", 6);

        assertThrows(IllegalStateException.class, () -> desk.book("Priya", 5));
    }

    @Test
    @DisplayName("the website words its own answer")
    void websiteAnswer() {
        WebBookingPage page = new WebBookingPage(deskWithThreeTables());

        assertEquals("Table 3 is yours, Sam. Your reference is B-1.", page.submit("Sam", 6));
    }

    private static BookingDesk deskWithThreeTables() {
        BookingDesk desk = new BookingDesk();
        desk.addTable(1, 2);
        desk.addTable(2, 4);
        desk.addTable(3, 6);
        return desk;
    }
}
