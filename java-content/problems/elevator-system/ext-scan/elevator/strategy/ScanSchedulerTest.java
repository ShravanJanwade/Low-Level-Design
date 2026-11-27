package elevator.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;

import elevator.model.Direction;
import elevator.service.Elevator;
import elevator.service.ElevatorState;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ScanScheduler")
class ScanSchedulerTest {
    @Test
    @DisplayName("SCAN rides on to the top floor before turning back for a stop below")
    void sweepsToTheEnd() {
        Elevator car = new Elevator("A", 9, new ScanScheduler(9));
        car.request(6);
        runUntilIdle(car);
        car.request(8);
        car.step();
        car.request(2);

        int ticks = runUntilIdle(car);

        assertEquals(List.of(6, 8, 2), car.servedFloors());
        assertEquals(13, ticks, "two ticks more than LOOK: the car rides on to floor 9 and back before going down");
    }

    @Test
    @DisplayName("at the end of the shaft, SCAN turns back to the nearest stop")
    void turnsAtTheEnd() {
        assertEquals(4, new ScanScheduler(9).nextStop(9, Direction.UP, List.of(1, 4)));
    }

    private static int runUntilIdle(Elevator car) {
        int ticks = 0;
        do {
            car.step();
            ticks++;
        } while (!(car.state() == ElevatorState.IDLE && car.stops().isEmpty()) && ticks < 200);
        return ticks;
    }
}
