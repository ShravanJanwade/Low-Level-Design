package loggerframework.sink;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Queue;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.BooleanSupplier;
import java.util.stream.IntStream;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import loggerframework.Logger;
import loggerframework.format.TextFormatter;
import loggerframework.handler.SinkHandler;

@DisplayName("Asynchronous sink, part 3, hidden cases")
class AsyncSinkHiddenTest {
    /** Every background thread the sinks in this test asked for, so the test can prove each one stopped. */
    private final List<Thread> made = new CopyOnWriteArrayList<>();
    private final ThreadFactory threads = task -> {
        Thread thread = new Thread(task, "log-writer-" + made.size());
        thread.setDaemon(true);
        made.add(thread);
        return thread;
    };
    private final List<AsyncSink> opened = new ArrayList<>();
    private final List<GatedSink> gates = new ArrayList<>();

    @AfterEach
    void stopEveryThread() throws InterruptedException {
        gates.forEach(GatedSink::open);
        for (AsyncSink sink : opened) {
            closeWithin(sink);
        }
        for (Thread thread : made) {
            thread.join(2000);
            assertFalse(thread.isAlive(), thread.getName() + " is still running after close: close must stop it");
        }
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a full queue makes the writer wait instead of dropping lines")
    void fullQueueWaits() throws InterruptedException {
        GatedSink target = gated();
        AsyncSink sink = async(target, 2);
        sink.write("one");
        assertTrue(target.awaitFirstLine(), "the background thread never started writing");
        sink.write("two");
        sink.write("three");

        Thread fourth = started(() -> sink.write("four"));
        waitUntil(() -> waiting(fourth) || !fourth.isAlive(), "the fourth write should wait for room");

        assertTrue(fourth.isAlive(), "the fourth write returned while the queue was full: wait for room, never drop a line");
        target.open();
        fourth.join(2000);
        assertFalse(fourth.isAlive(), "the fourth write never got room in the queue");
        closeWithin(sink);
        assertEquals(List.of("one", "two", "three", "four"), target.lines());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("writes racing with close are either written or refused, never lost")
    void writesRacingWithClose() throws InterruptedException {
        List<String> received = Collections.synchronizedList(new ArrayList<>());
        AsyncSink sink = async(received::add, 8);
        AtomicInteger accepted = new AtomicInteger();
        Queue<Throwable> problems = new ConcurrentLinkedQueue<>();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> writers = new ArrayList<>();
        for (int w = 0; w < 4; w++) {
            String name = "w" + w + ":";
            writers.add(started(() -> {
                awaitQuietly(start);
                for (int i = 0; i < 100_000; i++) {
                    try {
                        sink.write(name + i);
                        accepted.incrementAndGet();
                    } catch (IllegalStateException closed) {
                        return;
                    } catch (RuntimeException e) {
                        problems.add(e);
                        return;
                    }
                }
            }));
        }

        start.countDown();
        waitUntil(() -> received.size() >= 200, "the writers should get some lines through first");
        closeWithin(sink);
        joinAll(writers);

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(accepted.get(), received.size(), "a write that returned normally never reached the sink");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("each of several threads flushing at once finds its own lines in the sink")
    void concurrentFlushes() throws InterruptedException {
        List<String> received = new CopyOnWriteArrayList<>();
        AsyncSink sink = async(received::add, 4);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> flushers = new ArrayList<>();
        for (int f = 0; f < 3; f++) {
            String name = "f" + f + ":";
            flushers.add(started(() -> {
                awaitQuietly(start);
                for (int i = 0; i < 50; i++) {
                    sink.write(name + i);
                }
                sink.flush();
                long mine = received.stream().filter(line -> line.startsWith(name)).count();
                if (mine != 50) {
                    problems.add(name + " found " + mine + " of its 50 lines right after flush");
                }
            }));
        }

        start.countDown();
        joinAll(flushers);

        assertEquals(List.of(), List.copyOf(problems));
    }

    @Test
    @DisplayName("a sink that throws on one line does not stop the lines after it")
    void failingLine() throws InterruptedException {
        List<String> received = Collections.synchronizedList(new ArrayList<>());
        AsyncSink sink = async(line -> {
            if (line.equals("bad")) {
                throw new IllegalStateException("disk full");
            }
            received.add(line);
        }, 4);

        sink.write("one");
        sink.write("bad");
        sink.write("two");
        closeWithin(sink);

        assertEquals(List.of("one", "two"), received);
        assertEquals(1, sink.failures());
    }

    @Test
    @DisplayName("lines reach the sink in the order one thread wrote them")
    void orderFromOneThread() throws InterruptedException {
        List<String> received = Collections.synchronizedList(new ArrayList<>());
        AsyncSink sink = async(received::add, 4);

        for (int i = 0; i < 500; i++) {
            sink.write(String.valueOf(i));
        }
        closeWithin(sink);

        assertEquals(IntStream.range(0, 500).mapToObj(String::valueOf).toList(), received);
    }

    @Test
    @DisplayName("closing twice is harmless")
    void closeTwice() throws InterruptedException {
        AsyncSink sink = async(line -> { }, 4);

        closeWithin(sink);
        closeWithin(sink);

        assertFalse(made.get(0).isAlive());
    }

    @Test
    @DisplayName("flush after close returns at once")
    void flushAfterClose() throws InterruptedException {
        AsyncSink sink = async(line -> { }, 4);
        closeWithin(sink);

        Thread flusher = started(sink::flush);
        flusher.join(2000);

        assertFalse(flusher.isAlive(), "flush after close should return: there is nothing left to write");
    }

    @Test
    @DisplayName("a capacity below 1 is refused, and so is a missing target")
    void badArguments() {
        assertThrows(IllegalArgumentException.class, () -> new AsyncSink(line -> { }, 0, threads));
        assertThrows(NullPointerException.class, () -> new AsyncSink(null, 4, threads));
    }

    @Test
    @DisplayName("a logger writing through an async sink keeps the caller's thread name")
    void callerThreadName() throws InterruptedException {
        List<String> received = Collections.synchronizedList(new ArrayList<>());
        AsyncSink sink = async(received::add, 4);
        Clock clock = Clock.fixed(Instant.parse("2026-03-02T09:00:00Z"), ZoneOffset.UTC);
        Logger logger = new Logger("checkout", clock, new SinkHandler(new TextFormatter(), sink));

        Thread till = new Thread(() -> logger.info("Order 42 placed"), "till-7");
        till.start();
        till.join();
        closeWithin(sink);

        assertEquals(List.of("2026-03-02T09:00:00Z INFO [till-7] checkout: Order 42 placed"), received);
    }

    private AsyncSink async(Sink target, int capacity) {
        AsyncSink sink = new AsyncSink(target, capacity, threads);
        opened.add(sink);
        return sink;
    }

    private GatedSink gated() {
        GatedSink gate = new GatedSink();
        gates.add(gate);
        return gate;
    }

    /** A target that holds the background thread inside write until the test opens the gate. */
    private static final class GatedSink implements Sink {
        private final CountDownLatch gate = new CountDownLatch(1);
        private final CountDownLatch firstLine = new CountDownLatch(1);
        private final List<String> lines = new CopyOnWriteArrayList<>();

        @Override
        public void write(String line) {
            firstLine.countDown();
            awaitQuietly(gate);
            lines.add(line);
        }

        void open() {
            gate.countDown();
        }

        boolean awaitFirstLine() throws InterruptedException {
            return firstLine.await(5, TimeUnit.SECONDS);
        }

        List<String> lines() {
            return List.copyOf(lines);
        }
    }

    private static void closeWithin(AsyncSink sink) throws InterruptedException {
        Thread closer = started(sink::close);
        closer.join(2000);
        if (closer.isAlive()) {
            fail("close did not return within two seconds");
        }
    }

    private static Thread started(Runnable task) {
        Thread thread = new Thread(task);
        thread.setDaemon(true);
        thread.start();
        return thread;
    }

    private static void joinAll(List<Thread> threads) throws InterruptedException {
        for (Thread thread : threads) {
            thread.join(5000);
            if (thread.isAlive()) {
                fail("a thread was still stuck after five seconds");
            }
        }
    }

    private static boolean waiting(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING || state == Thread.State.BLOCKED;
    }

    private static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await(5, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
