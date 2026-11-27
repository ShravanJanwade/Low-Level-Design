package elevator.strategy;

import elevator.model.Direction;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** SCAN: sweep all the way to the end of the shaft before turning back, like a disk head. */
public final class ScanScheduler implements SchedulingStrategy {
    private static final int GROUND = 0;

    private final int topFloor;

    public ScanScheduler(int topFloor) {
        if (topFloor < 1) {
            throw new IllegalArgumentException("A shaft needs at least two floors, got a top floor of " + topFloor);
        }
        this.topFloor = topFloor;
    }

    @Override
    public int nextStop(int currentFloor, Direction direction, List<Integer> stops) {
        Optional<Integer> above = stops.stream().filter(floor -> floor > currentFloor).min(Integer::compare);
        Optional<Integer> below = stops.stream().filter(floor -> floor < currentFloor).max(Integer::compare);
        return switch (direction) {
            case UP -> above.orElse(currentFloor < topFloor ? topFloor : below.orElseThrow());
            case DOWN -> below.orElse(currentFloor > GROUND ? GROUND : above.orElseThrow());
            case NONE -> stops.stream()
                    .min(Comparator.comparingInt((Integer floor) -> Math.abs(floor - currentFloor))
                            .thenComparingInt(floor -> floor))
                    .orElseThrow();
        };
    }
}
