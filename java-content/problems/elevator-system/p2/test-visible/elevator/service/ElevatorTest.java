package elevator.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import elevator.model.Direction;
import elevator.strategy.FirstComeFirstServed;
import elevator.strategy.LookScheduler;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Elevator, part 2")
class ElevatorTest {
    private static final int TOP_FLOOR = 9;

    @Test
    @DisplayName("a new car waits IDLE on floor 0")
    void startsIdle() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());

        assertEquals(0, car.currentFloor());
        assertEquals(ElevatorState.IDLE, car.state());
        assertEquals(Direction.NONE, car.direction());
    }

    @Test
    @DisplayName("a request sends the car up one floor per tick")
    void oneFloorPerTick() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());
        car.request(3);

        car.step();
        car.step();

        assertEquals(2, car.currentFloor());
        assertEquals(ElevatorState.MOVING_UP, car.state());
        assertEquals(Direction.UP, car.direction());
    }

    @Test
    @DisplayName("the car opens its doors on the tick after it reaches the stop")
    void opensAfterArriving() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());
        car.request(2);
        ticks(car, 2);
        assertEquals(ElevatorState.MOVING_UP, car.state());

        car.step();

        assertEquals(ElevatorState.DOORS_OPEN, car.state());
        assertEquals(List.of(2), car.servedFloors());
    }

    @Test
    @DisplayName("the doors close on the next tick, and the car is IDLE again")
    void closesThenIdles() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());
        car.request(2);
        ticks(car, 3);

        car.step();

        assertEquals(ElevatorState.IDLE, car.state());
        assertEquals(Direction.NONE, car.direction());
        assertEquals(List.of(), car.stops());
    }

    @Test
    @DisplayName("LOOK keeps going up for 7 and 9 before turning back for 2")
    void lookKeepsGoing() {
        Elevator car = carOnFloorFive(new Elevator("A", TOP_FLOOR, new LookScheduler()));
        car.request(7);
        car.request(2);
        car.request(9);

        runUntilIdle(car);

        assertEquals(List.of(5, 7, 9, 2), car.servedFloors());
    }

    @Test
    @DisplayName("first come, first served takes the stops in the order they were pressed")
    void firstComeFirstServed() {
        Elevator car = carOnFloorFive(new Elevator("A", TOP_FLOOR, new FirstComeFirstServed()));
        car.request(7);
        car.request(2);
        car.request(9);

        runUntilIdle(car);

        assertEquals(List.of(5, 7, 2, 9), car.servedFloors());
    }

    @Test
    @DisplayName("a stop requested twice is served once")
    void duplicateStop() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());
        car.request(4);
        car.request(4);

        runUntilIdle(car);

        assertEquals(List.of(4), car.servedFloors());
    }

    @Test
    @DisplayName("a floor outside the building is rejected")
    void floorOutsideTheBuilding() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());

        assertThrows(IllegalArgumentException.class, () -> car.request(10));
        assertEquals(List.of(), car.stops());
    }

    /** Rides the car to floor 5 and lets it go IDLE there. */
    static Elevator carOnFloorFive(Elevator car) {
        car.request(5);
        runUntilIdle(car);
        return car;
    }

    static void ticks(Elevator car, int count) {
        for (int i = 0; i < count; i++) {
            car.step();
        }
    }

    static void runUntilIdle(Elevator car) {
        for (int tick = 0; tick < 200; tick++) {
            car.step();
            if (car.state() == ElevatorState.IDLE && car.stops().isEmpty()) {
                return;
            }
        }
        throw new AssertionError("the car was still busy after 200 ticks");
    }
}
