package snakegame.model;

import java.util.Objects;

/** A piece of food lying on one cell. */
public record Food(Position position, FoodType type) {
    public Food {
        Objects.requireNonNull(position, "position");
        Objects.requireNonNull(type, "type");
    }
}
