package logger;

import java.util.ArrayList;
import java.util.List;

/** Keeps lines in memory: a stand-in for a log file in demos and tests. */
public final class MemorySink implements Sink {
    private final List<String> lines = new ArrayList<>();

    @Override
    public void write(String line) {
        lines.add(line);
    }

    public List<String> lines() {
        return List.copyOf(lines);
    }
}
