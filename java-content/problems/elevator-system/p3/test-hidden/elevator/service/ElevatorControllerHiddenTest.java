package elevator.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

import elevator.model.CarStatus;
import elevator.model.Direction;
import elevator.model.HallCall;
import elevator.strategy.LookScheduler;
import elevator.strategy.NearestCarDispatch;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ElevatorController, part 3, hidden cases")
class ElevatorControllerHiddenTest {
    private static final int TOP_FLOOR = 9;

    private final Elevator a = new Elevator("A", TOP_FLOOR, new LookScheduler());
    private final Elevator b = new Elevator("B", TOP_FLOOR, new LookScheduler());

    @Test
    @DisplayName("UP and DOWN on the same floor are separate calls")
    void upAndDownAreSeparate() {
        ElevatorController building = new ElevatorController(List.of(a, b), (call, cars) -> cars.get(
                call.direction() == Direction.UP ? 0 : 1));

        assertNotSame(building.call(5, Direction.UP), building.call(5, Direction.DOWN));
    }

    @Test
    @DisplayName("the controller uses whatever dispatch strategy it is given")
    void usesItsStrategy() {
        ElevatorController building = new ElevatorController(List.of(a, b), (call, cars) -> cars.get(cars.size() - 1));

        assertSame(b, building.call(1, Direction.UP));
    }

    @Test
    @DisplayName("a dispatcher that chooses a car it was not offered is rejected")
    void strayChoice() {
        ElevatorController building = new ElevatorController(
                List.of(a, b), (call, cars) -> new CarStatus("Z", 0, Direction.NONE, 0));

        assertThrows(IllegalStateException.class, () -> building.call(3, Direction.UP));
        assertEquals(List.of(), a.stops());
    }

    @Test
    @DisplayName("the nearest-car dispatcher compares floors, not how busy a car is")
    void nearestIgnoresLoad() {
        List<CarStatus> cars = List.of(
                new CarStatus("A", 2, Direction.UP, 5), new CarStatus("B", 6, Direction.NONE, 0));

        assertEquals("A", new NearestCarDispatch().choose(new HallCall(3, Direction.UP), cars).id());
    }

    @Test
    @DisplayName("DOWN on floor 0 is rejected")
    void noDownOnTheGround() {
        ElevatorController building = new ElevatorController(List.of(a, b), new NearestCarDispatch());

        assertThrows(IllegalArgumentException.class, () -> building.call(0, Direction.DOWN));
    }

    @Test
    @DisplayName("a hall call needs a direction")
    void callNeedsADirection() {
        assertThrows(IllegalArgumentException.class, () -> new HallCall(3, Direction.NONE));
    }

    @Test
    @DisplayName("a building needs at least one car")
    void needsACar() {
        assertThrows(IllegalArgumentException.class, () -> new ElevatorController(List.of(), new NearestCarDispatch()));
    }

    @Test
    @DisplayName("two cars with the same id are rejected")
    void duplicateIds() {
        Elevator twin = new Elevator("A", TOP_FLOOR, new LookScheduler());

        assertThrows(
                IllegalArgumentException.class,
                () -> new ElevatorController(List.of(a, twin), new NearestCarDispatch()));
    }

    @Test
    @DisplayName("cars that serve different floors are rejected")
    void differentFloors() {
        Elevator shortCar = new Elevator("C", 5, new LookScheduler());

        assertThrows(
                IllegalArgumentException.class,
                () -> new ElevatorController(List.of(a, shortCar), new NearestCarDispatch()));
    }

    @Test
    @DisplayName("an unknown car id is rejected")
    void unknownCar() {
        ElevatorController building = new ElevatorController(List.of(a, b), new NearestCarDispatch());

        assertThrows(IllegalArgumentException.class, () -> building.requestStop("Z", 3));
    }
}
