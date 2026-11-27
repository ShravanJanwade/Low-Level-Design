package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("ReaderPool, hidden cases")
class ReaderPoolHiddenTest {
    @Test
    @DisplayName("rejects an empty list of readers")
    void emptyList() {
        assertThrows(IllegalArgumentException.class, () -> new ReaderPool(List.of()));
    }

    @Test
    @DisplayName("rejects a reader that never came from this pool")
    void foreignReader() {
        ReaderPool pool = new ReaderPool(readers(2));

        assertThrows(IllegalArgumentException.class, () -> pool.giveBack(new CardReader(9)));
    }

    @Test
    @DisplayName("tryLease hands over a free reader straight away")
    void tryLeaseWhenFree() throws InterruptedException {
        ReaderPool pool = new ReaderPool(readers(1));

        assertTrue(pool.tryLease(0, TimeUnit.MILLISECONDS).isPresent());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a till that has to wait gets the reader another till gives back")
    void waitingTillGetsReturnedReader() throws InterruptedException {
        ReaderPool pool = new ReaderPool(readers(1));
        CardReader first = pool.lease();
        AtomicBoolean asking = new AtomicBoolean();
        AtomicReference<CardReader> got = new AtomicReference<>();
        Queue<String> problems = new ConcurrentLinkedQueue<>();

        Thread till =
                startDaemon(
                        () -> {
                            asking.set(true);
                            got.set(pool.lease());
                        },
                        problems);
        waitUntil(
                () -> got.get() != null || (asking.get() && parked(till)) || !till.isAlive(),
                "the second till should wait inside lease() while the only reader is out");
        assertNull(got.get(), "lease() should wait while every reader is out");

        pool.giveBack(first);
        till.join(5_000);

        assertSame(first, got.get());
        assertEquals(List.of(), List.copyOf(problems));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("eight tills, two hundred sales each: no reader is shared and at most three are out")
    void manyTills() throws InterruptedException {
        ReaderPool pool = new ReaderPool(readers(3));
        Set<CardReader> held = ConcurrentHashMap.newKeySet();
        AtomicInteger out = new AtomicInteger();
        AtomicInteger mostOut = new AtomicInteger();
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            tills.add(
                    startDaemon(
                            () -> {
                                start.await();
                                for (int sale = 0; sale < 200; sale++) {
                                    CardReader reader = pool.lease();
                                    mostOut.accumulateAndGet(out.incrementAndGet(), Math::max);
                                    if (!held.add(reader)) {
                                        problems.add(reader + " was lent to two tills at once");
                                    }
                                    Thread.yield();
                                    held.remove(reader);
                                    out.decrementAndGet();
                                    pool.giveBack(reader);
                                }
                            },
                            problems));
        }

        start.countDown();
        joinAll(tills);

        assertEquals(List.of(), problems.stream().distinct().limit(3).toList());
        assertTrue(mostOut.get() <= 3, mostOut.get() + " readers were out at once; the pool has 3");
        assertEquals(3, pool.available());
    }

    private static List<CardReader> readers(int count) {
        List<CardReader> readers = new ArrayList<>();
        for (int number = 1; number <= count; number++) {
            readers.add(new CardReader(number));
        }
        return readers;
    }

    /** A till's work, which may throw; anything it throws is recorded as a problem. */
    private interface TillWork {
        void run() throws Exception;
    }

    private static Thread startDaemon(TillWork work, Queue<String> problems) {
        Thread thread =
                new Thread(
                        () -> {
                            try {
                                work.run();
                            } catch (Exception e) {
                                problems.add(e.toString());
                            }
                        });
        thread.setDaemon(true);
        thread.start();
        return thread;
    }

    private static boolean parked(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING;
    }

    private static void waitUntil(BooleanSupplier condition, String message)
            throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    private static void joinAll(List<Thread> tills) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        for (Thread till : tills) {
            till.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            assertFalse(till.isAlive(), "a till is stuck in lease(); does giveBack() release?");
        }
    }
}
