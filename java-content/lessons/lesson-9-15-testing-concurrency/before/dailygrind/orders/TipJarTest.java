package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Tip jar")
class TipJarTest {
    @Test
    @DisplayName("tips from four tills at once all land in the jar")
    void everyTipCounts() throws InterruptedException {
        TipJar jar = new TipJar();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            Thread till =
                    new Thread(
                            () -> {
                                awaitQuietly(start);
                                for (int tip = 0; tip < 1_000; tip++) {
                                    jar.add(25);
                                }
                            });
            till.start();
            tills.add(till);
        }
        start.countDown();
        for (Thread till : tills) {
            till.join();
        }

        assertEquals(100_000, jar.totalCents());
    }

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
