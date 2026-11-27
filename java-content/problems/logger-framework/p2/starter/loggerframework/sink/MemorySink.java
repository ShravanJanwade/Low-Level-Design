package loggerframework.sink;

import java.util.List;

/** Part 2: keeps the newest lines in memory, such as the last 100 for a support screen. */
public final class MemorySink implements Sink {

    public MemorySink(int capacity) {
        throw new UnsupportedOperationException("Part 2: keep room for capacity lines; refuse less than 1");
    }

    @Override
    public void write(String line) {
        throw new UnsupportedOperationException("Part 2: add the line, dropping the oldest one when full");
    }

    /** The lines it still holds, oldest first. */
    public List<String> lines() {
        throw new UnsupportedOperationException("Part 2: return a copy, oldest first");
    }
}
