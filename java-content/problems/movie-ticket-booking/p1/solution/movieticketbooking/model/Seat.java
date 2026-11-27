package movieticketbooking.model;

import java.util.Objects;

/** One seat in a screen's layout, such as A1. Whether it is free depends on the show, not on the seat. */
public record Seat(String id, SeatType type) {
    public Seat {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(type, "type");
        if (id.isBlank()) {
            throw new IllegalArgumentException("A seat needs an id");
        }
    }
}
