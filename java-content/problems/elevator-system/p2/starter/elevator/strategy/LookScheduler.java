package elevator.strategy;

import elevator.model.Direction;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** LOOK: keep going while there are stops ahead, then turn back for the rest. */
public final class LookScheduler implements SchedulingStrategy {

    @Override
    public int nextStop(int currentFloor, Direction direction, List<Integer> stops) {
        Optional<Integer> above = stops.stream().filter(floor -> floor > currentFloor).min(Integer::compare);
        Optional<Integer> below = stops.stream().filter(floor -> floor < currentFloor).max(Integer::compare);
        return switch (direction) {
            case UP -> above.or(() -> below).orElseThrow();
            case DOWN -> below.or(() -> above).orElseThrow();
            case NONE -> nearest(currentFloor, stops);
        };
    }

    /** The closest stop, and the lower one when two are equally close. */
    private static int nearest(int currentFloor, List<Integer> stops) {
        return stops.stream()
                .min(Comparator.comparingInt((Integer floor) -> Math.abs(floor - currentFloor))
                        .thenComparingInt(floor -> floor))
                .orElseThrow();
    }
}
