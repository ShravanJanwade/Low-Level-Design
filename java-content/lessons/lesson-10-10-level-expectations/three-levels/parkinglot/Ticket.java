package parkinglot;

import java.util.Objects;

/** Proof of parking: which car is in which spot. */
public record Ticket(long id, String plate, int spot) {
    public Ticket {
        Objects.requireNonNull(plate, "plate");
        if (spot < 0) {
            throw new IllegalArgumentException("spot must not be negative: " + spot);
        }
    }
}
