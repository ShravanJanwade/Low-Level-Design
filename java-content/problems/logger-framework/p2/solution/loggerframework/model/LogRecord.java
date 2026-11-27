package loggerframework.model;

import java.time.Instant;
import java.util.Objects;

/** One message, with everything known about it at the moment it was logged. Leave this file as it is. */
public record LogRecord(Instant time, Level level, String logger, String thread, String message) {

    public LogRecord {
        Objects.requireNonNull(time, "time");
        Objects.requireNonNull(level, "level");
        Objects.requireNonNull(logger, "logger");
        Objects.requireNonNull(thread, "thread");
        Objects.requireNonNull(message, "message");
    }
}
