package trafficsignal.signal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

@DisplayName("TrafficSignal emergencies, part 3, hidden cases")
class PreemptionHiddenTest {
    /** Green 30 s, yellow 5 s, walk 10 s, minimum green 10 s. */
    private final TrafficSignal signal = new TrafficSignal(new Timings(30, 5, 10, 10));

    @Test
    @DisplayName("an emergency during a walk lets the people finish crossing first")
    void walkFinishesFirst() {
        tick(20);
        signal.requestCrossing();
        tick(5);
        assertEquals(Phase.WALK, signal.phase());

        signal.preempt(Road.NORTH_SOUTH);
        assertEquals(Phase.WALK, signal.phase());
        tick(10);

        assertEquals(Phase.NS_GREEN, signal.phase());
        tick(60);
        assertEquals(Phase.NS_GREEN, signal.phase());
    }

    @Test
    @DisplayName("an emergency during a yellow gives the emergency road green when that yellow ends")
    void yellowFinishesFirst() {
        tick(30);
        signal.preempt(Road.NORTH_SOUTH);

        tick(5);

        assertEquals(Phase.NS_GREEN, signal.phase());
    }

    @Test
    @DisplayName("a crossing request during a hold waits for the release, then gets the minimum green and a walk")
    void requestDuringHold() {
        signal.preempt(Road.NORTH_SOUTH);
        signal.requestCrossing();
        assertEquals(Phase.NS_GREEN, signal.phase());
        tick(50);

        signal.release();
        assertEquals(10, signal.secondsLeft());
        tick(15);

        assertEquals(Phase.WALK, signal.phase());
    }

    @Test
    @DisplayName("a release before the green arrives lets the cycle carry on as usual")
    void earlyRelease() {
        tick(35);
        signal.preempt(Road.NORTH_SOUTH);
        signal.release();
        assertFalse(signal.isPreempted());

        tick(5);
        assertEquals(Phase.NS_GREEN, signal.phase());
        tick(30);
        assertEquals(Phase.NS_YELLOW, signal.phase());
    }

    @Test
    @DisplayName("releasing a signal that was never preempted changes nothing")
    void releaseWithoutPreempt() {
        tick(7);

        signal.release();

        assertEquals(Phase.NS_GREEN, signal.phase());
        assertEquals(23, signal.secondsLeft());
    }

    @Test
    @DisplayName("an emergency on east-west works the same way")
    void eastWestEmergency() {
        signal.preempt(Road.EAST_WEST);
        assertEquals(Phase.NS_YELLOW, signal.phase());

        tick(5 + 100);

        assertEquals(Phase.EW_GREEN, signal.phase());
    }

    private void tick(int seconds) {
        for (int i = 0; i < seconds; i++) {
            signal.tick();
        }
    }
}
