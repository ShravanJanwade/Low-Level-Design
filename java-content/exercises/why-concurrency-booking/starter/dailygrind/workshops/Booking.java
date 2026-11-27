package dailygrind.workshops;

import java.util.Objects;

/** One confirmed seat: its reference, the seat, who booked it and what they paid. Leave as it is. */
public record Booking(String reference, String seat, String customer, long priceCents) {
    public Booking {
        Objects.requireNonNull(reference, "reference");
        Objects.requireNonNull(seat, "seat");
        Objects.requireNonNull(customer, "customer");
    }
}
