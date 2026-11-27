package trafficsignal.control;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import trafficsignal.model.Phase;
import trafficsignal.model.Timings;
import trafficsignal.signal.TrafficSignal;

@DisplayName("ControlCenter, part 3, hidden cases")
class ControlCenterHiddenTest {
    private static final Timings TIMINGS = new Timings(30, 5, 10, 10);

    @Test
    @DisplayName("approaching the last signal holds only that one")
    void lastSignal() {
        TrafficSignal elm = new TrafficSignal(TIMINGS);
        TrafficSignal oak = new TrafficSignal(TIMINGS);
        ControlCenter center = new ControlCenter(List.of(elm, oak));
        tick(center, 35);

        center.emergencyApproaching(1);

        assertFalse(elm.isPreempted());
        assertEquals(Phase.EW_GREEN, elm.phase());
        assertEquals(Phase.EW_YELLOW, oak.phase());
    }

    @Test
    @DisplayName("an unknown position is refused with IllegalArgumentException")
    void unknownPosition() {
        ControlCenter center = new ControlCenter(List.of(new TrafficSignal(TIMINGS), new TrafficSignal(TIMINGS)));

        assertThrows(IllegalArgumentException.class, () -> center.emergencyApproaching(2));
        assertThrows(IllegalArgumentException.class, () -> center.emergencyPassed(-1));
    }

    @Test
    @DisplayName("a corridor needs at least one signal")
    void emptyCorridor() {
        assertThrows(IllegalArgumentException.class, () -> new ControlCenter(List.of()));
    }

    @Test
    @DisplayName("changing the list passed in does not change the corridor")
    void corridorIsCopied() {
        TrafficSignal elm = new TrafficSignal(TIMINGS);
        List<TrafficSignal> signals = new ArrayList<>(List.of(elm));
        ControlCenter center = new ControlCenter(signals);

        signals.clear();
        center.emergencyApproaching(0);

        assertTrue(elm.isPreempted());
    }

    @Test
    @DisplayName("a vehicle travelling the whole corridor leaves every signal back in its cycle")
    void wholeCorridor() {
        List<TrafficSignal> signals = List.of(new TrafficSignal(TIMINGS), new TrafficSignal(TIMINGS), new TrafficSignal(TIMINGS));
        ControlCenter center = new ControlCenter(signals);
        tick(center, 35);

        for (int position = 0; position < signals.size(); position++) {
            center.emergencyApproaching(position);
            tick(center, 5);
            center.emergencyPassed(position);
        }

        for (TrafficSignal signal : signals) {
            assertFalse(signal.isPreempted());
            assertEquals(Phase.NS_GREEN, signal.phase());
        }
    }

    private static void tick(ControlCenter center, int seconds) {
        for (int i = 0; i < seconds; i++) {
            center.tick();
        }
    }
}
