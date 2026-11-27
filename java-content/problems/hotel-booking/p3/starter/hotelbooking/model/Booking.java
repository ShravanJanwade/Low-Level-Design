package hotelbooking.model;

import java.util.Objects;

/** One guest's booking of one room of a type for a stay, at the price agreed when it was made. Leave this file as it is. */
public record Booking(String id, String guest, RoomType type, Stay stay, long priceCents, BookingStatus status) {
    public Booking {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(guest, "guest");
        Objects.requireNonNull(type, "type");
        Objects.requireNonNull(stay, "stay");
        Objects.requireNonNull(status, "status");
        if (priceCents < 0) {
            throw new IllegalArgumentException("A price cannot be negative, got " + priceCents);
        }
    }

    /** A new booking, which starts out confirmed. */
    public Booking(String id, String guest, RoomType type, Stay stay, long priceCents) {
        this(id, guest, type, stay, priceCents, BookingStatus.CONFIRMED);
    }

    /** The same booking, now cancelled. */
    public Booking cancelled() {
        return new Booking(id, guest, type, stay, priceCents, BookingStatus.CANCELLED);
    }
}
