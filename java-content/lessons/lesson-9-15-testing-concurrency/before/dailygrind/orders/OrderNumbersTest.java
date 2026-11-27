package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order numbers")
class OrderNumbersTest {
    @Test
    @DisplayName("eight tills taking orders at once never share a number")
    void noSharedNumbers() throws InterruptedException {
        OrderNumbers numbers = new OrderNumbers();
        Set<Integer> seen = ConcurrentHashMap.newKeySet();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            Thread till =
                    new Thread(
                            () -> {
                                awaitQuietly(start);
                                for (int order = 0; order < 1_000; order++) {
                                    seen.add(numbers.next());
                                }
                            });
            till.start();
            tills.add(till);
        }
        start.countDown();
        for (Thread till : tills) {
            till.join();
        }

        assertEquals(8_000, seen.size());
    }

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
