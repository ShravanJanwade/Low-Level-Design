package dailygrind.bookings;

import java.time.LocalDate;
import java.util.Objects;

/** One booking: who, how many, which table and which evening. */
public record Booking(String id, String customer, int partySize, int tableNumber, LocalDate date) {
    public Booking {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(date, "date");
        if (partySize < 1) {
            throw new IllegalArgumentException("A party has at least one person, got " + partySize);
        }
    }
}
