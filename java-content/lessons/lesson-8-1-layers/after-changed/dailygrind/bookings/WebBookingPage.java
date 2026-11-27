package dailygrind.bookings;

import dailygrind.bookings.exception.NoTableFreeException;
import dailygrind.bookings.model.Booking;
import dailygrind.bookings.service.BookingService;
import java.util.Objects;

/** The website's booking form: a second driver that books through the same service. */
public final class WebBookingPage {
    private final BookingService service;

    public WebBookingPage(BookingService service) {
        this.service = Objects.requireNonNull(service, "service");
    }

    public String submit(String customer, int partySize) {
        try {
            Booking booking = service.book(customer, partySize);
            return "Table " + booking.tableNumber() + " is yours, " + customer + ". Your reference is " + booking.id() + ".";
        } catch (NoTableFreeException e) {
            return "Sorry, we have no table for " + partySize + " tonight. Please call us.";
        }
    }
}
