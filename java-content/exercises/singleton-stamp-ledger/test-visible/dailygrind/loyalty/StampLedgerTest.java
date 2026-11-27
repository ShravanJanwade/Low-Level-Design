package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.List;
import java.util.Set;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("StampLedger")
class StampLedgerTest {
    private static final int TILLS = 16;

    @Test
    @DisplayName("returns the same ledger on every call")
    void sameLedgerEveryCall() {
        forgetLedger();
        assertSame(StampLedger.getInstance(), StampLedger.getInstance());
    }

    @Test
    @DisplayName("gives 16 tills that ask at the same moment one and the same ledger")
    @Tag("concurrency")
    void oneLedgerForTillsStartingTogether() throws Exception {
        forgetLedger();
        Set<StampLedger> ledgers = Collections.newSetFromMap(new IdentityHashMap<>());
        ledgers.addAll(ledgersFromTillsStartingTogether());
        assertEquals(
                1,
                ledgers.size(),
                TILLS + " tills got " + ledgers.size() + " different ledgers. getInstance() must build "
                        + "exactly one, even when tills call it at the same moment.");
    }

    /** Starts every till at the same moment and collects the ledger each one is given. */
    private static List<StampLedger> ledgersFromTillsStartingTogether() throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(TILLS);
        CountDownLatch ready = new CountDownLatch(TILLS);
        CountDownLatch start = new CountDownLatch(1);
        try {
            List<Future<StampLedger>> results = new ArrayList<>();
            for (int i = 0; i < TILLS; i++) {
                results.add(pool.submit(() -> {
                    ready.countDown();
                    start.await();
                    return StampLedger.getInstance();
                }));
            }
            ready.await();
            start.countDown();
            List<StampLedger> ledgers = new ArrayList<>();
            for (Future<StampLedger> result : results) {
                ledgers.add(result.get(10, TimeUnit.SECONDS));
            }
            return ledgers;
        } finally {
            pool.shutdownNow();
        }
    }

    /**
     * A singleton lives in a static field, so it outlives every test. Clear a lazy field so each
     * run starts with no ledger, like the first morning. A final field, such as the holder
     * idiom's or an enum's, is built once by Java and needs no reset. Having to do this at all is
     * the testing cost of a singleton.
     */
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
