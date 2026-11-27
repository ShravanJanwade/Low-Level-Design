package movieticketbooking.model;

import java.util.List;
import java.util.Objects;

/** A customer's seats at one show, and the price of them in cents. */
public record Booking(String id, String showId, List<String> seatIds, String customer, long priceCents) {
    public Booking {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(showId, "showId");
        Objects.requireNonNull(customer, "customer");
        seatIds = List.copyOf(Objects.requireNonNull(seatIds, "seatIds"));
        if (seatIds.isEmpty()) {
            throw new IllegalArgumentException("A booking needs at least one seat");
        }
        if (priceCents < 0) {
            throw new IllegalArgumentException("A price cannot be negative, got " + priceCents);
        }
    }
}
