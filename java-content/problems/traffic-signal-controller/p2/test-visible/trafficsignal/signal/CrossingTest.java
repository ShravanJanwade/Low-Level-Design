package trafficsignal.signal;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import trafficsignal.model.Light;
import trafficsignal.model.PedestrianLight;
import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;

@DisplayName("TrafficSignal crossing requests, part 2")
class CrossingTest {
    /** Green 30 s, yellow 5 s, walk 10 s, minimum green 10 s. */
    private final TrafficSignal signal = new TrafficSignal(new Timings(30, 5, 10, 10));

    @Test
    @DisplayName("a request is answered by a walk phase after the next yellow, with every vehicle light red")
    void walkAfterYellow() {
        signal.requestCrossing();
        tick(15);

        assertEquals(Phase.WALK, signal.phase());
        assertEquals(Light.RED, signal.lightFor(Road.NORTH_SOUTH));
        assertEquals(Light.RED, signal.lightFor(Road.EAST_WEST));
    }

    @Test
    @DisplayName("after the walk, the road whose turn was next gets its green")
    void greenAfterWalk() {
        signal.requestCrossing();

        tick(25);

        assertEquals(Phase.EW_GREEN, signal.phase());
    }

    @Test
    @DisplayName("a request after the minimum green ends the green at once")
    void lateRequestEndsGreen() {
        tick(20);

        signal.requestCrossing();

        assertEquals(Phase.NS_YELLOW, signal.phase());
        assertEquals(5, signal.secondsLeft());
    }

    @Test
    @DisplayName("a request before the minimum green keeps the green until its minimum")
    void earlyRequestKeepsMinimum() {
        tick(4);

        signal.requestCrossing();

        assertEquals(Phase.NS_GREEN, signal.phase());
        assertEquals(6, signal.secondsLeft());
    }

    @Test
    @DisplayName("the pedestrian light shows WALK only during the walk phase")
    void pedestrianLight() {
        tick(20);
        signal.requestCrossing();
        assertEquals(PedestrianLight.DONT_WALK, signal.pedestrianLight());

        tick(5);
        assertEquals(PedestrianLight.WALK, signal.pedestrianLight());

        tick(10);
        assertEquals(PedestrianLight.DONT_WALK, signal.pedestrianLight());
    }

    @Test
    @DisplayName("pressing the button several times before the walk gives one walk phase")
    void severalPressesOneWalk() {
        tick(20);
        signal.requestCrossing();
        signal.requestCrossing();
        signal.requestCrossing();
        tick(15);
        assertEquals(Phase.EW_GREEN, signal.phase());

        tick(35);

        assertEquals(Phase.NS_GREEN, signal.phase());
    }

    private void tick(int seconds) {
        for (int i = 0; i < seconds; i++) {
            signal.tick();
        }
    }
}
