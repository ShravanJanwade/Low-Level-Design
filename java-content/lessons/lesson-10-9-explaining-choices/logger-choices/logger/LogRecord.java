package logger;

import java.util.Objects;

/** One message to log, with its level. */
public record LogRecord(Level level, String message) {
    public LogRecord {
        Objects.requireNonNull(level, "level");
        Objects.requireNonNull(message, "message");
    }
}
