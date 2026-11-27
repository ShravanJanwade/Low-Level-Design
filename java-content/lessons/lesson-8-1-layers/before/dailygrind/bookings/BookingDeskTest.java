package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The booking desk")
class BookingDeskTest {
    @Test
    @DisplayName("a party of six gets the six-seat table and pays a 30.00 deposit")
    void largeParty() {
        BookingDesk desk = deskWithThreeTables();

        String printed = printedBy(() -> desk.book("Sam", 6));

        assertEquals("Booked B-1 for Sam: table 3, deposit 30.00", printed);
    }

    @Test
    @DisplayName("a party that no free table seats is turned away")
    void noFreeTable() {
        BookingDesk desk = deskWithThreeTables();
        printedBy(() -> desk.book("Sam", 6));

        String printed = printedBy(() -> desk.book("Priya", 5));

        assertEquals("Sorry Priya. No free table for a party of 5", printed);
    }

    private static BookingDesk deskWithThreeTables() {
        BookingDesk desk = new BookingDesk();
        desk.addTable(1, 2);
        desk.addTable(2, 4);
        desk.addTable(3, 6);
        return desk;
    }

    /** The desk prints its answers, so the only way to check one is to capture System.out. */
    private static String printedBy(Runnable action) {
        PrintStream original = System.out;
        ByteArrayOutputStream captured = new ByteArrayOutputStream();
        System.setOut(new PrintStream(captured, true));
        try {
            action.run();
        } finally {
            System.setOut(original);
        }
        return captured.toString().strip();
    }
}
