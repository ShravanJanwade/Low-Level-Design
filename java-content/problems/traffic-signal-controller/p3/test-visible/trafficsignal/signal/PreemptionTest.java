package trafficsignal.signal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

@DisplayName("TrafficSignal emergencies, part 3")
class PreemptionTest {
    /** Green 30 s, yellow 5 s, walk 10 s, minimum green 10 s. */
    private final TrafficSignal signal = new TrafficSignal(new Timings(30, 5, 10, 10));

    @Test
    @DisplayName("preempting the road that has green holds that green past its normal time")
    void holdsCurrentGreen() {
        signal.preempt(Road.NORTH_SOUTH);

        tick(100);

        assertEquals(Phase.NS_GREEN, signal.phase());
        assertTrue(signal.isPreempted());
    }

    @Test
    @DisplayName("preempting the other road ends its green at once, then gives the emergency road green and holds it")
    void switchesSafely() {
        tick(35);

        signal.preempt(Road.NORTH_SOUTH);
        assertEquals(Phase.EW_YELLOW, signal.phase());
        assertEquals(5, signal.secondsLeft());
        tick(5);
        assertEquals(Phase.NS_GREEN, signal.phase());
        tick(100);

        assertEquals(Phase.NS_GREEN, signal.phase());
    }

    @Test
    @DisplayName("release starts the held green again with its full time, and the cycle carries on")
    void releaseResumes() {
        signal.preempt(Road.NORTH_SOUTH);
        tick(50);

        signal.release();
        assertFalse(signal.isPreempted());
        assertEquals(30, signal.secondsLeft());
        tick(30);

        assertEquals(Phase.NS_YELLOW, signal.phase());
    }

    private void tick(int seconds) {
        for (int i = 0; i < seconds; i++) {
            signal.tick();
        }
    }
}
