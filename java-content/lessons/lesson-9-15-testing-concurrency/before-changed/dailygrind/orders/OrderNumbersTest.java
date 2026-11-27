package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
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
        Queue<Throwable> failures = new ConcurrentLinkedQueue<>();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            Thread till =
                    new Thread(
                            () -> {
                                try {
                                    start.await();
                                    for (int order = 0; order < 1_000; order++) {
                                        seen.add(numbers.next());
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
        assertEquals(8_000, seen.size());
    }
}
