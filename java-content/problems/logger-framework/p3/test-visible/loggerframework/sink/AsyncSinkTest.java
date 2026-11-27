package loggerframework.sink;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import java.util.stream.IntStream;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("Asynchronous sink, part 3")
class AsyncSinkTest {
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
    @DisplayName("lines written from four threads at once all reach the sink, each thread's lines in order")
    void fourWriters() throws InterruptedException {
        List<String> received = Collections.synchronizedList(new ArrayList<>());
        AsyncSink sink = async(received::add, 16);
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> writers = new ArrayList<>();
        for (int w = 0; w < 4; w++) {
            String name = "w" + w + ":";
            writers.add(started(() -> {
                awaitQuietly(start);
                for (int i = 0; i < 250; i++) {
                    sink.write(name + i);
                }
            }));
        }

        start.countDown();
        joinAll(writers);
        closeWithin(sink);

        assertEquals(1000, received.size(), "lines went missing");
        for (int w = 0; w < 4; w++) {
            String name = "w" + w + ":";
            List<Integer> numbers = received.stream()
                    .filter(line -> line.startsWith(name))
                    .map(line -> Integer.parseInt(line.substring(name.length())))
                    .toList();
            assertEquals(IntStream.range(0, 250).boxed().toList(), numbers, "the lines from " + name + " arrived out of order");
        }
    }

    @Tag("concurrency")
    @Test
    @DisplayName("write returns while the sink is still busy with an earlier line")
    void writeDoesNotWait() throws InterruptedException {
        GatedSink target = gated();
        AsyncSink sink = async(target, 8);

        Thread caller = started(() -> {
            sink.write("one");
            sink.write("two");
            sink.write("three");
        });
        caller.join(2000);

        assertFalse(caller.isAlive(), "write waited for the slow sink: hand the line to the background thread instead");
        target.open();
        closeWithin(sink);
        assertEquals(List.of("one", "two", "three"), target.lines());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("close waits for the queued lines, then stops the background thread")
    void closeDrainsThenStops() throws InterruptedException {
        GatedSink target = gated();
        AsyncSink sink = async(target, 8);
        sink.write("one");
        sink.write("two");
        sink.write("three");
        assertTrue(target.awaitFirstLine(), "the background thread never started writing");

        Thread closer = started(sink::close);
        waitUntil(() -> waiting(closer) || !closer.isAlive(), "close should wait while lines are still queued");

        assertTrue(closer.isAlive(), "close returned while lines were still queued: it must let them reach the sink first");
        target.open();
        closer.join(2000);
        assertFalse(closer.isAlive(), "close never returned after the last line was written");
        assertEquals(List.of("one", "two", "three"), target.lines());
        assertFalse(made.get(0).isAlive(), "the background thread is still running after close returned");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("flush returns once every earlier line has reached the sink")
    void flushWaits() throws InterruptedException {
        GatedSink target = gated();
        AsyncSink sink = async(target, 8);
        sink.write("one");
        sink.write("two");

        Thread flusher = started(sink::flush);
        waitUntil(() -> waiting(flusher) || !flusher.isAlive(), "flush should wait while lines are still queued");

        assertTrue(flusher.isAlive(), "flush returned before the earlier lines reached the sink");
        target.open();
        flusher.join(2000);
        assertFalse(flusher.isAlive(), "flush never returned after the lines were written");
        assertEquals(List.of("one", "two"), target.lines());
    }

    @Test
    @DisplayName("writing after close is refused")
    void writeAfterClose() throws InterruptedException {
        AsyncSink sink = async(line -> { }, 4);

        closeWithin(sink);

        assertThrows(IllegalStateException.class, () -> sink.write("too late"));
    }

    @Test
    @DisplayName("the background thread comes from the factory, starts at once and stops at close")
    void threadFromFactory() throws InterruptedException {
        AsyncSink sink = async(line -> { }, 4);

        assertEquals(1, made.size(), "the sink should ask the factory for exactly one thread");
        assertTrue(made.get(0).isAlive(), "the sink should start the thread it gets from the factory");
        closeWithin(sink);
        assertFalse(made.get(0).isAlive(), "close should wait for the thread to end");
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
                fail("a writing thread was still stuck after five seconds");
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
