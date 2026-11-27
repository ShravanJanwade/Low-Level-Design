package elevator.strategy;

import elevator.model.Direction;
import java.util.List;

/** Decides which floor a car heads for next. A variation point: buildings pick their own rule. */
public interface SchedulingStrategy {
    /**
     * The floor to head for. {@code stops} lists the pending stops in the order they were requested;
     * it is never empty and never contains {@code currentFloor}.
     */
    int nextStop(int currentFloor, Direction direction, List<Integer> stops);
}
