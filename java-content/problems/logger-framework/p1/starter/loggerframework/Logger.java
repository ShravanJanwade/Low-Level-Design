package loggerframework;

import java.time.Clock;
import loggerframework.handler.LogHandler;
import loggerframework.model.Level;

/** What application code calls. It stamps each message and sends it down a chain of handlers. */
public final class Logger {

    public Logger(String name, Clock clock, LogHandler chain) {
        throw new UnsupportedOperationException("Part 1: keep the name, the clock and the head of the chain; refuse a blank name");
    }

    public String name() {
        throw new UnsupportedOperationException("Part 1: return the name");
    }

    public void debug(String message) {
        throw new UnsupportedOperationException("Part 1: log at DEBUG");
    }

    public void info(String message) {
        throw new UnsupportedOperationException("Part 1: log at INFO");
    }

    public void warn(String message) {
        throw new UnsupportedOperationException("Part 1: log at WARN");
    }

    public void error(String message) {
        throw new UnsupportedOperationException("Part 1: log at ERROR");
    }

    /** Stamps the message with the time and the calling thread's name, then sends it down the chain. */
    public void log(Level level, String message) {
        throw new UnsupportedOperationException("Part 1: make a LogRecord and hand it to the chain");
    }
}
