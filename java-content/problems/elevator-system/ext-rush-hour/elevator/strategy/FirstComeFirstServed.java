package elevator.strategy;

import elevator.model.Direction;
import java.util.List;

/** Serves stops strictly in the order they were requested, even if it means passing others by. */
public final class FirstComeFirstServed implements SchedulingStrategy {

    @Override
    public int nextStop(int currentFloor, Direction direction, List<Integer> stops) {
        return stops.get(0);
    }
}
