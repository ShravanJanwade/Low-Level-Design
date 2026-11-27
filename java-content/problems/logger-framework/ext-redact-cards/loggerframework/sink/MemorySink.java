package loggerframework.sink;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Objects;

/** Keeps the newest lines in memory, such as the last 100 for a support screen. */
public final class MemorySink implements Sink {
    private final int capacity;
    private final Deque<String> lines = new ArrayDeque<>();

    public MemorySink(int capacity) {
        if (capacity < 1) {
            throw new IllegalArgumentException("A memory sink needs room for at least one line, got " + capacity);
        }
        this.capacity = capacity;
    }

    @Override
    public void write(String line) {
        Objects.requireNonNull(line, "line");
        if (lines.size() == capacity) {
            lines.removeFirst();
        }
        lines.addLast(line);
    }

    /** The lines it still holds, oldest first. */
    public List<String> lines() {
        return List.copyOf(lines);
    }
}
