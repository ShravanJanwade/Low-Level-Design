package dailygrind.bookings;

import java.util.Objects;

/** The website's booking form: it books through the desk and words the answer for the page. */
public final class WebBookingPage {
    private final BookingDesk desk;

    public WebBookingPage(BookingDesk desk) {
        this.desk = Objects.requireNonNull(desk, "desk");
    }

    public String submit(String customer, int partySize) {
        try {
            Booking booking = desk.book(customer, partySize);
            return "Table " + booking.tableNumber() + " is yours, " + customer + ". Your reference is " + booking.id() + ".";
        } catch (IllegalStateException e) {
            return "Sorry, we have no table for " + partySize + " tonight. Please call us.";
        }
    }
}
