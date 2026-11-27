package movieticketbooking.model;

import java.time.Instant;
import java.util.List;
import java.util.Objects;

/** A customer's seats at one show, and where the booking stands; each change makes a new Booking. */
public record Booking(
        String id,
        String showId,
        List<String> seatIds,
        String customer,
        long priceCents,
        BookingStatus status,
        Instant expiresAt) {
    public Booking {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(showId, "showId");
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(status, "status");
        Objects.requireNonNull(expiresAt, "expiresAt");
        seatIds = List.copyOf(Objects.requireNonNull(seatIds, "seatIds"));
        if (seatIds.isEmpty()) {
            throw new IllegalArgumentException("A booking needs at least one seat");
        }
        if (priceCents < 0) {
            throw new IllegalArgumentException("A price cannot be negative, got " + priceCents);
        }
    }

    /** Whether the booking keeps its seats at this moment: confirmed, or held and not yet expired. */
    public boolean holdsSeatsAt(Instant now) {
        return status == BookingStatus.CONFIRMED
                || (status == BookingStatus.HELD && now.isBefore(expiresAt));
    }

    /** The same booking in its next status; throws IllegalStateException for a move the lifecycle forbids. */
    public Booking moveTo(BookingStatus next) {
        if (!status.canMoveTo(next)) {
            throw new IllegalStateException("Booking " + id + " is " + status + " and cannot become " + next);
        }
        return new Booking(id, showId, seatIds, customer, priceCents, next, expiresAt);
    }
}
