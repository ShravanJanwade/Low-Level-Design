package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.RepeatedTest;

@DisplayName("Order numbers under load")
class OrderNumbersStressTest {
    private static final int TILLS = 8;
    private static final int ORDERS_PER_TILL = 1_000;

    @RepeatedTest(20)
    @DisplayName("eight tills taking orders at the same moment never share a number")
    void noTwoOrdersShareANumber() throws InterruptedException {
        OrderNumbers numbers = new OrderNumbers();
        Set<Integer> seen = ConcurrentHashMap.newKeySet();
        Queue<Throwable> failures = new ConcurrentLinkedQueue<>();
        CountDownLatch ready = new CountDownLatch(TILLS);
        CountDownLatch start = new CountDownLatch(1);
        CountDownLatch finished = new CountDownLatch(TILLS);
        for (int till = 0; till < TILLS; till++) {
            Thread thread =
                    new Thread(
                            () -> {
                                ready.countDown();
                                try {
                                    start.await();
                                    for (int order = 0; order < ORDERS_PER_TILL; order++) {
                                        seen.add(numbers.next());
                                    }
                                } catch (Throwable failure) {
                                    failures.add(failure);
                                } finally {
                                    finished.countDown();
                                }
                            });
            thread.setDaemon(true);
            thread.start();
        }

        assertTrue(ready.await(2, TimeUnit.SECONDS), "the tills never got ready");
        start.countDown();
        assertTrue(finished.await(2, TimeUnit.SECONDS), "the tills did not finish: is one stuck?");

        assertEquals(List.of(), List.copyOf(failures));
        assertEquals(TILLS * ORDERS_PER_TILL, seen.size(), "some numbers were handed out twice");
        assertEquals(TILLS * ORDERS_PER_TILL, numbers.issued());
    }
}
