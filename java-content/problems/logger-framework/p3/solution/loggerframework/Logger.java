package loggerframework;

import java.time.Clock;
import java.util.Objects;
import loggerframework.handler.LogHandler;
import loggerframework.model.Level;
import loggerframework.model.LogRecord;

/** What application code calls. It stamps each message and sends it down a chain of handlers. */
public final class Logger {
    private final String name;
    private final Clock clock;
    private final LogHandler chain;

    public Logger(String name, Clock clock, LogHandler chain) {
        Objects.requireNonNull(name, "name");
        if (name.isBlank()) {
            throw new IllegalArgumentException("A logger needs a name");
        }
        this.name = name;
        this.clock = Objects.requireNonNull(clock, "clock");
        this.chain = Objects.requireNonNull(chain, "chain");
    }

    public String name() {
        return name;
    }

    public void debug(String message) {
        log(Level.DEBUG, message);
    }

    public void info(String message) {
        log(Level.INFO, message);
    }

    public void warn(String message) {
        log(Level.WARN, message);
    }

    public void error(String message) {
        log(Level.ERROR, message);
    }

    /** Stamps the message with the time and the calling thread's name, then sends it down the chain. */
    public void log(Level level, String message) {
        chain.handle(new LogRecord(clock.instant(), level, name, Thread.currentThread().getName(), message));
    }
}
