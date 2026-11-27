package dailygrind.sales;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.concurrent.CountDownLatch;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cup counter")
class CupCounterTest {
    private static final int SALES = 10_000;

    @Test
    @DisplayName("sales from both tills add up")
    void bothTillsCount() {
        CupCounter counter = new CupCounter();

        new FrontTill(counter).sellCoffee();
        new DriveThrough(counter).sellCoffee();

        assertEquals(2, counter.getCups());
    }

    @Test
    @DisplayName("both tills selling at once lose no sales")
    void bothTillsAtOnce() throws InterruptedException {
        CupCounter counter = new CupCounter();
        FrontTill front = new FrontTill(counter);
        DriveThrough window = new DriveThrough(counter);
        CountDownLatch open = new CountDownLatch(1);
        Thread first = start(open, front::sellCoffee);
        Thread second = start(open, window::sellCoffee);

        open.countDown();
        first.join();
        second.join();

        assertEquals(2 * SALES, counter.getCups());
    }

    private static Thread start(CountDownLatch open, Runnable sale) {
        Thread till =
                new Thread(
                        () -> {
                            try {
                                open.await();
                            } catch (InterruptedException e) {
                                Thread.currentThread().interrupt();
                                return;
                            }
                            for (int i = 0; i < SALES; i++) {
                                sale.run();
                            }
                        });
        till.start();
        return till;
    }
}
