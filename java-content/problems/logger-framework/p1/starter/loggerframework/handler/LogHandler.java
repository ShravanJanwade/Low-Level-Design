package loggerframework.handler;

import loggerframework.model.LogRecord;

/**
 * One link in the chain every record travels. Each handler does its own job, then passes the record
 * on to the next handler, unless its job says the record stops here.
 */
public abstract class LogHandler {

    /** Links the next handler and returns it, so a chain reads left to right: a.then(b).then(c). */
    public final LogHandler then(LogHandler next) {
        throw new UnsupportedOperationException("Part 1: remember the next handler and return it; refuse a second link or a loop");
    }

    /** Runs this handler's job, then passes the record on unless the job stopped it. */
    public final void handle(LogRecord record) {
        throw new UnsupportedOperationException("Part 1: call process, then hand the record to the next handler if it says so");
    }

    /** This handler's job. Returns true to pass the record on, false to stop it here. */
    protected abstract boolean process(LogRecord record);
}
