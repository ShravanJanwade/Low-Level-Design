package elevator.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

import elevator.exception.CallRefusedException;
import elevator.model.Direction;
import elevator.strategy.LookScheduler;
import elevator.strategy.NearestCarDispatch;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ElevatorController, maintenance and the fire alarm")
class ModesTest {
    private static final int TOP_FLOOR = 9;

    private final Elevator a = new Elevator("A", TOP_FLOOR, new LookScheduler());
    private final Elevator b = new Elevator("B", TOP_FLOOR, new LookScheduler());
    private final ElevatorController building = new ElevatorController(List.of(a, b), new NearestCarDispatch());

    @Test
    @DisplayName("a car in maintenance takes no calls, and the other car answers")
    void maintenanceTakesNoCalls() {
        building.startMaintenance("A");

        assertEquals(ElevatorState.MAINTENANCE, a.state());
        assertSame(b, building.call(3, Direction.UP));
    }

    @Test
    @DisplayName("a car going into maintenance hands its waiting hall calls to another car")
    void maintenanceHandsCallsOn() {
        assertSame(a, building.call(4, Direction.UP));

        building.startMaintenance("A");

        assertEquals(List.of(), a.stops());
        assertEquals(List.of(4), b.stops());
        assertSame(b, building.assignedTo(4, Direction.UP).orElseThrow());
    }

    @Test
    @DisplayName("ending maintenance puts the car back in service, IDLE")
    void endMaintenance() {
        building.startMaintenance("A");

        building.endMaintenance("A");

        assertEquals(ElevatorState.IDLE, a.state());
        assertSame(a, building.call(1, Direction.UP));
    }

    @Test
    @DisplayName("the fire alarm sends every car to floor 0, where it waits with no stops")
    void alarmRecallsToTheGround() {
        building.requestStop("A", 5);
        ticks(5);

        building.fireAlarm();
        ticks(6);

        assertEquals(ElevatorState.EMERGENCY, a.state());
        assertEquals(0, a.currentFloor());
        assertEquals(List.of(), a.stops());
    }

    @Test
    @DisplayName("hall calls are refused while the fire alarm is on")
    void callsRefusedDuringTheAlarm() {
        building.fireAlarm();

        assertThrows(CallRefusedException.class, () -> building.call(3, Direction.UP));
    }

    @Test
    @DisplayName("after the all clear, recalled cars wait in maintenance until a technician returns them")
    void allClearLeavesCarsInMaintenance() {
        building.fireAlarm();

        building.allClear();

        assertEquals(ElevatorState.MAINTENANCE, a.state());
        assertEquals(ElevatorState.MAINTENANCE, b.state());
        building.endMaintenance("B");
        assertSame(b, building.call(2, Direction.UP));
    }

    private void ticks(int count) {
        for (int i = 0; i < count; i++) {
            building.step();
        }
    }
}
