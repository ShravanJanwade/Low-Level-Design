package hotelbooking.model;

import java.util.Objects;

/** What a cancellation gave back: the booking it cancelled and the refund. Leave this file as it is. */
public record Cancellation(String bookingId, long refundCents) {
    public Cancellation {
        Objects.requireNonNull(bookingId, "bookingId");
    }
}
