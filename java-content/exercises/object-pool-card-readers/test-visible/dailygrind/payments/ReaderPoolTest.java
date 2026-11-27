package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicIntegerArray;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("ReaderPool")
class ReaderPoolTest {
    private static final int TILLS = 6;

    @Test
    @DisplayName("three leases get three different readers")
    void distinctReaders() throws InterruptedException {
        ReaderPool pool = new ReaderPool(readers(3));
        Set<CardReader> out = new HashSet<>();

        for (int till = 0; till < 3; till++) {
            out.add(pool.lease());
        }

        assertEquals(3, out.size());
    }

    @Test
    @DisplayName("a reader that comes back can be leased again")
    void reuse() throws InterruptedException {
        ReaderPool pool = new ReaderPool(readers(1));
        CardReader reader = pool.lease();

        pool.giveBack(reader);

        assertSame(reader, pool.lease());
    }

    @Test
    @DisplayName("available() counts the readers left on the shelf")
    void available() throws InterruptedException {
        ReaderPool pool = new ReaderPool(readers(3));

        pool.lease();
        pool.lease();

        assertEquals(1, pool.available());
    }

    @Test
    @DisplayName("tryLease gives up after the timeout when every reader is out")
    void tryLeaseTimesOut() throws InterruptedException {
        ReaderPool pool = new ReaderPool(readers(2));
        pool.lease();
        pool.lease();

        assertTrue(pool.tryLease(20, TimeUnit.MILLISECONDS).isEmpty());
    }

    @Test
    @DisplayName("a reader given back twice is rejected")
    void giveBackTwice() throws InterruptedException {
        ReaderPool pool = new ReaderPool(readers(2));
        CardReader reader = pool.lease();
        pool.giveBack(reader);

        assertThrows(IllegalArgumentException.class, () -> pool.giveBack(reader));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("six tills at once: three get readers, three wait, and no reader is shared")
    void sixTillsAtOnce() throws InterruptedException {
        ReaderPool pool = new ReaderPool(readers(3));
        CountDownLatch start = new CountDownLatch(1);
        CountDownLatch finish = new CountDownLatch(1);
        AtomicIntegerArray asking = new AtomicIntegerArray(TILLS);
        Map<Integer, CardReader> got = new ConcurrentHashMap<>();
        Set<CardReader> held = ConcurrentHashMap.newKeySet();
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        List<Thread> tills = new ArrayList<>();
        for (int i = 0; i < TILLS; i++) {
            int till = i;
            tills.add(
                    startDaemon(
                            () -> {
                                start.await();
                                asking.set(till, 1);
                                CardReader reader = pool.lease();
                                if (!held.add(reader)) {
                                    problems.add(reader + " was lent to two tills at once");
                                }
                                got.put(till, reader);
                                finish.await();
                                held.remove(reader);
                                pool.giveBack(reader);
                            },
                            problems));
        }

        start.countDown();
        int outAtOnce;
        try {
            waitUntil(
                    () -> settled(tills, asking, got),
                    "every till should either hold a reader or wait inside lease()");
            outAtOnce = got.size();
        } finally {
            finish.countDown();
        }
        joinAll(tills);

        assertEquals(3, outAtOnce, "three readers: three tills get one, three wait in lease()");
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(TILLS, got.size(), "every till should get a reader once readers come back");
        assertEquals(3, pool.available());
    }

    static List<CardReader> readers(int count) {
        List<CardReader> readers = new ArrayList<>();
        for (int number = 1; number <= count; number++) {
            readers.add(new CardReader(number));
        }
        return readers;
    }

    /** A till's work, which may throw; anything it throws is recorded as a problem. */
    interface TillWork {
        void run() throws Exception;
    }

    static Thread startDaemon(TillWork work, Queue<String> problems) {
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

    /** True once every till holds a reader, is parked inside lease(), or has stopped. */
    static boolean settled(
            List<Thread> tills, AtomicIntegerArray asking, Map<Integer, CardReader> got) {
        for (int i = 0; i < tills.size(); i++) {
            Thread till = tills.get(i);
            boolean waiting = asking.get(i) == 1 && parked(till);
            if (!got.containsKey(i) && !waiting && till.isAlive()) {
                return false;
            }
        }
        return true;
    }

    static boolean parked(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING;
    }

    static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    static void joinAll(List<Thread> tills) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        for (Thread till : tills) {
            till.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            assertFalse(till.isAlive(), "a till is stuck in lease(); does giveBack() release?");
        }
    }
}
