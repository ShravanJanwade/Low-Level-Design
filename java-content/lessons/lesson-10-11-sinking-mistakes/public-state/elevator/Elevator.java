package elevator;

import java.util.ArrayList;
import java.util.List;

/** One elevator car, with its state left open for any caller to change. */
public class Elevator {
    public int currentFloor;
    public Direction direction = Direction.IDLE;
    public final List<Integer> stops = new ArrayList<>();
    private final int topFloor;

    public Elevator(int topFloor) {
        this.topFloor = topFloor;
    }

    /** Adds a stop, refusing floors the building does not have. */
    public void request(int floor) {
        if (floor < 0 || floor > topFloor) {
            throw new IllegalArgumentException("No floor " + floor);
        }
        if (!stops.contains(floor)) {
            stops.add(floor);
        }
    }

    public List<Integer> getStops() {
        return stops;
    }
}
