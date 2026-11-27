package logger;

import java.util.List;
import java.util.Objects;

/** Sends every message at or above a minimum level to each of its sinks. */
public final class Logger {
    private final LogLevel minimum;
    private final List<Sink> sinks;

    public Logger(LogLevel minimum, List<Sink> sinks) {
        this.minimum = Objects.requireNonNull(minimum, "minimum");
        this.sinks = List.copyOf(Objects.requireNonNull(sinks, "sinks"));
        if (this.sinks.isEmpty()) {
            throw new IllegalArgumentException("a logger needs at least one sink");
        }
    }

    public void log(LogLevel level, String message) {
        Objects.requireNonNull(level, "level");
        Objects.requireNonNull(message, "message");
        if (!level.isAtLeast(minimum)) {
            return;
        }
        for (Sink sink : sinks) {
            sink.write(level, message);
        }
    }

    public void info(String message) {
        log(LogLevel.INFO, message);
    }

    public void warn(String message) {
        log(LogLevel.WARN, message);
    }

    public void error(String message) {
        log(LogLevel.ERROR, message);
    }
}
