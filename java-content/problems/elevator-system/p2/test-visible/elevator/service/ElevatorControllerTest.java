package elevator.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import elevator.model.Direction;
import elevator.strategy.LookScheduler;
import elevator.strategy.NearestCarDispatch;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ElevatorController, part 2")
class ElevatorControllerTest {
    private static final int TOP_FLOOR = 9;

    private final Elevator a = new Elevator("A", TOP_FLOOR, new LookScheduler());
    private final Elevator b = new Elevator("B", TOP_FLOOR, new LookScheduler());
    private final ElevatorController building = new ElevatorController(List.of(a, b), new NearestCarDispatch());

    @Test
    @DisplayName("a hall call goes to the nearest car")
    void nearestCarAnswers() {
        building.requestStop("B", 8);
        ticks(10);

        assertSame(b, building.call(6, Direction.UP));
        assertEquals(List.of(6), b.stops());
    }

    @Test
    @DisplayName("on a tie, the car listed first answers")
    void tieGoesToTheFirstCar() {
        assertSame(a, building.call(4, Direction.UP));
    }

    @Test
    @DisplayName("the chosen car travels to the call and opens its doors there")
    void carTravelsToTheCall() {
        building.call(3, Direction.UP);

        ticks(4);

        assertEquals(List.of(3), a.servedFloors());
    }

    @Test
    @DisplayName("pressing the same button again keeps the same car and adds nothing")
    void samePressSameCar() {
        Elevator first = building.call(5, Direction.DOWN);

        Elevator second = building.call(5, Direction.DOWN);

        assertSame(first, second);
        assertEquals(List.of(5), first.stops());
        assertEquals(List.of(), b.stops());
    }

    @Test
    @DisplayName("a call ends when its car opens the doors on that floor")
    void callEndsWhenServed() {
        building.call(2, Direction.UP);
        assertTrue(building.assignedTo(2, Direction.UP).isPresent());

        ticks(3);

        assertEquals(List.of(2), a.servedFloors());
        assertTrue(building.assignedTo(2, Direction.UP).isEmpty());
    }

    @Test
    @DisplayName("a button pressed inside a car adds a stop to that car only")
    void carButton() {
        building.requestStop("B", 7);

        assertEquals(List.of(7), b.stops());
        assertEquals(List.of(), a.stops());
    }

    @Test
    @DisplayName("step moves every car one tick")
    void stepMovesEveryCar() {
        building.requestStop("A", 3);
        building.requestStop("B", 5);

        building.step();

        assertEquals(1, a.currentFloor());
        assertEquals(1, b.currentFloor());
    }

    @Test
    @DisplayName("a hall call outside the building, or UP on the top floor, is rejected")
    void noSuchButton() {
        assertThrows(IllegalArgumentException.class, () -> building.call(10, Direction.UP));
        assertThrows(IllegalArgumentException.class, () -> building.call(9, Direction.UP));
    }

    private void ticks(int count) {
        for (int i = 0; i < count; i++) {
            building.step();
        }
    }
}
