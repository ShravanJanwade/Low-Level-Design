package elevator.service;

import static org.junit.jupiter.api.Assertions.assertSame;

import elevator.model.Direction;
import elevator.strategy.FewestStopsDispatch;
import elevator.strategy.LookScheduler;
import elevator.strategy.NearestCarDispatch;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Rush hour")
class RushHourTest {
    private final Elevator a = new Elevator("A", 9, new LookScheduler());
    private final Elevator b = new Elevator("B", 9, new LookScheduler());
    private final ElevatorController building = new ElevatorController(List.of(a, b), new NearestCarDispatch());

    @Test
    @DisplayName("before the switch the nearest car answers, and after it the car with the fewest stops")
    void switchesDispatch() {
        building.requestStop("A", 9);
        assertSame(a, building.call(1, Direction.UP));

        building.useDispatch(new FewestStopsDispatch());

        assertSame(b, building.call(2, Direction.UP));
    }
}
