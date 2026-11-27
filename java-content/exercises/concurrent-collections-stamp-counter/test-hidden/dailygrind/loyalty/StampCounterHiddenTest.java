package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("StampCounter, hidden cases")
class StampCounterHiddenTest {
    private static final int CUSTOMERS = 50;
    private static final String TILL_THREAD = "stamp-counter-till";
    private static final String STUCK_THREAD = TILL_THREAD + "-stuck";

    /** Fails at once, starting no threads, if a till from an earlier test is still stuck. */
    @BeforeEach
    void noTillStillStuck() throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(500);
        for (Thread thread : Thread.getAllStackTraces().keySet()) {
            String name = thread.getName();
            if (name.equals(TILL_THREAD)) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            }
            if ((name.equals(TILL_THREAD) || name.equals(STUCK_THREAD)) && thread.isAlive()) {
                thread.setName(STUCK_THREAD);
                fail("A till from an earlier test is still stuck inside StampCounter, so this test"
                        + " starts no more tills. Fix the first failing test first.");
            }
        }
    }

    @Test
    @DisplayName("rejects a missing customer")
    void missingCustomer() {
        StampCounter<String> counter = new StampCounter<>();

        assertThrows(NullPointerException.class, () -> counter.stamp(null));
    }

    @Test
    @DisplayName("a snapshot is a copy that later stamps do not change")
    void snapshotIsACopy() {
        StampCounter<String> counter = new StampCounter<>();
        counter.stamp("Maya");
        counter.stamp("Maya");

        Map<String, Integer> before = counter.snapshot();
        counter.stamp("Maya");

        assertEquals(Map.of("Maya", 2), before);
        assertEquals(Map.of("Maya", 3), counter.snapshot());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("reading one customer's stamps never waits for a till stamping another")
    void readersDoNotWait() throws InterruptedException {
        StampCounter<Customer> counter = new StampCounter<>();
        Customer maya = new Customer("Maya");
        Customer sam = new Customer("Sam");

        maya.stallNextLookup();
        TillThread<Integer> stalled = TillThread.start(() -> counter.stamp(maya), null);
        try {
            maya.awaitStalled();
            TillThread<Integer> reader = TillThread.start(() -> counter.stamps(sam), null);
            waitUntil(reader::settled, "the reader should either finish or wait");
            assertTrue(
                    reader.finished(),
                    "Reading Sam's stamps waited for a till that was stamping Maya; reads should take no lock");
            assertEquals(0, reader.result());
        } finally {
            maya.carryOn();
        }

        assertEquals(1, stalled.result());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("eight tills stamping fifty customers at once give every customer all their stamps")
    void manyCustomersAtOnce() throws InterruptedException {
        StampCounter<String> counter = new StampCounter<>();
        CountDownLatch start = new CountDownLatch(1);
        List<TillThread<Integer>> tills = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            tills.add(TillThread.start(() -> stampEveryone(counter), start));
        }

        start.countDown();
        for (TillThread<Integer> till : tills) {
            till.result();
        }

        for (int c = 0; c < CUSTOMERS; c++) {
            assertEquals(160, counter.stamps("customer-" + c), "customer-" + c + " lost stamps");
        }
    }

    private static int stampEveryone(StampCounter<String> counter) {
        int stamped = 0;
        for (int round = 0; round < 20; round++) {
            for (int c = 0; c < CUSTOMERS; c++) {
                counter.stamp("customer-" + c);
                stamped++;
            }
        }
        return stamped;
    }

    private static void waitUntil(BooleanSupplier condition, String message)
            throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    /** A customer whose hashCode() can make the calling till stall inside the map. */
    private static final class Customer {
        private final String name;
        private final AtomicBoolean stallNext = new AtomicBoolean();
        private final CountDownLatch stalled = new CountDownLatch(1);
        private final CountDownLatch carryOn = new CountDownLatch(1);

        Customer(String name) {
            this.name = name;
        }

        void stallNextLookup() {
            stallNext.set(true);
        }

        void awaitStalled() throws InterruptedException {
            if (!stalled.await(2, TimeUnit.SECONDS)) {
                fail("The till never looked the customer up in the map");
            }
        }

        void carryOn() {
            carryOn.countDown();
        }

        @Override
        public int hashCode() {
            if (stallNext.compareAndSet(true, false)) {
                stalled.countDown();
                try {
                    carryOn.await(2, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return name.hashCode();
        }

        @Override
        public boolean equals(Object other) {
            return other instanceof Customer customer && customer.name.equals(name);
        }

        @Override
        public String toString() {
            return name;
        }
    }

    /** One call, which may throw. */
    private interface Call<T> {
        T run() throws Exception;
    }

    /** A till on its own daemon thread, making one call. */
    private static final class TillThread<T> {
        private final Thread thread;
        private final AtomicReference<T> result = new AtomicReference<>();
        private final AtomicReference<Throwable> problem = new AtomicReference<>();
        private volatile boolean asking;

        private TillThread(Call<T> call, CountDownLatch start) {
            thread =
                    new Thread(
                            () -> {
                                try {
                                    if (start != null) {
                                        start.await();
                                    }
                                    asking = true;
                                    result.set(call.run());
                                } catch (Throwable t) {
                                    problem.set(t);
                                }
                            },
                            TILL_THREAD);
            thread.setDaemon(true);
        }

        static <T> TillThread<T> start(Call<T> call, CountDownLatch start) {
            TillThread<T> till = new TillThread<>(call, start);
            till.thread.start();
            return till;
        }

        boolean settled() {
            Thread.State state = thread.getState();
            boolean parked =
                    state == Thread.State.BLOCKED
                            || state == Thread.State.WAITING
                            || state == Thread.State.TIMED_WAITING;
            return finished() || (asking && parked);
        }

        boolean finished() {
            return thread.getState() == Thread.State.TERMINATED;
        }

        T result() throws InterruptedException {
            thread.join(2_000);
            if (thread.isAlive()) {
                thread.setName(STUCK_THREAD);
                fail("A till is stuck. Is it waiting for a lock that is never released?");
            }
            if (problem.get() != null) {
                fail("A till's call threw " + problem.get());
            }
            return result.get();
        }
    }
}
