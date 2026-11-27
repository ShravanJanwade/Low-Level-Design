package dailygrind.sales;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Tests for the cup counter, including one that makes several tills record at once. */
@DisplayName("Cup counter")
class CupCounterTest {
    private static final int TILLS = 4;
    private static final int SALES_PER_TILL = 10_000;

    @Test
    @DisplayName("three sales on one till count three cups")
    void oneTill() {
        CupCounter counter = Counters.newCounter();

        counter.record();
        counter.record();
        counter.record();

        assertEquals(3, counter.total());
    }

    @Test
    @DisplayName("four tills recording at the same time lose no sales")
    void fourTillsAtOnce() throws InterruptedException {
        CupCounter counter = Counters.newCounter();
        CountDownLatch open = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int i = 0; i < TILLS; i++) {
            Thread till = new Thread(() -> recordSales(counter, open));
            till.start();
            tills.add(till);
        }

        open.countDown();
        for (Thread till : tills) {
            till.join();
        }

        assertEquals(TILLS * SALES_PER_TILL, counter.total());
    }

    /** One till: waits at the start line, then records its sales as fast as it can. */
    private static void recordSales(CupCounter counter, CountDownLatch open) {
        try {
            open.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;
        }
        for (int sale = 0; sale < SALES_PER_TILL; sale++) {
            counter.record();
        }
    }
}
