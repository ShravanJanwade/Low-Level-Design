package dailygrind.bookings;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

/** Friday noon at the till: five requests, three of which cannot be met. */
public class Main {
    public static void main(String[] args) {
        Clock clock = Clock.fixed(Instant.parse("2030-03-01T12:00:00Z"), ZoneOffset.UTC);
        FloorPlan floorPlan = new FloorPlan(List.of(new Table(1, 2), new Table(2, 4), new Table(3, 6)));
        BookingDesk desk = new BookingDesk(new BookingService(floorPlan, new InMemoryBookingRepository(), clock));
        LocalDateTime tonight = LocalDateTime.of(2030, 3, 1, 19, 0);

        System.out.println(desk.book("Maya", 2, tonight));
        System.out.println(desk.book("Sam", 6, tonight));
        System.out.println(desk.book("Priya", 5, tonight));
        System.out.println(desk.book("Office party", 12, tonight));
        System.out.println(desk.cancel("B-9"));
    }
}
