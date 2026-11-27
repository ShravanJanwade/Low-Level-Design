package dailygrind.bookings;

import java.time.LocalDateTime;
import java.util.Objects;

/** A confirmed booking: who, how many, which table and when. */
public record Booking(String id, String customer, int partySize, int tableNumber, LocalDateTime start) {
    public Booking {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(start, "start");
    }
}
