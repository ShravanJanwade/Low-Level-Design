package dailygrind.sales;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cup counter under a Saturday rush")
class CupCounterTest {
    private static final int TILLS = 4;
    private static final int SALES_PER_TILL = 10_000;

    @Test
    @DisplayName("four tills recording at once lose no sales")
    void noLostSales() throws InterruptedException {
        CupCounter cups = new CupCounter();
        CountDownLatch open = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int i = 0; i < TILLS; i++) {
            Thread till = new Thread(() -> recordSales(cups, open));
            till.start();
            tills.add(till);
        }

        open.countDown();
        for (Thread till : tills) {
            till.join();
        }

        assertEquals(TILLS * SALES_PER_TILL, cups.total());
    }

    private static void recordSales(CupCounter cups, CountDownLatch open) {
        try {
            open.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;
        }
        for (int sale = 0; sale < SALES_PER_TILL; sale++) {
            cups.record();
        }
    }
}
