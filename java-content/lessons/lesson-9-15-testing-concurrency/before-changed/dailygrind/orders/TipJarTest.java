package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Tip jar")
class TipJarTest {
    @Test
    @DisplayName("tips from four tills at once all land in the jar")
    void everyTipCounts() throws InterruptedException {
        TipJar jar = new TipJar();
        Queue<Throwable> failures = new ConcurrentLinkedQueue<>();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            Thread till =
                    new Thread(
                            () -> {
                                try {
                                    start.await();
                                    for (int tip = 0; tip < 1_000; tip++) {
                                        jar.add(25);
                                    }
                                } catch (Throwable failure) {
                                    failures.add(failure);
                                }
                            });
            till.setDaemon(true);
            till.start();
            tills.add(till);
        }
        start.countDown();
        for (Thread till : tills) {
            till.join(5_000);
            assertFalse(till.isAlive(), "a till was still running after 5 seconds");
        }

        assertEquals(List.of(), List.copyOf(failures));
        assertEquals(100_000, jar.totalCents());
    }
}
