package trafficsignal.signal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import trafficsignal.model.Light;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

@DisplayName("TrafficSignal, part 1")
class TrafficSignalTest {
    private static final Timings TIMINGS = new Timings(30, 5, 10, 10);

    private final TrafficSignal signal = new TrafficSignal(TIMINGS);

    @Test
    @DisplayName("a new signal starts with north-south green and east-west red")
    void startsNorthSouthGreen() {
        assertEquals(Phase.NS_GREEN, signal.phase());
        assertEquals(Light.GREEN, signal.lightFor(Road.NORTH_SOUTH));
        assertEquals(Light.RED, signal.lightFor(Road.EAST_WEST));
    }

    @Test
    @DisplayName("after its green time, north-south turns yellow")
    void greenThenYellow() {
        tick(29);
        assertEquals(Phase.NS_GREEN, signal.phase());

        tick(1);

        assertEquals(Phase.NS_YELLOW, signal.phase());
        assertEquals(Light.YELLOW, signal.lightFor(Road.NORTH_SOUTH));
        assertEquals(Light.RED, signal.lightFor(Road.EAST_WEST));
    }

    @Test
    @DisplayName("after the yellow, east-west turns green and north-south red")
    void yellowThenOtherGreen() {
        tick(35);

        assertEquals(Phase.EW_GREEN, signal.phase());
        assertEquals(Light.RED, signal.lightFor(Road.NORTH_SOUTH));
        assertEquals(Light.GREEN, signal.lightFor(Road.EAST_WEST));
    }

    @Test
    @DisplayName("after both roads have had green and yellow, the cycle starts again")
    void fullCycle() {
        tick(65);
        assertEquals(Phase.EW_YELLOW, signal.phase());

        tick(5);

        assertEquals(Phase.NS_GREEN, signal.phase());
    }

    @Test
    @DisplayName("secondsLeft counts down within a phase")
    void secondsLeftCountsDown() {
        assertEquals(30, signal.secondsLeft());

        tick(12);

        assertEquals(18, signal.secondsLeft());
    }

    @Test
    @DisplayName("at every second of a cycle, at least one road shows red")
    void neverBothMoving() {
        for (int second = 0; second < 70; second++) {
            boolean oneRed = signal.lightFor(Road.NORTH_SOUTH) == Light.RED || signal.lightFor(Road.EAST_WEST) == Light.RED;
            assertTrue(oneRed, "both roads could move at second " + second + " in " + signal.phase());
            signal.tick();
        }
    }

    private void tick(int seconds) {
        for (int i = 0; i < seconds; i++) {
            signal.tick();
        }
    }
}
