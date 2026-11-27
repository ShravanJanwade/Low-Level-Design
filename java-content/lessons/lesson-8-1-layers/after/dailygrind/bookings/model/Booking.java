package dailygrind.bookings.model;

import java.util.Objects;

/** A confirmed booking: who is coming, how many, at which table, and the deposit they pay. */
public record Booking(String id, String customer, int partySize, int tableNumber, long depositCents) {
    public Booking {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(customer, "customer");
        if (partySize < 1) {
            throw new IllegalArgumentException("A party has at least one person, got " + partySize);
        }
        if (depositCents < 0) {
            throw new IllegalArgumentException("A deposit cannot be negative, got " + depositCents);
        }
    }
}
