package elevator.service;

import elevator.exception.CallRefusedException;
import elevator.model.CarStatus;
import elevator.model.Direction;
import elevator.strategy.SchedulingStrategy;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/**
 * One elevator car. Time moves only when step() is called: one tick per call. Not thread-safe on
 * its own: in a building, only ElevatorController calls it, always while holding its lock.
 */
public final class Elevator {
    private static final int GROUND = 0;

    private final String id;
    private final int topFloor;
    private final SchedulingStrategy scheduler;
    private final Set<Integer> stops = new LinkedHashSet<>();
    private final List<Integer> served = new ArrayList<>();
    private int floor = GROUND;
    private Direction direction = Direction.NONE;
    private ElevatorState state = ElevatorState.IDLE;

    public Elevator(String id, int topFloor, SchedulingStrategy scheduler) {
        this.id = Objects.requireNonNull(id, "id");
        if (topFloor < 1) {
            throw new IllegalArgumentException("A car needs at least two floors, got a top floor of " + topFloor);
        }
        this.topFloor = topFloor;
        this.scheduler = Objects.requireNonNull(scheduler, "scheduler");
    }

    public String id() {
        return id;
    }

    public int topFloor() {
        return topFloor;
    }

    /** Adds a stop for this car, from a hall button or a button inside the car. */
    public void request(int floor) {
        if (floor < GROUND || floor > topFloor) {
            throw new IllegalArgumentException("Floor " + floor + " is not between 0 and " + topFloor);
        }
        if (!state.takesCalls()) {
            throw new CallRefusedException("Car " + id + " is " + state + " and takes no stops");
        }
        if (state == ElevatorState.DOORS_OPEN && floor == this.floor) {
            return;
        }
        stops.add(floor);
    }

    /** One tick: move one floor, open the doors at a stop, or close them. */
    public void step() {
        state = state.tick(this);
        if (state == ElevatorState.IDLE && stops.isEmpty()) {
            direction = Direction.NONE;
        }
    }

    public int currentFloor() {
        return floor;
    }

    public ElevatorState state() {
        return state;
    }

    public Direction direction() {
        return direction;
    }

    public boolean inService() {
        return state.takesCalls();
    }

    /** The stops still to serve, in the order they were requested. */
    public List<Integer> stops() {
        return List.copyOf(stops);
    }

    /** Every floor where the doors have opened, oldest first. */
    public List<Integer> servedFloors() {
        return List.copyOf(served);
    }

    /** A copy of what a dispatcher may know about this car right now. */
    public CarStatus status() {
        return new CarStatus(id, floor, direction, stops.size());
    }

    /** Takes the car out of service where it stands; its stops are dropped. */
    void startMaintenance() {
        if (!state.takesCalls()) {
            throw new IllegalStateException("Car " + id + " is " + state + ", not in service");
        }
        stops.clear();
        direction = Direction.NONE;
        state = ElevatorState.MAINTENANCE;
    }

    void endMaintenance() {
        if (state != ElevatorState.MAINTENANCE) {
            throw new IllegalStateException("Car " + id + " is " + state + ", not in maintenance");
        }
        state = ElevatorState.IDLE;
    }

    /** The fire alarm: a car in service drops its stops and heads for floor 0. */
    void recall() {
        if (state.takesCalls()) {
            stops.clear();
            state = ElevatorState.EMERGENCY;
        }
    }

    /** The all clear: a recalled car waits in maintenance for an inspection. */
    void clearRecall() {
        if (state == ElevatorState.EMERGENCY) {
            direction = Direction.NONE;
            state = ElevatorState.MAINTENANCE;
        }
    }

    boolean hasStops() {
        return !stops.isEmpty();
    }

    void moveTowardGround() {
        direction = floor > GROUND ? Direction.DOWN : Direction.NONE;
        floor = Math.max(GROUND, floor - 1);
    }

    /** Opens the doors if this floor is a stop; otherwise moves one floor toward the scheduler's choice. */
    ElevatorState advance() {
        if (stops.remove(floor)) {
            served.add(floor);
            return ElevatorState.DOORS_OPEN;
        }
        int target = scheduler.nextStop(floor, direction, List.copyOf(stops));
        if (target == floor || target < GROUND || target > topFloor) {
            throw new IllegalStateException("The scheduler chose floor " + target + " for a car on floor " + floor);
        }
        direction = target > floor ? Direction.UP : Direction.DOWN;
        floor += direction == Direction.UP ? 1 : -1;
        return direction == Direction.UP ? ElevatorState.MOVING_UP : ElevatorState.MOVING_DOWN;
    }
}
