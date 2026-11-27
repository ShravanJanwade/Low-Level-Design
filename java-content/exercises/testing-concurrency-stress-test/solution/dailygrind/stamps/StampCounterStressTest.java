package dailygrind.stamps;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Queue;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;

/** Tests for the stamp counter: one till, and many tills at the same moment, run many times. */
@DisplayName("Stamp counter")
class StampCounterStressTest {
    private static final int TILLS = 8;
    private static final int STAMPS_PER_TILL = 2_000;

    @Test
    @DisplayName("one till adding a thousand stamps counts a thousand")
    void oneTill() {
        StampCounter counter = Counters.counter();

        for (int stamp = 0; stamp < 1_000; stamp++) {
            counter.increment();
        }

        assertEquals(1_000, counter.count());
    }

    @RepeatedTest(10)
    @DisplayName("eight tills adding stamps at the same moment lose none of them")
    void eightTillsAtOnce() throws InterruptedException {
        StampCounter counter = Counters.counter();
        CountDownLatch ready = new CountDownLatch(TILLS);
        CountDownLatch start = new CountDownLatch(1);
        CountDownLatch finished = new CountDownLatch(TILLS);
        Queue<Throwable> failures = new ConcurrentLinkedQueue<>();
        for (int till = 0; till < TILLS; till++) {
            Thread thread = new Thread(() -> addStamps(counter, ready, start, finished, failures));
            thread.setDaemon(true);
            thread.start();
        }

        assertTrue(ready.await(2, TimeUnit.SECONDS), "the tills never got ready");
        start.countDown();
        assertTrue(
                finished.await(2, TimeUnit.SECONDS), "the tills did not finish within 2 seconds");

        assertEquals(List.of(), List.copyOf(failures));
        assertEquals(TILLS * STAMPS_PER_TILL, counter.count());
    }

    /** One till: report ready, wait at the gate, add stamps, and always report finished. */
    private static void addStamps(
            StampCounter counter,
            CountDownLatch ready,
            CountDownLatch start,
            CountDownLatch finished,
            Queue<Throwable> failures) {
        ready.countDown();
        try {
            start.await();
            for (int stamp = 0; stamp < STAMPS_PER_TILL; stamp++) {
                counter.increment();
            }
        } catch (Throwable failure) {
            failures.add(failure);
        } finally {
            finished.countDown();
        }
    }
}
