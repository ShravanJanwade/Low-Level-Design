import java.util.ArrayList;
import java.util.List;

public class Main {
    interface BookingRepository {
        void save(String booking);
    }

    static class InMemoryBookingRepository implements BookingRepository {
        private final List<String> saved = new ArrayList<>();

        InMemoryBookingRepository() {
            System.out.println("repository ready");
        }

        public void save(String booking) {
            saved.add(booking);
            System.out.println("repository saved " + booking);
        }
    }

    static class BookingService {
        private final BookingRepository bookings;

        BookingService(BookingRepository bookings) {
            this.bookings = bookings;
            System.out.println("service ready");
        }

        String book(String customer) {
            System.out.println("service books " + customer);
            bookings.save(customer);
            return "B-1";
        }
    }

    public static void main(String[] args) {
        BookingService service = new BookingService(new InMemoryBookingRepository());
        System.out.println("main got " + service.book("Maya"));
    }
}
