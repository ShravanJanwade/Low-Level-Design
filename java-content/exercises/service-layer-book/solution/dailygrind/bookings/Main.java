package dailygrind.bookings;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

/** It is Friday noon. Four parties try to book a table for tonight. */
public class Main {
    private static final LocalDateTime FRIDAY_7PM = LocalDateTime.of(2030, 3, 1, 19, 0);

    public static void main(String[] args) {
        Clock clock = Clock.fixed(Instant.parse("2030-03-01T12:00:00Z"), ZoneOffset.UTC);
        FloorPlan floorPlan = new FloorPlan(List.of(new Table(1, 2), new Table(2, 4), new Table(3, 6)));
        Notifier texts = booking -> System.out.println("Text to " + booking.customer() + ": table "
                + booking.tableNumber() + " at " + booking.start().toLocalTime() + ", reference " + booking.id());
        BookingService service =
                new BookingService(floorPlan, new InMemoryBookingRepository(), new LargePartyDeposit(), texts, clock);

        service.book("Maya", 2, FRIDAY_7PM);
        Booking sam = service.book("Sam", 6, FRIDAY_7PM);
        System.out.println("Sam's deposit: " + sam.depositCents() + " cents");
        try {
            service.book("Priya", 5, FRIDAY_7PM);
        } catch (NoTableFreeException e) {
            System.out.println(e.getMessage());
        }
        try {
            service.book("Lee", 2, FRIDAY_7PM.minusDays(1));
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
