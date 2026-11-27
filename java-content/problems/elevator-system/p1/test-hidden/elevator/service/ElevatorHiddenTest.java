package elevator.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import elevator.model.Direction;
import elevator.strategy.FirstComeFirstServed;
import elevator.strategy.LookScheduler;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Elevator, part 1, hidden cases")
class ElevatorHiddenTest {
    private static final int TOP_FLOOR = 9;

    @Test
    @DisplayName("a request for the floor the car is on opens the doors on the next tick")
    void requestHere() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());
        car.request(0);

        car.step();

        assertEquals(ElevatorState.DOORS_OPEN, car.state());
        assertEquals(List.of(0), car.servedFloors());
    }

    @Test
    @DisplayName("the car passes floors that are not stops without opening")
    void passesOtherFloors() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());
        car.request(4);

        ticks(car, 3);

        assertEquals(3, car.currentFloor());
        assertEquals(List.of(), car.servedFloors());
    }

    @Test
    @DisplayName("LOOK stops at a floor requested on the way")
    void lookStopsOnTheWay() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());
        car.request(8);
        ticks(car, 2);

        car.request(4);
        runUntilIdle(car);

        assertEquals(List.of(4, 8), car.servedFloors());
    }

    @Test
    @DisplayName("whatever the scheduler, the doors open at a stop the car reaches on its way")
    void opensAtAnyStopOnTheWay() {
        Elevator car = new Elevator("A", TOP_FLOOR, new FirstComeFirstServed());
        car.request(8);
        ticks(car, 2);

        car.request(4);
        runUntilIdle(car);

        assertEquals(List.of(4, 8), car.servedFloors());
    }

    @Test
    @DisplayName("first come, first served heads for the stop pressed first, even when another is nearer")
    void fifoIgnoresDistance() {
        Elevator car = carOnFloorFive(new Elevator("A", TOP_FLOOR, new FirstComeFirstServed()));
        car.request(2);
        car.request(7);

        runUntilIdle(car);

        assertEquals(List.of(5, 2, 7), car.servedFloors());
    }

    @Test
    @DisplayName("LOOK going down takes the stops below before turning back up")
    void lookGoingDown() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());
        car.request(8);
        runUntilIdle(car);
        car.request(6);
        car.step();
        car.request(9);
        car.request(3);

        runUntilIdle(car);

        assertEquals(List.of(8, 6, 3, 9), car.servedFloors());
    }

    @Test
    @DisplayName("LOOK with no direction picks the nearest stop, and the lower one on a tie")
    void lookNearestWhenIdle() {
        LookScheduler look = new LookScheduler();

        assertEquals(4, look.nextStop(5, Direction.NONE, List.of(8, 4, 1)));
        assertEquals(3, look.nextStop(5, Direction.NONE, List.of(7, 3)));
    }

    @Test
    @DisplayName("first come, first served picks the stop requested first")
    void fifoPicksFirst() {
        assertEquals(8, new FirstComeFirstServed().nextStop(5, Direction.DOWN, List.of(8, 4)));
    }

    @Test
    @DisplayName("a request while the doors are open on that floor is ignored")
    void requestWhileDoorsOpen() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());
        car.request(1);
        ticks(car, 2);

        car.request(1);

        assertEquals(List.of(), car.stops());
    }

    @Test
    @DisplayName("an IDLE car with nothing to do stays where it is")
    void staysIdle() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());

        ticks(car, 3);

        assertEquals(0, car.currentFloor());
        assertEquals(ElevatorState.IDLE, car.state());
    }

    @Test
    @DisplayName("a scheduler that picks the car's own floor is rejected")
    void badScheduler() {
        Elevator car = new Elevator("A", TOP_FLOOR, (floor, direction, stops) -> floor);
        car.request(3);

        assertThrows(IllegalStateException.class, car::step);
    }

    @Test
    @DisplayName("a car needs at least two floors")
    void needsTwoFloors() {
        assertThrows(IllegalArgumentException.class, () -> new Elevator("A", 0, new LookScheduler()));
    }

    @Test
    @DisplayName("a car needs a scheduler")
    void needsAScheduler() {
        assertThrows(NullPointerException.class, () -> new Elevator("A", TOP_FLOOR, null));
    }

    @Test
    @DisplayName("a negative floor is rejected")
    void negativeFloor() {
        Elevator car = new Elevator("A", TOP_FLOOR, new LookScheduler());

        assertThrows(IllegalArgumentException.class, () -> car.request(-1));
    }

    /** Rides the car to floor 5 and lets it go IDLE there. */
    private static Elevator carOnFloorFive(Elevator car) {
        car.request(5);
        runUntilIdle(car);
        return car;
    }

    private static void ticks(Elevator car, int count) {
        for (int i = 0; i < count; i++) {
            car.step();
        }
    }

    private static void runUntilIdle(Elevator car) {
        for (int tick = 0; tick < 200; tick++) {
            car.step();
            if (car.state() == ElevatorState.IDLE && car.stops().isEmpty()) {
                return;
            }
        }
        throw new AssertionError("the car was still busy after 200 ticks");
    }
}
