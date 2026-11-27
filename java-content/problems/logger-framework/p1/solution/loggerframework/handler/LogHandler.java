package loggerframework.handler;

import java.util.Objects;
import loggerframework.model.LogRecord;

/**
 * One link in the chain every record travels. Each handler does its own job, then passes the record
 * on to the next handler, unless its job says the record stops here.
 */
public abstract class LogHandler {
    private LogHandler next;

    /** Links the next handler and returns it, so a chain reads left to right: a.then(b).then(c). */
    public final LogHandler then(LogHandler next) {
        Objects.requireNonNull(next, "next");
        if (this.next != null) {
            throw new IllegalStateException("This handler is already linked to another one");
        }
        for (LogHandler link = next; link != null; link = link.next) {
            if (link == this) {
                throw new IllegalArgumentException("Linking that handler would make the chain loop back to this one");
            }
        }
        this.next = next;
        return next;
    }

    /** Runs this handler's job, then passes the record on unless the job stopped it. */
    public final void handle(LogRecord record) {
        Objects.requireNonNull(record, "record");
        if (process(record) && next != null) {
            next.handle(record);
        }
    }

    /** This handler's job. Returns true to pass the record on, false to stop it here. */
    protected abstract boolean process(LogRecord record);
}
