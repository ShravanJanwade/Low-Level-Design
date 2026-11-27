package hotelbooking.model;

import java.util.Objects;

/** One guest's booking of one room of a type for a stay, at the price agreed when it was made. */
public record Booking(String id, String guest, RoomType type, Stay stay, long priceCents) {
    public Booking {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(guest, "guest");
        Objects.requireNonNull(type, "type");
        Objects.requireNonNull(stay, "stay");
        if (priceCents < 0) {
            throw new IllegalArgumentException("A price cannot be negative, got " + priceCents);
        }
    }
}
