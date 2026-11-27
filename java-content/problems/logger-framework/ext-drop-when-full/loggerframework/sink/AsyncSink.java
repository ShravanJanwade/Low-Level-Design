package loggerframework.sink;

import java.util.Objects;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * A Sink that hands each line to one background thread, which writes it to the target sink, so a
 * slow target never holds up the code that logs.
 *
 * <p>What it promises: write never waits. When the queue is full, the line is dropped and counted.
 * flush returns once every line written before it has reached the target. close writes everything
 * still queued, stops the background thread and waits for it; after close, write throws.
 */
public final class AsyncSink implements Sink, AutoCloseable {
    private final Sink target;
    private final BlockingQueue<Entry> queue;
    private final AtomicInteger failures = new AtomicInteger();
    private final AtomicInteger dropped = new AtomicInteger();
    private final Thread writer;
    private boolean closed; // guarded by this

    /** Wraps the target, with room for capacity waiting lines, and starts one thread made by the factory. */
    public AsyncSink(Sink target, int capacity, ThreadFactory threads) {
        this.target = Objects.requireNonNull(target, "target");
        if (capacity < 1) {
            throw new IllegalArgumentException("The queue needs room for at least one line, got " + capacity);
        }
        this.queue = new ArrayBlockingQueue<>(capacity);
        this.writer = Objects.requireNonNull(threads.newThread(this::drain), "the thread factory returned no thread");
        writer.start(); // last, so the new thread sees every field set above
    }

    /** Queues the line and returns at once; when the queue is full, drops it and counts it. Throws after close. */
    @Override
    public void write(String line) {
        Objects.requireNonNull(line, "line");
        synchronized (this) {
            if (closed) {
                throw new IllegalStateException("The sink is closed");
            }
            if (!queue.offer(new Line(line))) {
                dropped.incrementAndGet();
            }
        }
    }

    /** How many lines arrived while the queue was full and were never written. */
    public int dropped() {
        return dropped.get();
    }

    /** Returns once every line written before this call has reached the target. */
    public void flush() {
        CountDownLatch reached = new CountDownLatch(1);
        synchronized (this) {
            if (closed) {
                return; // close has already written everything
            }
            put(new Flush(reached));
        }
        try {
            reached.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    /** Writes every queued line, stops the background thread and waits for it to end. A second call does nothing. */
    @Override
    public void close() {
        synchronized (this) {
            if (!closed) {
                closed = true;
                put(new Stop());
            }
        }
        try {
            writer.join();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    /** How many lines the target threw on. The background thread carries on after each one. */
    public int failures() {
        return failures.get();
    }

    /** Called with the lock held, so close can never slip a Stop in between the check and the put. */
    private void put(Entry entry) {
        try {
            queue.put(entry);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while waiting for room in the queue", e);
        }
    }

    /** The background thread: write each line, release each flush, and stop at the Stop marker. */
    private void drain() {
        while (true) {
            Entry entry = next();
            if (entry instanceof Stop) {
                return;
            }
            if (entry instanceof Flush flush) {
                flush.reached().countDown();
            } else if (entry instanceof Line line) {
                try {
                    target.write(line.text());
                } catch (RuntimeException e) {
                    failures.incrementAndGet();
                }
            }
        }
    }

    private Entry next() {
        while (true) {
            try {
                return queue.take();
            } catch (InterruptedException e) {
                // Only close stops this thread, so nothing already queued is ever lost.
            }
        }
    }

    private sealed interface Entry permits Line, Flush, Stop { }

    private record Line(String text) implements Entry { }

    private record Flush(CountDownLatch reached) implements Entry { }

    private record Stop() implements Entry { }
}
