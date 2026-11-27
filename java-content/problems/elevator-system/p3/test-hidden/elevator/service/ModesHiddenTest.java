package elevator.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import elevator.exception.CallRefusedException;
import elevator.model.Direction;
import elevator.strategy.LookScheduler;
import elevator.strategy.NearestCarDispatch;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ElevatorController, maintenance and the fire alarm, hidden cases")
class ModesHiddenTest {
    private static final int TOP_FLOOR = 9;

    private final Elevator a = new Elevator("A", TOP_FLOOR, new LookScheduler());
    private final Elevator b = new Elevator("B", TOP_FLOOR, new LookScheduler());
    private final ElevatorController building = new ElevatorController(List.of(a, b), new NearestCarDispatch());

    @Test
    @DisplayName("a car in maintenance stays where it is on every tick")
    void maintenanceStaysPut() {
        building.requestStop("A", 3);
        building.step();
        building.startMaintenance("A");

        building.step();
        building.step();

        assertEquals(1, a.currentFloor());
        assertEquals(ElevatorState.MAINTENANCE, a.state());
    }

    @Test
    @DisplayName("when every car is in maintenance, a hall call is refused")
    void noCarInService() {
        building.startMaintenance("A");
        building.startMaintenance("B");

        assertThrows(CallRefusedException.class, () -> building.call(3, Direction.UP));
    }

    @Test
    @DisplayName("the last car going into maintenance drops the calls nobody can serve")
    void lastCarDropsCalls() {
        building.startMaintenance("B");
        building.call(5, Direction.DOWN);

        building.startMaintenance("A");

        assertTrue(building.assignedTo(5, Direction.DOWN).isEmpty());
    }

    @Test
    @DisplayName("a button pressed inside a car in maintenance is refused")
    void carButtonInMaintenance() {
        building.startMaintenance("A");

        assertThrows(CallRefusedException.class, () -> building.requestStop("A", 4));
    }

    @Test
    @DisplayName("a car already in maintenance ignores the fire alarm")
    void maintenanceIgnoresTheAlarm() {
        building.startMaintenance("A");

        building.fireAlarm();

        assertEquals(ElevatorState.MAINTENANCE, a.state());
        assertEquals(ElevatorState.EMERGENCY, b.state());
    }

    @Test
    @DisplayName("a button pressed inside a recalled car is refused")
    void carButtonDuringTheAlarm() {
        building.fireAlarm();

        assertThrows(CallRefusedException.class, () -> building.requestStop("A", 4));
    }

    @Test
    @DisplayName("a recalled car cannot go into maintenance before the all clear")
    void noMaintenanceDuringTheAlarm() {
        building.fireAlarm();

        assertThrows(IllegalStateException.class, () -> building.startMaintenance("A"));
    }

    @Test
    @DisplayName("ending maintenance on a car that is in service is refused")
    void endMaintenanceNeedsMaintenance() {
        assertThrows(IllegalStateException.class, () -> building.endMaintenance("A"));
    }

    @Test
    @DisplayName("the fire alarm drops every waiting hall call")
    void alarmDropsCalls() {
        building.call(6, Direction.DOWN);

        building.fireAlarm();

        assertTrue(building.assignedTo(6, Direction.DOWN).isEmpty());
        assertEquals(List.of(), a.stops());
    }

    @Test
    @DisplayName("the all clear with no alarm changes nothing")
    void allClearWithoutAlarm() {
        building.allClear();

        assertEquals(ElevatorState.IDLE, a.state());
        assertEquals(a, building.call(1, Direction.UP));
    }
}
