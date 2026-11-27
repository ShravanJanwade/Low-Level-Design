package elevator.model;

import java.util.Objects;

/** What a dispatcher may know about a car at one moment: a copy, so it can never move the car itself. */
public record CarStatus(String id, int floor, Direction direction, int pendingStops) {
    public CarStatus {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(direction, "direction");
    }
}
