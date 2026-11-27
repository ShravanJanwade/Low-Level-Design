package dailygrind.bookings;

import java.time.LocalDateTime;
import java.util.Objects;

/** A confirmed booking: who, how many, which table, when, and the deposit paid. */
public record Booking(String id, String customer, int partySize, int tableNumber, LocalDateTime start, long depositCents) {
    public Booking {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(start, "start");
        if (partySize < 1) {
            throw new IllegalArgumentException("A party has at least one person, got " + partySize);
        }
    }
}
