package loggerframework.sink;

import java.util.concurrent.ThreadFactory;

/**
 * Part 3: a Sink that hands each line to one background thread, which writes it to the target sink,
 * so a slow target never holds up the code that logs.
 */
public final class AsyncSink implements Sink, AutoCloseable {

    /** Wraps the target, with room for capacity waiting lines, and starts one thread made by the factory. */
    public AsyncSink(Sink target, int capacity, ThreadFactory threads) {
        throw new UnsupportedOperationException("Part 3: keep the target, make a queue with room for capacity lines, start the thread");
    }

    /** Queues the line and returns, waiting only while the queue is full. Throws IllegalStateException after close. */
    @Override
    public void write(String line) {
        throw new UnsupportedOperationException("Part 3: queue the line for the background thread");
    }

    /** Returns once every line written before this call has reached the target. */
    public void flush() {
        throw new UnsupportedOperationException("Part 3: wait until the background thread has written every earlier line");
    }

    /** Writes every queued line, stops the background thread and waits for it to end. A second call does nothing. */
    @Override
    public void close() {
        throw new UnsupportedOperationException("Part 3: refuse new lines, let the thread write the rest, then stop it");
    }

    /** How many lines the target threw on. The background thread carries on after each one. */
    public int failures() {
        throw new UnsupportedOperationException("Part 3: count the lines the target refused");
    }
}
