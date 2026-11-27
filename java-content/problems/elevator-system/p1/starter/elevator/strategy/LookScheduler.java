package elevator.strategy;

import elevator.model.Direction;
import java.util.List;

/** LOOK: keep going while there are stops ahead, then turn back for the rest. */
public final class LookScheduler implements SchedulingStrategy {

    @Override
    public int nextStop(int currentFloor, Direction direction, List<Integer> stops) {
        throw new UnsupportedOperationException(
                "Part 1: the nearest stop ahead, else the nearest behind; with no direction, the nearest stop");
    }
}
