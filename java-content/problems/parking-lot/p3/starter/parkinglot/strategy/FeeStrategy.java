package parkinglot.strategy;

import java.time.Instant;
import parkinglot.model.Ticket;

/** Prices one stay, so the owner can change fee rules without touching the lot. */
public interface FeeStrategy {
    /** The fee in cents for the stay on this ticket, ending at exitTime. */
    long feeCents(Ticket ticket, Instant exitTime);
}
