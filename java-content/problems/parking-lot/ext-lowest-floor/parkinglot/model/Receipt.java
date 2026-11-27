package parkinglot.model;

import java.time.Instant;
import java.util.Objects;

/** What the driver pays on the way out, and for which stay. */
public record Receipt(Ticket ticket, Instant exitTime, long feeCents) {
    public Receipt {
        Objects.requireNonNull(ticket, "ticket");
        Objects.requireNonNull(exitTime, "exitTime");
        if (feeCents < 0) {
            throw new IllegalArgumentException("A fee cannot be negative, got " + feeCents);
        }
    }
}
