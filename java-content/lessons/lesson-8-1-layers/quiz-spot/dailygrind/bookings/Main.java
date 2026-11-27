package dailygrind.bookings;

import dailygrind.bookings.repository.InMemoryBookingRepository;
import dailygrind.bookings.service.BookingService;

/** The driver: wires the service and prints announcements. */
public class Main {
    public static void main(String[] args) {
        BookingService service = new BookingService(new InMemoryBookingRepository());
        service.book("Maya", 2, 1);
    }

    public static void announce(String message) {
        System.out.println(message);
    }
}
