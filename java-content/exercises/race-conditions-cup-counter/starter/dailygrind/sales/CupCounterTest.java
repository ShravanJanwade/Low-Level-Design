package dailygrind.sales;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Your tests for the cup counter. Add one that makes several tills record at the same time. */
@DisplayName("Cup counter")
class CupCounterTest {
    @Test
    @DisplayName("three sales on one till count three cups")
    void oneTill() {
        CupCounter counter = Counters.newCounter();

        counter.record();
        counter.record();
        counter.record();

        assertEquals(3, counter.total());
    }

    // Add your test below. Start several threads together with a CountDownLatch, have each
    // record many sales on the same counter, wait for them all, then check the total.
    // Always get the counter from Counters.newCounter().
}
