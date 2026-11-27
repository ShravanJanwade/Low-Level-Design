package elevator.service;

import elevator.model.Direction;
import elevator.strategy.DispatchStrategy;
import java.util.List;
import java.util.Optional;

/** Takes hall calls for a group of cars, picks a car for each, and moves them all one tick at a time. */
public final class ElevatorController {

    public ElevatorController(List<Elevator> cars, DispatchStrategy dispatch) {
        throw new UnsupportedOperationException("Part 2: keep the cars and the dispatch strategy");
    }

    /** A hall button press. Returns the car that will come. */
    public Elevator call(int floor, Direction direction) {
        throw new UnsupportedOperationException("Part 2: give the call to the car the strategy chooses");
    }

    /** A button pressed inside a car. */
    public void requestStop(String carId, int floor) {
        throw new UnsupportedOperationException("Part 2: add the stop to that car");
    }

    /** One tick for every car. */
    public void step() {
        throw new UnsupportedOperationException("Part 2: step every car, and end the calls they answer");
    }

    /** The car coming for a hall call that is still waiting, if any. */
    public Optional<Elevator> assignedTo(int floor, Direction direction) {
        throw new UnsupportedOperationException("Part 2: look up the waiting call");
    }

    /** The car with this id. */
    public Elevator elevator(String id) {
        throw new UnsupportedOperationException("Part 2: find the car by id");
    }
}
