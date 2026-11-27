package elevator.service;

import elevator.model.Direction;
import elevator.strategy.SchedulingStrategy;
import java.util.List;

/** One elevator car. Time moves only when step() is called: one tick per call. */
public final class Elevator {

    public Elevator(String id, int topFloor, SchedulingStrategy scheduler) {
        throw new UnsupportedOperationException("Part 1: a car on floor 0, IDLE, serving floors 0 to topFloor");
    }

    public String id() {
        throw new UnsupportedOperationException("Part 1: return the car's id");
    }

    /** Adds a stop for this car, from a hall button or a button inside the car. */
    public void request(int floor) {
        throw new UnsupportedOperationException("Part 1: remember the stop, once, in request order");
    }

    /** One tick: move one floor, open the doors at a stop, or close them. */
    public void step() {
        throw new UnsupportedOperationException("Part 1: move the car on by one tick");
    }

    public int currentFloor() {
        throw new UnsupportedOperationException("Part 1: report the floor the car is on");
    }

    public ElevatorState state() {
        throw new UnsupportedOperationException("Part 1: report what the car is doing");
    }

    public Direction direction() {
        throw new UnsupportedOperationException("Part 1: report which way the car is heading");
    }

    /** The stops still to serve, in the order they were requested. */
    public List<Integer> stops() {
        throw new UnsupportedOperationException("Part 1: list the pending stops");
    }

    /** Every floor where the doors have opened, oldest first. */
    public List<Integer> servedFloors() {
        throw new UnsupportedOperationException("Part 1: list the floors served so far");
    }
}
