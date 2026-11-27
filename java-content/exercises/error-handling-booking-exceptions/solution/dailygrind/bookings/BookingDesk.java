package dailygrind.bookings;

import java.time.LocalDateTime;
import java.util.Objects;

/** The host's screen at the till: it turns each request into a line to read out to the customer. */
public final class BookingDesk {
    private final BookingService service;

    public BookingDesk(BookingService service) {
        this.service = Objects.requireNonNull(service, "service");
    }

    public String book(String customer, int partySize, LocalDateTime start) {
        try {
            Booking booking = service.book(customer, partySize, start);
            return "Booked " + booking.id() + ": table " + booking.tableNumber();
        } catch (InvalidBookingException e) {
            return "Please check: " + e.getMessage();
        } catch (FullyBookedException e) {
            return "Sorry, we are full for " + e.partySize() + " on " + e.date() + ". Try another evening?";
        }
    }

    public String cancel(String bookingId) {
        try {
            service.cancel(bookingId);
            return "Cancelled " + bookingId;
        } catch (BookingNotFoundException e) {
            return "No booking " + e.bookingId() + " to cancel";
        }
    }
}
