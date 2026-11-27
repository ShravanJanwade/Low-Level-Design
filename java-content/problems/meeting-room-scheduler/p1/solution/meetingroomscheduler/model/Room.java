package meetingroomscheduler.model;

import java.util.Objects;

/** A bookable room: its id and how many people it seats. */
public record Room(String id, int capacity) {
    public Room {
        Objects.requireNonNull(id, "id");
        if (id.isBlank()) {
            throw new IllegalArgumentException("A room needs an id");
        }
        if (capacity < 1) {
            throw new IllegalArgumentException("Room " + id + " must seat at least one person, got " + capacity);
        }
    }
}
