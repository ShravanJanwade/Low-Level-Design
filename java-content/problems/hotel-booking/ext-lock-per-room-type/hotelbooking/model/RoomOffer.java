package hotelbooking.model;

import java.util.Objects;

/** One line of a search result: a room type, how many rooms of it are left, and the price of the whole stay. */
public record RoomOffer(RoomType type, int roomsLeft, long priceCents) {
    public RoomOffer {
        Objects.requireNonNull(type, "type");
    }
}
