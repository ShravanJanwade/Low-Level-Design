package trafficsignal.signal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import trafficsignal.model.Phase;
import trafficsignal.model.Timings;

@DisplayName("TrafficSignal crossing requests, part 2, hidden cases")
class CrossingHiddenTest {
    /** Green 30 s, yellow 5 s, walk 10 s, minimum green 10 s. */
    private final TrafficSignal signal = new TrafficSignal(new Timings(30, 5, 10, 10));

    @Test
    @DisplayName("a press during the walk is ignored")
    void pressDuringWalk() {
        tick(20);
        signal.requestCrossing();
        tick(5);
        signal.requestCrossing();

        tick(10);
        assertEquals(Phase.EW_GREEN, signal.phase());
        assertEquals(30, signal.secondsLeft());
        tick(35);
        assertEquals(Phase.NS_GREEN, signal.phase());
    }

    @Test
    @DisplayName("a press during a yellow brings a walk right after that yellow")
    void pressDuringYellow() {
        tick(30);
        signal.requestCrossing();

        tick(5);

        assertEquals(Phase.WALK, signal.phase());
    }

    @Test
    @DisplayName("without a press the signal never shows a walk")
    void noPressNoWalk() {
        for (int second = 0; second < 140; second++) {
            assertNotEquals(Phase.WALK, signal.phase(), "a walk appeared at second " + second);
            signal.tick();
        }
    }

    @Test
    @DisplayName("the walk lasts exactly the walk time")
    void walkLength() {
        tick(20);
        signal.requestCrossing();
        tick(5);
        assertEquals(10, signal.secondsLeft());

        tick(9);
        assertEquals(Phase.WALK, signal.phase());
        tick(1);
        assertEquals(Phase.EW_GREEN, signal.phase());
    }

    @Test
    @DisplayName("a press exactly at the minimum green ends the green at once, with its full yellow")
    void pressAtMinimum() {
        tick(10);

        signal.requestCrossing();

        assertEquals(Phase.NS_YELLOW, signal.phase());
        assertEquals(5, signal.secondsLeft());
    }

    @Test
    @DisplayName("a press during east-west green cuts that green the same way")
    void eastWestToo() {
        tick(35 + 12);

        signal.requestCrossing();
        assertEquals(Phase.EW_YELLOW, signal.phase());
        tick(15);

        assertEquals(Phase.NS_GREEN, signal.phase());
    }

    @Test
    @DisplayName("after a walk, the cycle carries on in the usual order")
    void cycleResumes() {
        signal.requestCrossing();
        tick(25);
        assertEquals(Phase.EW_GREEN, signal.phase());

        tick(30);
        assertEquals(Phase.EW_YELLOW, signal.phase());
        tick(5);
        assertEquals(Phase.NS_GREEN, signal.phase());
    }

    private void tick(int seconds) {
        for (int i = 0; i < seconds; i++) {
            signal.tick();
        }
    }
}
