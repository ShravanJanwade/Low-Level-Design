package dailygrind.stamps;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Your tests for the stamp counter. So far they only ever use one thread. */
@DisplayName("Stamp counter")
class StampCounterStressTest {
    @Test
    @DisplayName("one till adding a thousand stamps counts a thousand")
    void oneTill() {
        StampCounter counter = Counters.counter();

        for (int stamp = 0; stamp < 1_000; stamp++) {
            counter.increment();
        }

        assertEquals(1_000, counter.count());
    }

    // Add your stress test below: several tills at once, a fresh counter on every run,
    // a timeout on every wait, and an exact check of the total.
}
