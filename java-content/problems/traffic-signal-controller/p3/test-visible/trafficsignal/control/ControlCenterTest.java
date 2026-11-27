package trafficsignal.control;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import trafficsignal.model.Phase;
import trafficsignal.model.Timings;
import trafficsignal.signal.TrafficSignal;

@DisplayName("ControlCenter, part 3")
class ControlCenterTest {
    private static final Timings TIMINGS = new Timings(30, 5, 10, 10);

    private final TrafficSignal elm = new TrafficSignal(TIMINGS);
    private final TrafficSignal oak = new TrafficSignal(TIMINGS);
    private final TrafficSignal pine = new TrafficSignal(TIMINGS);
    private final ControlCenter center = new ControlCenter(List.of(elm, oak, pine));

    @Test
    @DisplayName("the control center ticks every signal once per tick")
    void ticksEverySignal() {
        tick(30);

        assertEquals(List.of(Phase.NS_YELLOW, Phase.NS_YELLOW, Phase.NS_YELLOW), List.of(elm.phase(), oak.phase(), pine.phase()));
    }

    @Test
    @DisplayName("an approaching vehicle gets the signal it approaches and the next one, and no others")
    void preemptsTwoSignals() {
        tick(35);

        center.emergencyApproaching(0);

        assertEquals(List.of(Phase.EW_YELLOW, Phase.EW_YELLOW, Phase.EW_GREEN), List.of(elm.phase(), oak.phase(), pine.phase()));
        tick(5);
        assertEquals(List.of(Phase.NS_GREEN, Phase.NS_GREEN, Phase.EW_GREEN), List.of(elm.phase(), oak.phase(), pine.phase()));
        assertFalse(pine.isPreempted());
    }

    @Test
    @DisplayName("a signal is released once the vehicle has passed it, while the next one stays held")
    void releasesPassedSignal() {
        tick(35);
        center.emergencyApproaching(0);
        tick(5);

        center.emergencyPassed(0);

        assertFalse(elm.isPreempted());
        assertEquals(30, elm.secondsLeft());
        assertTrue(oak.isPreempted());
    }

    private void tick(int seconds) {
        for (int i = 0; i < seconds; i++) {
            center.tick();
        }
    }
}
