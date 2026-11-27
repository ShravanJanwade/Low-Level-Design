package dailygrind.sales;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("TillCounter")
class TillCounterTest {
    private static final int TILLS = 8;
    private static final int SALES_PER_TILL = 20_000;

    /** Written after every sale, so the compiler cannot batch a till's increments into one. */
    private static volatile int heartbeat;

    /** The tills of the previous repeated run; a run refuses to start more while any is stuck. */
    private static final List<Thread> EARLIER = new ArrayList<>();

    @Tag("concurrency")
    @Test
    @DisplayName("eight tills recording at the same time lose no sales")
    void eightTillsAtOnce() throws InterruptedException {
        for (Thread earlier : EARLIER) {
            assertFalse(earlier.isAlive(), "a till from an earlier run is still stuck inside record()");
        }
        EARLIER.clear();
        TillCounter counter = new TillCounter();
        CountDownLatch ready = new CountDownLatch(TILLS);
        List<Thread> tills = new ArrayList<>();
        for (int i = 0; i < TILLS; i++) {
            Thread till = new Thread(() -> recordSales(counter, ready));
            till.setDaemon(true);
            till.start();
            tills.add(till);
            EARLIER.add(till);
        }

        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        for (Thread till : tills) {
            till.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            assertFalse(till.isAlive(), "a till never finished recording its sales");
        }

        int lost = TILLS * SALES_PER_TILL - counter.total();
        assertEquals(0, lost, lost + " of " + TILLS * SALES_PER_TILL + " sales were lost");
    }

    /** Waits at the start line until every till is ready, so they all record at the same moment. */
    private static void recordSales(CupCounter counter, CountDownLatch ready) {
        ready.countDown();
        while (ready.getCount() > 0) {
            Thread.onSpinWait();
        }
        for (int sale = 0; sale < SALES_PER_TILL; sale++) {
            counter.record();
            heartbeat = sale;
        }
    }
}
