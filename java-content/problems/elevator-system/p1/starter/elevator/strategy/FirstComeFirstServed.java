package elevator.strategy;

import elevator.model.Direction;
import java.util.List;

/** Serves stops strictly in the order they were requested. */
public final class FirstComeFirstServed implements SchedulingStrategy {

    @Override
    public int nextStop(int currentFloor, Direction direction, List<Integer> stops) {
        throw new UnsupportedOperationException("Part 1: head for the stop requested first");
    }
}
