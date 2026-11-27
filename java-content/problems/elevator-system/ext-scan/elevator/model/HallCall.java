package elevator.model;

import java.util.Objects;

/** A press of the up or down button on a floor's hall panel. */
public record HallCall(int floor, Direction direction) {
    public HallCall {
        Objects.requireNonNull(direction, "direction");
        if (direction == Direction.NONE) {
            throw new IllegalArgumentException("A hall call goes UP or DOWN");
        }
    }
}
