package dailygrind.bookings;

import dailygrind.bookings.exception.NoTableFreeException;
import dailygrind.bookings.model.Booking;
import dailygrind.bookings.model.Table;
import dailygrind.bookings.repository.InMemoryBookingRepository;
import dailygrind.bookings.service.BookingService;
import dailygrind.bookings.strategy.LargePartyDeposit;
import java.util.List;

/** The driver: wires the layers together, books three parties and prints what happened. */
public class Main {
    public static void main(String[] args) {
        List<Table> tables = List.of(new Table(1, 2), new Table(2, 4), new Table(3, 6));
        BookingService service =
                new BookingService(tables, new InMemoryBookingRepository(), new LargePartyDeposit());

        book(service, "Maya", 2);
        book(service, "Sam", 6);
        book(service, "Priya", 5);
    }

    private static void book(BookingService service, String customer, int partySize) {
        try {
            Booking booking = service.book(customer, partySize);
            System.out.println("Booked " + booking.id() + " for " + customer + ": table "
                    + booking.tableNumber() + ", deposit " + money(booking.depositCents()));
        } catch (NoTableFreeException e) {
            System.out.println("Sorry " + customer + ". " + e.getMessage());
        }
    }

    private static String money(long cents) {
        return cents / 100 + "." + String.format("%02d", cents % 100);
    }
}
