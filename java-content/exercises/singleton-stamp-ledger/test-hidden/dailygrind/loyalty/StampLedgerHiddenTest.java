package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("StampLedger, more cases")
class StampLedgerHiddenTest {
    private static final int TILLS = 16;
    private static final AtomicInteger RUN = new AtomicInteger();

    @Test
    @DisplayName("keeps every stamp when 16 tills add one at the same moment")
    @Tag("concurrency")
    void keepsEveryStamp() throws Exception {
        forgetLedger();
        String customer = "ana-" + RUN.incrementAndGet();
        everyTillAtOnce(() -> {
            StampLedger.getInstance().addStamp(customer);
            return null;
        });
        assertEquals(
                TILLS,
                StampLedger.getInstance().stamps(customer),
                "Stamps written to a second ledger are lost. Every till must get the same ledger.");
    }

    @Test
    @DisplayName("counts stamps for each customer separately")
    void countsEachCustomer() {
        String ana = "ana-" + RUN.incrementAndGet();
        String ben = "ben-" + RUN.incrementAndGet();
        StampLedger ledger = StampLedger.getInstance();
        ledger.addStamp(ana);
        ledger.addStamp(ana);
        ledger.addStamp(ben);
        assertEquals(2, ledger.stamps(ana));
        assertEquals(1, ledger.stamps(ben));
    }

    @Test
    @DisplayName("has no stamps for a customer it has never seen")
    void noStampsForStranger() {
        assertEquals(0, StampLedger.getInstance().stamps("stranger-" + RUN.incrementAndGet()));
    }

    /** Starts every till at the same moment, runs the task on each, and waits for all of them. */
    private static void everyTillAtOnce(Callable<Void> task) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(TILLS);
        CountDownLatch ready = new CountDownLatch(TILLS);
        CountDownLatch start = new CountDownLatch(1);
        try {
            List<Future<Void>> results = new ArrayList<>();
            for (int i = 0; i < TILLS; i++) {
                results.add(pool.submit(() -> {
                    ready.countDown();
                    start.await();
                    return task.call();
                }));
            }
            ready.await();
            start.countDown();
            for (Future<Void> result : results) {
                result.get(10, TimeUnit.SECONDS);
            }
        } finally {
            pool.shutdownNow();
        }
    }

    /** Clears a lazy static field, so each run starts with no ledger. Final fields need no reset. */
    private static void forgetLedger() {
        for (Field field : StampLedger.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            boolean lazyField = Modifier.isStatic(modifiers) && !Modifier.isFinal(modifiers);
            if (lazyField && field.getType() == StampLedger.class) {
                try {
                    field.setAccessible(true);
                    field.set(null, null);
                } catch (IllegalAccessException e) {
                    throw new AssertionError("Could not reset the field " + field.getName(), e);
                }
            }
        }
    }
}
