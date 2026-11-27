package trafficsignal.signal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import trafficsignal.model.Phase;
import trafficsignal.model.Timings;

@DisplayName("TrafficSignal, part 1, hidden cases")
class TrafficSignalHiddenTest {
    @Test
    @DisplayName("the phases always come in the same order")
    void phaseOrder() {
        TrafficSignal signal = new TrafficSignal(new Timings(3, 1, 1, 1));

        List<Phase> seen = changes(signal, 16);

        assertEquals(
                List.of(Phase.NS_YELLOW, Phase.EW_GREEN, Phase.EW_YELLOW, Phase.NS_GREEN,
                        Phase.NS_YELLOW, Phase.EW_GREEN, Phase.EW_YELLOW, Phase.NS_GREEN),
                seen);
    }

    @Test
    @DisplayName("each new phase starts with its full duration")
    void freshTimerPerPhase() {
        TrafficSignal signal = new TrafficSignal(new Timings(4, 2, 1, 1));
        tick(signal, 4);

        assertEquals(2, signal.secondsLeft());
        tick(signal, 2);
        assertEquals(4, signal.secondsLeft());
    }

    @Test
    @DisplayName("hundreds of cycles later, the signal is exactly where the arithmetic says")
    void longRun() {
        TrafficSignal signal = new TrafficSignal(new Timings(30, 5, 10, 10));

        tick(signal, 70 * 300 + 40);

        assertEquals(Phase.EW_GREEN, signal.phase());
        assertEquals(25, signal.secondsLeft());
    }

    @Test
    @DisplayName("a one-second green and yellow still alternate correctly")
    void shortestPhases() {
        TrafficSignal signal = new TrafficSignal(new Timings(1, 1, 1, 1));

        assertEquals(List.of(Phase.NS_YELLOW, Phase.EW_GREEN, Phase.EW_YELLOW, Phase.NS_GREEN), changes(signal, 4));
    }

    @Test
    @DisplayName("a signal needs its timings")
    void timingsRequired() {
        assertThrows(NullPointerException.class, () -> new TrafficSignal(null));
    }

    @Test
    @DisplayName("lightFor needs a road")
    void roadRequired() {
        TrafficSignal signal = new TrafficSignal(new Timings(3, 1, 1, 1));

        assertThrows(NullPointerException.class, () -> signal.lightFor(null));
    }

    private static List<Phase> changes(TrafficSignal signal, int seconds) {
        List<Phase> seen = new ArrayList<>();
        for (int i = 0; i < seconds; i++) {
            Phase before = signal.phase();
            signal.tick();
            if (signal.phase() != before) {
                seen.add(signal.phase());
            }
        }
        return seen;
    }

    private static void tick(TrafficSignal signal, int seconds) {
        for (int i = 0; i < seconds; i++) {
            signal.tick();
        }
    }
}
