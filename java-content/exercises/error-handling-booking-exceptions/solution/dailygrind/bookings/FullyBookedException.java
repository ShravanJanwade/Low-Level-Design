package dailygrind.bookings;

import java.time.LocalDate;

/** A domain error: the request is fine, but every table that would seat the party is booked that evening. */
public final class FullyBookedException extends BookingException {
    private final int partySize;
    private final LocalDate date;

    public FullyBookedException(int partySize, LocalDate date) {
        super("No table for " + partySize + " on " + date);
        this.partySize = partySize;
        this.date = date;
    }

    public int partySize() {
        return partySize;
    }

    public LocalDate date() {
        return date;
    }
}
